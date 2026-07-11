import React from "react";

export function Badge({ children, variant = "info", className = "" }) {
  const baseStyles = "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border transition-colors duration-200 shadow-sm";
  
  const variants = {
    // Assets & Issues statuses
    "Operational": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    "Good": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    "Excellent": "bg-teal-500/10 text-teal-400 border-teal-500/30",
    
    "Issue Reported": "bg-amber-500/10 text-amber-400 border-amber-500/30",
    "Needs Service": "bg-amber-500/10 text-amber-400 border-amber-500/30",
    "Reported": "bg-amber-500/10 text-amber-400 border-amber-500/30",
    
    "Under Inspection": "bg-blue-500/10 text-blue-400 border-blue-500/30",
    "Inspection Started": "bg-blue-500/10 text-blue-400 border-blue-500/30",
    "Under Maintenance": "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    "Maintenance In Progress": "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    "Assigned": "bg-sky-500/10 text-sky-400 border-sky-500/30",
    
    "Out of Service": "bg-rose-500/10 text-rose-400 border-rose-500/30",
    "Retired": "bg-slate-700/20 text-slate-400 border-slate-700/40",
    "Poor": "bg-rose-500/10 text-rose-400 border-rose-500/30",
    "Fair": "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    
    // Priorities
    "High": "bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse-soft",
    "Critical": "bg-rose-600/20 text-rose-300 border-rose-600/40 font-extrabold animate-pulse-soft",
    "Medium": "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    "Low": "bg-slate-500/10 text-slate-400 border-slate-500/30",
    
    // Default system badges
    "info": "bg-blue-500/10 text-blue-400 border-blue-500/30",
    "success": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    "warning": "bg-amber-500/10 text-amber-400 border-amber-500/30",
    "danger": "bg-rose-500/10 text-rose-400 border-rose-500/30",
    "neutral": "bg-slate-800 text-slate-300 border-slate-700",
  };

  const selectedVariant = variants[children] || variants[variant] || variants.info;

  return (
    <span className={`${baseStyles} ${selectedVariant} ${className}`}>
      {children}
    </span>
  );
}
