import { useState, useRef } from 'react'
import './LeadRow.css'

const STATUTS = [
  { value: 'Confirmé',          label: '🟢 Confirmé',             color: 'rgba(0,200,80,0.12)',   text: '#00C850' },
  { value: 'Injoignable',       label: '🔴 Injoignable',          color: 'rgba(255,60,60,0.12)',  text: '#FF3C3C' },
  { value: 'Reporté',           label: '🟡 Reporté',              color: 'rgba(255,200,0,0.12)',  text: '#FFC800' },
  { value: 'En attente',        label: '⚪ En attente',           color: 'rgba(180,180,180,0.08)',text: '#aaaaaa' },
  { value: 'Annulé par prospect',label: '🔵 Annulé par prospect', color: 'rgba(60,120,255,0.12)', text: '#3C78FF' },
]

function getStatut(val) {
  return STATUTS.find(s => s.value === val) || STATUTS[3]
}

function TriState({ value, onChange }) {
  const cycle = () => {
    if (value === null || value === undefined) onChange(true)
    else if (value === true) onChange(false)
    else onChange(null)
  }
  return (
    <button className={`tristate-btn ${value === true ? 'yes' : value === false ? 'no' : 'none'}`} onClick={cycle}>
      {value === true ? '✅' : value === false ? '❌' : '—'}
    </button>
  )
}

function BoolBtn({ value, onChange }) {
  return (
    <button className={`bool-btn ${value === true ? 'yes' : value === false ? 'no' : 'none'}`} onClick={() => onChange(value === true ? false : true)}>
      {value === true ? '✅' : value === false ? '❌' : '—'}
    </button>
  )
}

export default function LeadRow({ lead, onUpdate, onDelete }) {
  const [comment, setComment] = useState(lead.commentaire || '')
  const debounceRef = useRef(null)
  const statut = getStatut(lead.statut_final)

  const update = (field, value) => {
    onUpdate(lead.id, { [field]: value })
  }

  const handleComment = (val) => {
    setComment(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onUpdate(lead.id, { commentaire: val })
    }, 600)
  }

  const rowStyle = {
    '--row-bg': statut.color,
    '--row-text': statut.text,
  }

  const dateStr = lead.date_rdv
    ? new Date(lead.date_rdv + 'T00:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })
    : '—'

  const heureStr = lead.heure_rdv ? lead.heure_rdv.slice(0, 5) : '—'

  return (
    <tr className="lead-row" style={rowStyle}>
      <td className="td-name">{lead.nom_prospect}</td>
      <td className="td-nowrap">{dateStr}</td>
      <td className="td-nowrap">{heureStr}</td>
      <td className="td-closer">{lead.closer_assigne}</td>
      <td className="td-setter">{lead.setter_assigne || <span className="dim">—</span>}</td>

      <td className="td-center">
        <TriState value={lead.t1_repondu} onChange={v => update('t1_repondu', v)} />
      </td>
      <td className="td-center">
        <TriState value={lead.t2_repondu} onChange={v => update('t2_repondu', v)} />
      </td>
      <td className="td-center">
        <TriState value={lead.t3_repondu} onChange={v => update('t3_repondu', v)} />
      </td>

      <td className="td-statut">
        <select
          className="statut-select"
          value={lead.statut_final || 'En attente'}
          onChange={e => update('statut_final', e.target.value)}
          style={{ color: statut.text, borderColor: statut.text + '55' }}
        >
          {STATUTS.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </td>

      <td className="td-center">
        <BoolBtn value={lead.qualifie} onChange={v => update('qualifie', v)} />
      </td>

      <td className="td-comment">
        <input
          className="comment-input"
          type="text"
          value={comment}
          onChange={e => handleComment(e.target.value)}
          placeholder="Commentaire…"
        />
      </td>

      <td className="td-center">
        <input
          type="checkbox"
          className="preuve-check"
          checked={!!lead.preuve_appel_recu}
          onChange={e => update('preuve_appel_recu', e.target.checked)}
        />
      </td>

      {onDelete && (
        <td className="td-center">
          <button className="btn-delete" onClick={() => onDelete(lead.id)} title="Supprimer">✕</button>
        </td>
      )}
    </tr>
  )
}
