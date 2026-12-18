import { useState } from "react";
const categories = ["Food", "Stay", "Transport", "Activities", "Shopping", "Other"];
export default function ExpenseForm({ group, onSubmit, onCancel }) {
  const [form, setForm] = useState({ title: "", amount: "", paidBy: group.members[0]?.id || "", splitBetween: group.members.map(m => m.id), category: "Food", date: new Date().toISOString().slice(0,10), note: "" });
  const [error, setError] = useState("");
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));
  async function submit(e) {
    e.preventDefault(); setError("");
    try { await onSubmit({ ...form, amount: Number(form.amount) }); }
    catch (err) { setError(err.message); }
  }
  return <form className="form-stack" onSubmit={submit}>
    <label>Expense name<input required value={form.title} onChange={e=>update("title",e.target.value)} placeholder="e.g. Dinner"/></label>
    <div className="form-grid"><label>Amount ({group.currency})<input required min="0.01" step="0.01" type="number" value={form.amount} onChange={e=>update("amount",e.target.value)} placeholder="0.00"/></label>
    <label>Category<select value={form.category} onChange={e=>update("category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
    <div className="form-grid"><label>Paid by<select value={form.paidBy} onChange={e=>update("paidBy",e.target.value)}>{group.members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label>Date<input type="date" value={form.date} onChange={e=>update("date",e.target.value)}/></label></div>
    <fieldset><legend>Split between</legend><div className="check-grid">{group.members.map(m=><label className="check-option" key={m.id}><input type="checkbox" checked={form.splitBetween.includes(m.id)} onChange={e=>update("splitBetween",e.target.checked?[...form.splitBetween,m.id]:form.splitBetween.filter(id=>id!==m.id))}/>{m.name}</label>)}</div></fieldset>
    <label>Note (optional)<input value={form.note} onChange={e=>update("note",e.target.value)} placeholder="Add a little context"/></label>
    {error && <p className="error-text">{error}</p>}
    <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={!form.splitBetween.length}>Save expense</button></div>
  </form>;
}
