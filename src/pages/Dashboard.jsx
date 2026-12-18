import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus, Wallet, Users, ReceiptText, TrendingUp, Search, ArrowRight } from "lucide-react";
import { api } from "../api";
import { money, calculateBalances } from "../utils/finance";
import Avatar from "../components/Avatar";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";
import "./dashboard.css";

export default function Dashboard() {
  const [groups,setGroups]=useState([]), [loading,setLoading]=useState(true), [query,setQuery]=useState("");
  const [showCreate,setShowCreate]=useState(false), [name,setName]=useState(""), [description,setDescription]=useState("");
  const [memberNames,setMemberNames]=useState("You, Alex, Sam"), [error,setError]=useState("");
  async function load(){ try{setGroups(await api.groups());}catch(e){setError(e.message);}finally{setLoading(false);} }
  useEffect(()=>{load();},[]);
  const allExpenses=groups.flatMap(g=>g.expenses.map(e=>({...e,groupName:g.name,currency:g.currency})));
  const total=allExpenses.reduce((s,e)=>s+e.amount,0);
  const people=new Set(groups.flatMap(g=>g.members.map(m=>m.id))).size;
  const filtered=useMemo(()=>groups.filter(g=>g.name.toLowerCase().includes(query.toLowerCase())),[groups,query]);
  async function create(e){
    e.preventDefault(); setError("");
    try{
      const members=memberNames.split(",").map(s=>s.trim()).filter(Boolean).map((n,i)=>({name:n,color:["#7568e8","#e99b55","#3ba991","#df7095","#4e91d1"][i%5]}));
      await api.createGroup({name,description,currency:"INR",members}); setShowCreate(false);setName("");await load();
    }catch(err){setError(err.message);}
  }
  return <div className="page dashboard-page">
    <div className="welcome-row"><div><p className="eyebrow">OVERVIEW</p><h1>Good to see you <span>👋</span></h1><p className="muted">Here's what's happening with your shared expenses.</p></div><button className="button button-primary" onClick={()=>setShowCreate(true)}><Plus size={17}/> New group</button></div>
    {error && <p className="error-text">{error}</p>}
    <div className="stats-grid">
      <StatCard label="Total expenses" value={money(total)} detail="Across all your groups" icon={Wallet}/>
      <StatCard label="Active groups" value={groups.length} detail="Groups you're part of" icon={Users} tone="orange"/>
      <StatCard label="People" value={people} detail="Across all groups" icon={TrendingUp} tone="green"/>
      <StatCard label="Transactions" value={allExpenses.length} detail="Expenses recorded" icon={ReceiptText} tone="pink"/>
    </div>
    <section className="section-block"><div className="section-heading"><div><h2>Your groups</h2><p className="muted">Keep everyone on the same page.</p></div><div className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search groups"/></div></div>
      {loading?<div className="empty-state">Loading your groups…</div>:filtered.length===0?<div className="empty-state"><div className="empty-icon">✦</div><h3>No groups found</h3><p>Create a group to start splitting expenses.</p><button className="button button-primary" onClick={()=>setShowCreate(true)}>Create a group</button></div>:
      <div className="group-grid">{filtered.map((g,i)=>{
        const spend=g.expenses.reduce((s,e)=>s+e.amount,0);
        return <Link to={`/groups/${g.id}`} className="group-card" key={g.id}><div className={`group-art art-${i%4}`}><span>{["✈","🏡","☕","🎉"][i%4]}</span><small>{g.currency}</small></div><div className="group-card-body"><div className="group-title"><h3>{g.name}</h3><ArrowUpRight size={17}/></div><p className="muted">{g.description||"Shared expenses"} · {g.members.length} members</p><div className="group-card-bottom"><strong>{money(spend,g.currency)}</strong><div className="avatar-stack">{g.members.slice(0,4).map(m=><Avatar key={m.id} member={m} size="sm"/>)}</div></div></div></Link>;
      })}</div>}
    </section>
    <section className="section-block"><div className="section-heading"><div><h2>Recent activity</h2><p className="muted">Latest expenses across your groups.</p></div></div>
      <div className="activity-card">{allExpenses.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(e=><div className="activity-row" key={e.id}><span className="activity-icon"><ReceiptText size={18}/></span><div className="activity-main"><strong>{e.title}</strong><small>{e.groupName} · {e.date}</small></div><strong>{money(e.amount,e.currency)}</strong></div>)}{!allExpenses.length&&<div className="empty-state compact">No expenses yet. Add one inside a group.</div>}</div>
    </section>
    <div className="dashboard-footer">Made for better shared moments <span>♥</span></div>
    {showCreate&&<Modal title="Create a new group" onClose={()=>setShowCreate(false)}><form className="form-stack" onSubmit={create}><label>Group name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Goa getaway"/></label><label>Description<input value={description} onChange={e=>setDescription(e.target.value)} placeholder="What's this group for?"/></label><label>Members <small className="muted">(comma separated)</small><input value={memberNames} onChange={e=>setMemberNames(e.target.value)}/></label>{error&&<p className="error-text">{error}</p>}<div className="modal-actions"><button type="button" className="button button-ghost" onClick={()=>setShowCreate(false)}>Cancel</button><button className="button button-primary">Create group <ArrowRight size={16}/></button></div></form></Modal>}
  </div>;
}
