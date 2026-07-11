import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Wrench, CheckCircle, ChevronDown, LayoutGrid, Award } from "lucide-react";

export function TechLayout({ children, currentTech, onChangeTech, technicians }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col max-w-md mx-auto border-x border-slate-900 shadow-2xl relative">
      
      {/* Top Mobile Bar */}
      <header className="sticky top-0 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between z-40">
        
        {/* Brand */}
        <div className="flex items-center gap-1.5">
          <div className="bg-indigo-500 p-1.5 rounded-lg text-slate-950 shadow-md">
            <Wrench className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xs text-slate-100 uppercase tracking-wider">
              MaintainIQ
            </span>
            <span className="text-[8px] uppercase tracking-widest text-indigo-400 font-bold">
              Tech Workspace
            </span>
          </div>
        </div>

        {/* Technician Switcher (Crucial for interactive demoing) */}
        <div className="flex items-center gap-1 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 rounded-lg px-2.5 py-1 transition-colors relative cursor-pointer group">
          <Award className="w-3.5 h-3.5 text-indigo-400" />
          <select 
            value={currentTech || ""} 
            onChange={(e) => onChangeTech(e.target.value)}
            className="bg-transparent text-slate-100 text-xs font-bold focus:outline-none pr-1.5 cursor-pointer appearance-none"
          >
            {technicians.map(tech => (
              <option key={tech} value={tech} className="bg-slate-900 text-slate-100">
                {tech}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3 h-3 text-slate-400 pointer-events-none" />
        </div>

      </header>

      {/* Main Touch-Friendly Workspace */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {children}
      </main>

      {/* Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 px-6 py-2.5 flex items-center justify-around z-40 shadow-xl">
        
        {/* Tasks Route Link */}
        <Link 
          to="/technician/tasks"
          className={`flex flex-col items-center justify-center gap-1 text-center p-2 rounded-xl transition-all duration-150 ${
            location.pathname === "/technician/tasks" 
              ? "text-indigo-400 bg-indigo-500/5 scale-105" 
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Wrench className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-wide">My Tasks</span>
        </Link>

        {/* Portal hub redirect */}
        <Link 
          to="/"
          className="flex flex-col items-center justify-center gap-1 text-center p-2 text-slate-400 hover:text-slate-200 rounded-xl transition-all duration-150 hover:bg-slate-800/20"
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-wide">Portal Hub</span>
        </Link>

      </nav>
    </div>
  );
}
