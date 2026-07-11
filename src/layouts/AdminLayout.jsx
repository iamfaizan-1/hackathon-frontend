import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ShieldCheck, BarChart3, Database, AlertCircle, Users, LogOut, LayoutGrid } from "lucide-react";

export function AdminLayout({ children }) {
  const location = useLocation();
  
  const navItems = [
    { label: "Assets Directory", path: "/admin/assets", icon: Database },
    { label: "Issues Control", path: "/admin/issues", icon: AlertCircle },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800/80 flex flex-col shrink-0">
        
        {/* Brand/Logo Header */}
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-slate-800 bg-slate-900/60">
          <div className="bg-gradient-to-br from-teal-400 to-emerald-500 p-1.5 rounded-lg text-slate-950 shadow-md shadow-teal-500/15">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-wider text-slate-100 uppercase">
              MaintainIQ
            </span>
            <span className="text-[9px] uppercase font-bold tracking-widest text-teal-400">
              Admin Suite
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 px-3 mb-2">
            Operations
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 group ${
                  isActive 
                    ? "bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-sm shadow-teal-500/5" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? "text-teal-400" : "text-slate-400 group-hover:scale-105"}`} />
                {item.label}
              </Link>
            );
          })}

          <div className="pt-6 border-t border-slate-800/60 mt-6">
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 px-3 mb-2">
              System Gateway
            </div>
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-850 transition-all group"
            >
              <LayoutGrid className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
              Portal Selector
            </Link>
          </div>
        </nav>

        {/* User Session Info footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 uppercase shadow-inner">
              AM
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200 leading-tight">Admin Manager</span>
              <span className="text-[10px] text-slate-500">Security Clearance Lv. 3</span>
            </div>
          </div>
        </div>

      </aside>

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Profile Header */}
        <header className="h-16 bg-slate-900/45 border-b border-slate-800/80 flex items-center justify-between px-8 backdrop-blur-md sticky top-0 z-30">
          <div>
            <h1 className="text-lg font-bold text-slate-100 tracking-wide">
              {location.pathname === "/admin/assets" ? "Assets Management Directory" : "Centralized Incident Desk"}
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              {location.pathname === "/admin/assets" ? "Overview of active plant inventory and QR status." : "Review and dispatch technician alerts."}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-md text-xs font-semibold">
              Live Database Connected
            </span>
          </div>
        </header>

        {/* Main Work Area */}
        <main className="flex-1 overflow-y-auto p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
