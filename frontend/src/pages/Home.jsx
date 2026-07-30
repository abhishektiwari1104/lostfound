import { useQuery } from 'react-query'
import { Package, Backpack, CheckCircle, ClipboardList, TrendingUp } from 'lucide-react'
import api from '../api'
import StatsCard from '../components/StatsCard'
import ItemCard from '../components/ItemCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function Home() {
  const { data: items, isLoading } = useQuery('items', () => api.get('/items').then((res) => res.data))

  const stats = items ? {
    lost: items.filter((i) => i.type === 'lost' && i.status === 'active').length,
    found: items.filter((i) => i.type === 'found' && i.status === 'active').length,
    resolved: items.filter((i) => i.status === 'resolved').length,
    total: items.length,
  } : null

  const recentItems = items?.slice(0, 4)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Overview of campus lost & found activity</p>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Active Lost" value={stats?.lost || 0} icon={Package} color="danger" />
            <StatsCard title="Active Found" value={stats?.found || 0} icon={Backpack} color="accent" />
            <StatsCard title="Reunited" value={stats?.resolved || 0} icon={CheckCircle} color="primary" />
            <StatsCard title="Total Reports" value={stats?.total || 0} icon={ClipboardList} color="warn" />
          </div>

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp size={20} className="text-primary-500" />
              Recent Activity
            </h2>
          </div>

          {recentItems?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {recentItems.map((item) => <ItemCard key={item._id} item={item} />)}
            </div>
          ) : <EmptyState />}
        </>
      )}
    </div>
  )
}
