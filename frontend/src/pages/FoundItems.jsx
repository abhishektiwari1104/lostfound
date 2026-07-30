import { useState } from 'react'
import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { Backpack, Plus, Search } from 'lucide-react'
import api from '../api'
import ItemCard from '../components/ItemCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function FoundItems() {
  const [search, setSearch] = useState('')
  const { data: items, isLoading } = useQuery(['items', 'found', search], () =>
    api.get(`/items?type=found&search=${search}`).then((res) => res.data)
  )

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Backpack className="text-accent-500" />
            Found Items
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Items found and reported by students</p>
        </div>
        <Link to="/add-found" className="btn-primary">
          <Plus size={18} />
          Report Found
        </Link>
      </div>

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input type="text" placeholder="Search found items..." className="input pl-11"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? <LoadingSpinner /> : items?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => <ItemCard key={item._id} item={item} />)}
        </div>
      ) : <EmptyState message="No found items yet" />}
    </div>
  )
}
