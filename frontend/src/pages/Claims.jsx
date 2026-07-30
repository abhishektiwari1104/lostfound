import { useQuery, useMutation, useQueryClient } from 'react-query'
import { Check, X, MessageSquare, Clock } from 'lucide-react'
import api from '../api'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import toast from 'react-hot-toast'

export default function Claims() {
  const queryClient = useQueryClient()

  const { data: incoming, isLoading: incomingLoading } = useQuery('incomingClaims', () =>
    api.get('/claims/incoming').then((res) => res.data)
  )

  const { data: myClaims, isLoading: myClaimsLoading } = useQuery('myClaims', () =>
    api.get('/claims/my').then((res) => res.data)
  )

  const updateMutation = useMutation(
    ({ itemId, claimUserId, status }) => api.put(`/claims/items/${itemId}/claims/${claimUserId}`, { status }),
    {
      onSuccess: () => {
        toast.success('Claim updated')
        queryClient.invalidateQueries('incomingClaims')
        queryClient.invalidateQueries('items')
      },
      onError: () => toast.error('Failed to update claim'),
    }
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <MessageSquare className="text-primary-500" />
          Claim Requests
        </h1>
      </div>

      <div className="mb-10">
        <h2 className="text-lg font-semibold text-warn-600 dark:text-warn-400 mb-4 flex items-center gap-2">
          <Clock size={18} />
          Incoming Requests ({incoming?.length || 0})
        </h2>

        {incomingLoading ? <LoadingSpinner /> : incoming?.length > 0 ? (
          <div className="space-y-4">
            {incoming.map((claim) => (
              <div key={`${claim.item._id}-${claim.userId._id}`} className="card p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img src={claim.userId.avatar || `https://ui-avatars.com/api/?name=${claim.userId.name}`}
                      alt="" className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold">{claim.userId.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Claims: <span className="font-medium text-slate-700 dark:text-slate-300">{claim.item.title}</span>
                      </p>
                      <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-300 italic">"{claim.message}"</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 sm:flex-col">
                    <button onClick={() => updateMutation.mutate({ itemId: claim.item._id, claimUserId: claim.userId._id, status: 'approved' })}
                      className="btn-accent text-xs px-3 py-2">
                      <Check size={14} />
                      Approve
                    </button>
                    <button onClick={() => updateMutation.mutate({ itemId: claim.item._id, claimUserId: claim.userId._id, status: 'rejected' })}
                      className="btn-outline text-xs px-3 py-2">
                      <X size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : <EmptyState message="No pending claims on your items" />}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">My Claims ({myClaims?.length || 0})</h2>
        {myClaimsLoading ? <LoadingSpinner /> : myClaims?.length > 0 ? (
          <div className="space-y-4">
            {myClaims.map((claim) => (
              <div key={`${claim.item._id}-${claim.userId}`} className="card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-lg">
                  {claim.item.title[0]}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{claim.item.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Status:{" "}
                    <span className={`font-semibold ${claim.status === 'approved' ? 'text-accent-600' : claim.status === 'rejected' ? 'text-danger-600' : 'text-warn-600'}`}>
                      {claim.status.toUpperCase()}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : <EmptyState message="You haven't submitted any claims" />}
      </div>
    </div>
  )
}
