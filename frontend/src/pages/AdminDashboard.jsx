import { useQuery } from 'react-query'
import { Users, Package, CheckCircle, TrendingUp, Activity } from 'lucide-react'
import api from '../api'
import StatsCard from '../components/StatsCard'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery('adminStats', () =>
    api.get('/admin/stats').then((res) => res.data)
  )

  if (isLoading) return <LoadingSpinner />

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <TrendingUp className="text-primary-500" />
          Admin Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Platform analytics and management</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatsCard title="Total Users" value={stats?.totalUsers || 0} icon={Users} color="primary" />
        <StatsCard title="Total Items" value={stats?.totalItems || 0} icon={Package} color="accent" />
        <StatsCard title="Resolved" value={stats?.resolved || 0} icon={CheckCircle} color="warn" />
        <StatsCard title="Success Rate" value={`${stats?.successRate || 0}%`} icon={TrendingUp} color="danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Items by Category</h2>
          {stats?.categoryStats?.length > 0 ? (
            <div className="flex items-end gap-3 h-40">
              {stats.categoryStats.map((cat, i) => {
                const max = Math.max(...stats.categoryStats.map((c) => c.count))
                const height = (cat.count / max) * 100
                return (
                  <div key={cat._id} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full rounded-t-lg bg-primary-500/80 hover:bg-primary-500 transition-colors" style={{ height: `${height}%` }} />
                    <span className="text-xs text-slate-500 dark:text-slate-400 text-center truncate w-full">{cat._id}</span>
                    <span className="text-xs font-bold">{cat.count}</span>
                  </div>
                )
              })}
            </div>
          ) : <p className="text-slate-400 text-center py-8">No data available</p>}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity size={18} />
            Recent Activity
          </h2>
          <div className="space-y-3">
            {stats?.recentActivity?.slice(0, 8).map((item) => (
              <div key={item._id} className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${item.type === 'lost' ? 'bg-danger-500' : 'bg-accent-500'}`} />
                <div>
                  <p className="text-sm">
                    <span className="font-medium">{item.userId?.name}</span>{' '}
                    {item.type === 'lost' ? 'lost' : 'found'}{' '}
                    <span className="font-medium">{item.title}</span>
                  </p>
                  <p className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 card overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold">All Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="text-left px-6 py-3 font-medium">Item</th>
                <th className="text-left px-6 py-3 font-medium">Type</th>
                <th className="text-left px-6 py-3 font-medium">Status</th>
                <th className="text-left px-6 py-3 font-medium">User</th>
                <th className="text-left px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {stats?.recentActivity?.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <td className="px-6 py-3 font-medium">{item.title}</td>
                  <td className="px-6 py-3">
                    <span className={`tag ${item.type === 'lost' ? 'bg-danger-100 text-danger-600 dark:bg-danger-900/30' : 'bg-accent-100 text-accent-600 dark:bg-accent-900/30'}`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <span className={`tag ${item.status === 'resolved' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : item.type === 'lost' ? 'bg-danger-100 text-danger-600 dark:bg-danger-900/30' : 'bg-accent-100 text-accent-600 dark:bg-accent-900/30'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-3">{item.userId?.name}</td>
                  <td className="px-6 py-3 text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
