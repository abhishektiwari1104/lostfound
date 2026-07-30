import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore, useThemeStore } from './store'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import LostItems from './pages/LostItems'
import FoundItems from './pages/FoundItems'
import AddItem from './pages/AddItem'
import MyPosts from './pages/MyPosts'
import Claims from './pages/Claims'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import ItemDetail from './pages/ItemDetail'

function App() {
  const initTheme = useThemeStore((s) => s.initTheme)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  useEffect(() => {
    initTheme()
  }, [])

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/lost" element={<LostItems />} />
          <Route path="/found" element={<FoundItems />} />
          <Route path="/add-lost" element={<AddItem type="lost" />} />
          <Route path="/add-found" element={<AddItem type="found" />} />
          <Route path="/my-posts" element={<MyPosts />} />
          <Route path="/claims" element={<Claims />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/items/:id" element={<ItemDetail />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
