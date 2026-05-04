import { useState, useCallback } from 'react'
import LeadRow from './LeadRow'
import './LeadTable.css'

export default function LeadTable({ leads, onUpdate, onDelete, user }) {
  if (leads.length === 0) {
    return (
      <div className="empty-state">
        <p>Aucun lead pour cette période.</p>
      </div>
    )
  }

  return (
    <div className="table-wrapper">
      <table className="lead-table">
        <thead>
          <tr>
            <th>Prospect</th>
            <th>Date RDV</th>
            <th>Heure</th>
            <th>Closer</th>
            <th>Setter</th>
            <th>T1</th>
            <th>T2</th>
            <th>T3</th>
            <th>Statut</th>
            <th>Qualifié</th>
            <th>Commentaire</th>
            <th>Preuve appel</th>
            {onDelete && <th></th>}
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <LeadRow
              key={lead.id}
              lead={lead}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
