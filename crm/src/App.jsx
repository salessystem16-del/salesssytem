import { useState, useEffect } from 'react'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import './App.css'

export default function App() {
  const [user, setUser] = useState(() => {
    return sessionStorage.getItem('crm_user') || null
  })

  const handleLogin = (name) => {
    sessionStorage.setItem('crm_user', name)
    setUser(name)
  }

  const handleLogout = () => {
    sessionStorage.removeItem('crm_user')
    setUser(null)
  }

  if (!user) return <Login onLogin={handleLogin} />
  return <Dashboard user={user} onLogout={handleLogout} />
}
