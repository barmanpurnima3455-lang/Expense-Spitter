import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { LayoutDashboard, Wallet, CircleHelp, Bell, Menu } from "lucide-react";
import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import GroupDetails from "./pages/GroupDetails";
import "./styles/app.css";

function Shell(){
  const location=useLocation(); const [mobileOpen,setMobileOpen]=useState(false);
  const activeGroup=location.pathname.startsWith("/groups/");
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"sidebar-open":""}`}><div className="brand"><span className="brand-mark"><Wallet size={20}/></span><span>split<span className="brand-dot">.</span></span></div>
      <p className="nav-label">WORKSPACE</p><NavLink end to="/" onClick={()=>setMobileOpen(false)} className={({isActive})=>`nav-link ${isActive?"active":""}`}><LayoutDashboard size={18}/> Overview</NavLink>
      <NavLink to="/" onClick={()=>setMobileOpen(false)} className={`nav-link ${activeGroup?"active":""}`}><Wallet size={18}/> My groups</NavLink>
      <div className="sidebar-bottom"><div className="help-card"><span><CircleHelp size={18}/></span><strong>Need a hand?</strong><small>Keep expenses simple and fair.</small></div><div className="profile-row"><span className="profile-avatar">Y</span><div><strong>Your account</strong><small>Personal workspace</small></div><Bell size={17}/></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> {activeGroup?"Group details":"Overview"}</div><div className="topbar-right"><span className="online-dot"/> All changes saved</div></header>
      <Routes><Route path="/" element={<Dashboard/>}/><Route path="/groups/:id" element={<GroupDetails/>}/><Route path="*" element={<Dashboard/>}/></Routes>
    </main>
  </div>;
}
export default function App(){return <Shell/>;}
