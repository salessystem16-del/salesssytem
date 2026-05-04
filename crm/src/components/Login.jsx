import { useState } from 'react'
import './Login.css'

const USERS = ['Damien', 'Ronan', 'Thibault']

export default function Login({ onLogin }) {
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')

  const handleSubmit = () => {
    if (!selected) { setError('Sélectionne ton nom'); return }
    onLogin(selected)
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">S</div>
        <h1 className="login-title">S Academy CRM</h1>
        <p className="login-sub">Qui es-tu ?</p>
        <div className="login-users">
          {USERS.map(u => (
            <button
              key={u}
              className={`login-user-btn${selected === u ? ' active' : ''}`}
              onClick={() => { setSelected(u); setError('') }}
            >
              {u}
            </button>
          ))}
        </div>
        {error && <p className="login-error">{error}</p>}
        <button className="login-submit" onClick={handleSubmit}>
          Accéder au CRM
        </button>
      </div>
    </div>
  )
}
