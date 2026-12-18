export default function Avatar({ member, size = "md" }) {
  return <span className={`avatar avatar-${size}`} style={{ background: member?.color || "#7568e8" }}>
    {(member?.name || "?").slice(0,1).toUpperCase()}
  </span>;
}
