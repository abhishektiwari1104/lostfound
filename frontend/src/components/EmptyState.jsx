import { SearchX } from 'lucide-react'

export default function EmptyState({ message = 'No items found', submessage = 'Be the first to report something!' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
      <SearchX size={64} className="mb-4 opacity-40" />
      <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-300">{message}</h3>
      <p className="text-sm mt-1">{submessage}</p>
    </div>
  )
}
