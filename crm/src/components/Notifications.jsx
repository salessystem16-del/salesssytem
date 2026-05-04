import './Notifications.css'

export default function Notifications({ items, onDismiss }) {
  if (!items.length) return null
  return (
    <div className="notif-container">
      {items.map(n => (
        <div key={n.id} className={`notif notif-${n.type}`}>
          <span>{n.msg}</span>
          <button className="notif-close" onClick={() => onDismiss(n.id)}>✕</button>
        </div>
      ))}
    </div>
  )
}
