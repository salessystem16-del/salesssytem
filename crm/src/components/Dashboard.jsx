import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabase'
import LeadTable from './LeadTable'
import AddLeadModal from './AddLeadModal'
import Notifications from './Notifications'
import './Dashboard.css'

const VIEWS = ['Aujourd\'hui', 'Demain', 'Globale']
const CLOSERS = ['Ronan', 'Thibault']

function toLocalDate(d) {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60000)
  return local.toISOString().split('T')[0]
}

export default function Dashboard({ user, onLogout }) {
  const [view, setView] = useState('Aujourd\'hui')
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState([])
  const [showAdd, setShowAdd] = useState(false)

  const isAdmin = user === 'Damien'
  const today = toLocalDate()
  const tomorrow = (() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    const offset = d.getTimezoneOffset()
    return new Date(d.getTime() - offset * 60000).toISOString().split('T')[0]
  })()

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    let query = supabase.from('setter_calls').select('*').order('date_rdv', { ascending: true }).order('heure_rdv', { ascending: true })

    if (!isAdmin) {
      query = query.eq('closer_assigne', user)
    } else if (CLOSERS.includes(view)) {
      query = query.eq('closer_assigne', view)
    }

    if (view === 'Aujourd\'hui') {
      query = query.eq('date_rdv', today)
    } else if (view === 'Demain') {
      query = query.eq('date_rdv', tomorrow)
    }

    const { data, error } = await query
    if (!error && data) setLeads(data)
    setLoading(false)
  }, [view, user, isAdmin, today, tomorrow])

  useEffect(() => { fetchLeads() }, [fetchLeads])

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('setter_calls_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'setter_calls' }, () => {
        fetchLeads()
      })
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [fetchLeads])

  const pushNotification = useCallback((msg, type = 'warning') => {
    const id = Date.now()
    setNotifications(prev => [...prev, { id, msg, type }])
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 6000)
  }, [])

  const updateLead = useCallback(async (id, updates) => {
    // Auto-logic: if T1+T2+T3 all false → Injoignable
    const lead = leads.find(l => l.id === id)
    if (!lead) return

    const merged = { ...lead, ...updates }
    if (merged.t1_repondu === false && merged.t2_repondu === false && merged.t3_repondu === false) {
      updates.statut_final = 'Injoignable'
      pushNotification(`⚠️ ${merged.nom_prospect} — Injoignable après 3 tentatives (closer: ${merged.closer_assigne})`, 'danger')
    }

    const { error } = await supabase.from('setter_calls').update(updates).eq('id', id)
    if (!error) {
      setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l))
    }
  }, [leads, pushNotification])

  const deleteLead = useCallback(async (id) => {
    if (!window.confirm('Supprimer ce lead ?')) return
    await supabase.from('setter_calls').delete().eq('id', id)
    setLeads(prev => prev.filter(l => l.id !== id))
  }, [])

  const tabs = isAdmin
    ? [...VIEWS, ...CLOSERS]
    : VIEWS

  return (
    <div className="dashboard">
      <Notifications items={notifications} onDismiss={id => setNotifications(prev => prev.filter(n => n.id !== id))} />

      <header className="dash-header">
        <div className="dash-brand">
          <span className="dash-logo">S</span>
          <span className="dash-name">S Academy CRM</span>
        </div>
        <div className="dash-user-area">
          <span className="dash-user-badge">{user}</span>
          {isAdmin && (
            <button className="btn-add" onClick={() => setShowAdd(true)}>+ Nouveau lead</button>
          )}
          <button className="btn-logout" onClick={onLogout}>Déconnexion</button>
        </div>
      </header>

      <nav className="dash-nav">
        {tabs.map(t => (
          <button
            key={t}
            className={`nav-tab${view === t ? ' active' : ''}`}
            onClick={() => setView(t)}
          >
            {t === 'Aujourd\'hui' && '📅 '}
            {t === 'Demain' && '🗓 '}
            {t === 'Globale' && '🌐 '}
            {t}
          </button>
        ))}
      </nav>

      <main className="dash-main">
        {loading ? (
          <div className="loading">Chargement...</div>
        ) : (
          <LeadTable
            leads={leads}
            onUpdate={updateLead}
            onDelete={isAdmin ? deleteLead : null}
            user={user}
          />
        )}
      </main>

      {showAdd && (
        <AddLeadModal
          onClose={() => setShowAdd(false)}
          onCreated={() => { setShowAdd(false); fetchLeads() }}
        />
      )}
    </div>
  )
}
