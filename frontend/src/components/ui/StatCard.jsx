export function StatCard({ label, value, detail, icon: Icon, tone = 'neutral' }) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={17} /></span></div>
      <div className="stat-value">{value}</div><div className="stat-detail">{detail}</div>
    </div>
  )
}
