import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar />
      <main className="flex-1 ml-0 lg:ml-64 p-6 lg:p-8 max-w-full">
        <Outlet />
      </main>
    </div>
  )
}
