import { useEffect,useMemo,useState } from "react";
import { Link,useParams } from "react-router-dom";
import { ArrowLeft,Plus,ReceiptText,Users,Wallet,Trash2,CheckCircle2,ArrowRightLeft } from "lucide-react";
import { api } from "../api";
import { money,calculateBalances,simplifyDebts } from "../utils/finance";
import Avatar from "../components/Avatar";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";
import ExpenseForm from "../components/ExpenseForm";

export default function GroupDetails(){
  const {id}=useParams(); const [group,setGroup]=useState(null),[error,setError]=useState(""),[showExpense,setShowExpense]=useState(false),[showMember,setShowMember]=useState(false),[memberName,setMemberName]=useState("");
  async function load(){try{setGroup(await api.group(id));}catch(e){setError(e.message);}}
  useEffect(()=>{load();},[id]);
  const balances=useMemo(()=>group?calculateBalances(group):{},[group]);
  const debts=useMemo(()=>group?simplifyDebts(group):[],[group]);
  if(!group)return <div className="page">{error||"Loading group…"}</div>;
  const total=group.expenses.reduce((s,e)=>s+e.amount,0);
  const member=id=>group.members.find(m=>m.id===id);
  async function addExpense(body){await api.addExpense(id,body);setShowExpense(false);await load();}
  async function addMember(e){e.preventDefault();await api.addMember(id,{name:memberName});setMemberName("");setShowMember(false);await load();}
  async function settle(debt){await api.settle(id,debt);await load();}
  async function removeExpense(expenseId){if(window.confirm("Delete this expense?")){await api.deleteExpense(id,expenseId);await load();}}
  return <div className="page">
    <Link to="/" className="back-link"><ArrowLeft size={16}/> All groups</Link>
    <div className="group-detail-heading"><div><p className="eyebrow">YOUR GROUP</p><h1>{group.name}</h1><p className="muted">{group.description||"Shared expenses"} · {group.members.length} members</p></div><button className="button button-primary" onClick={()=>setShowExpense(true)}><Plus size={17}/> Add expense</button></div>
    <div className="stats-grid detail-stats"><StatCard label="Total spent" value={money(total,group.currency)} detail={`${group.expenses.length} expenses`} icon={Wallet}/><StatCard label="Members" value={group.members.length} detail="In this group" icon={Users} tone="orange"/><StatCard label="To settle" value={debts.length} detail="Suggested transfers" icon={ArrowRightLeft} tone="green"/></div>
    <div className="detail-layout"><div className="detail-main">
      <section className="panel"><div className="panel-heading"><div><h2>Expenses</h2><p className="muted">Everything the group has spent.</p></div><button className="button button-soft" onClick={()=>setShowExpense(true)}><Plus size={16}/> Add</button></div>
      {group.expenses.length?group.expenses.map(e=><div className="expense-row" key={e.id}><span className="expense-symbol"><ReceiptText size={18}/></span><div className="expense-info"><strong>{e.title}</strong><small>{e.category} · {e.date} · Paid by {member(e.paidBy)?.name||"Unknown"}</small><small>Split between {e.splitBetween.length} people</small></div><div className="expense-amount"><strong>{money(e.amount,group.currency)}</strong><button className="tiny-delete" onClick={()=>removeExpense(e.id)} title="Delete expense"><Trash2 size={14}/></button></div></div>):<div className="empty-state compact">No expenses yet. Add the first one.</div>}</section>
      <section className="panel"><div className="panel-heading"><div><h2>Settle up</h2><p className="muted">A simplified way to clear group balances.</p></div><CheckCircle2 size={20} className="success-icon"/></div>
        {debts.length?debts.map((d,i)=><div className="settle-row" key={i}><div className="settle-people"><Avatar member={member(d.from)}/><div><strong>{member(d.from)?.name}</strong><small>pays</small></div><ArrowRightLeft size={16}/><Avatar member={member(d.to)}/><strong>{member(d.to)?.name}</strong></div><div className="settle-action"><strong>{money(d.amount,group.currency)}</strong><button className="button button-small button-soft" onClick={()=>settle(d)}>Mark paid</button></div></div>):<div className="empty-state compact"><CheckCircle2 size={24}/><p>Everyone is settled up!</p></div>}
      </section>
    </div><aside className="detail-side"><section className="panel"><div className="panel-heading"><h2>Balances</h2></div>{group.members.map(m=><div className="balance-row" key={m.id}><div className="member-line"><Avatar member={m}/><strong>{m.name}</strong></div><span className={balances[m.id]>=0?"positive":"negative"}>{balances[m.id]>=0?"+":"−"}{money(Math.abs(balances[m.id]),group.currency)}</span></div>)}</section>
    <section className="panel"><div className="panel-heading"><h2>Members</h2><button className="text-button" onClick={()=>setShowMember(true)}>+ Add</button></div>{group.members.map(m=><div className="member-row" key={m.id}><div className="member-line"><Avatar member={m}/><div><strong>{m.name}</strong><small>{m.email||"Group member"}</small></div></div></div>)}</section></aside></div>
    {showExpense&&<Modal title="Add an expense" onClose={()=>setShowExpense(false)}><ExpenseForm group={group} onSubmit={addExpense} onCancel={()=>setShowExpense(false)}/></Modal>}
    {showMember&&<Modal title="Add a member" onClose={()=>setShowMember(false)}><form className="form-stack" onSubmit={addMember}><label>Member name<input autoFocus required value={memberName} onChange={e=>setMemberName(e.target.value)} placeholder="Enter a name"/></label><div className="modal-actions"><button type="button" className="button button-ghost" onClick={()=>setShowMember(false)}>Cancel</button><button className="button button-primary">Add member</button></div></form></Modal>}
  </div>;
}
