import { useState } from 'react'
import { supabase } from '../supabase'
import './AddLeadModal.css'

const CLOSERS = ['Ronan', 'Thibault']
const SETTERS = ['Damien', 'Ronan', 'Thibault', 'Autre']

export default function AddLeadModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    nom_prospect: '',
    date_rdv: '',
    heure_rdv: '',
    closer_assigne: '',
    setter_assigne: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.nom_prospect || !form.date_rdv || !form.heure_rdv || !form.closer_assigne) {
      setError('Remplis tous les champs obligatoires (*)'); return
    }
    setLoading(true)
    const { error: err } = await supabase.from('setter_calls').insert([{
      ...form,
      statut_final: 'En attente',
      preuve_appel_recu: false,
    }])
    setLoading(false)
    if (err) { setError(err.message); return }
    onCreated()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>Nouveau lead</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>Nom prospect *
            <input type="text" value={form.nom_prospect} onChange={e => set('nom_prospect', e.target.value)} placeholder="Jean Dupont" />
          </label>
          <div className="form-row">
            <label>Date RDV *
              <input type="date" value={form.date_rdv} onChange={e => set('date_rdv', e.target.value)} />
            </label>
            <label>Heure RDV *
              <input type="time" value={form.heure_rdv} onChange={e => set('heure_rdv', e.target.value)} />
            </label>
          </div>
          <label>Closer assigné *
            <select value={form.closer_assigne} onChange={e => set('closer_assigne', e.target.value)}>
              <option value="">Sélectionner…</option>
              {CLOSERS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>Setter assigné
            <select value={form.setter_assigne} onChange={e => set('setter_assigne', e.target.value)}>
              <option value="">Sélectionner…</option>
              {SETTERS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Création…' : 'Créer le lead'}
          </button>
        </form>
      </div>
    </div>
  )
}
