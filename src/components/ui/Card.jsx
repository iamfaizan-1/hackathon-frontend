import React from "react";

export function Card({ children, className = "", onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-xl overflow-hidden shadow-xl transition-all duration-300 hover:border-slate-700/60 ${onClick ? "cursor-pointer hover:shadow-2xl hover:shadow-teal-500/5 hover:-translate-y-[2px]" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }) {
  return (
    <div className={`px-6 py-4 border-b border-slate-800/60 bg-slate-900/40 ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = "" }) {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = "" }) {
  return (
    <div className={`px-6 py-4 border-t border-slate-800/60 bg-slate-900/20 ${className}`}>
      {children}
    </div>
  );
}
