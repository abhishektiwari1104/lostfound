import { useQuery, useMutation, useQueryClient } from 'react-query'
import { Trash2 } from 'lucide-react'
import api from '../api'
import { useAuthStore } from '../store'
import ItemCard from '../components/ItemCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import toast from 'react-hot-toast'

export default function MyPosts() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()

  const { data: items, isLoading } = useQuery('myItems', () =>
    api.get(`/items?userId=${user.id}`).then((res) => res.data)
  )

  const deleteMutation = useMutation(
    (id) => api.delete(`/items/${id}`),
    {
      onSuccess: () => {
        toast.success('Item deleted')
        queryClient.invalidateQueries('myItems')
        queryClient.invalidateQueries('items')
      },
      onError: () => toast.error('Failed to delete item'),
    }
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Posts</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your lost and found reports</p>
      </div>

      {isLoading ? <LoadingSpinner /> : items?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <div key={item._id} className="relative group">
              <ItemCard item={item} />
              <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (confirm('Delete this item?')) deleteMutation.mutate(item._id) }}
                className="absolute top-3 right-3 p-2 bg-danger-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      ) : <EmptyState message="You haven't posted any items yet" />}
    </div>
  )
}
