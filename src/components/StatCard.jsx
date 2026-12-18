export default function StatCard({ label, value, detail, icon: Icon, tone = "purple" }) {
  return <article className={`stat-card tone-${tone}`}>
    <div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={18}/></span></div>
    <strong>{value}</strong><small>{detail}</small>
  </article>;
}
