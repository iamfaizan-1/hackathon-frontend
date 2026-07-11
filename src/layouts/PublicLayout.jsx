import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Section */}
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-br from-teal-400 to-emerald-500 p-2 rounded-lg text-slate-950 shadow-md shadow-teal-500/10">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
                MaintainIQ
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/30">
                Public Portal
              </span>
            </div>

            {/* Hub Selector Route */}
            <Link 
              to="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-teal-400 hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Portal Selector
            </Link>

          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-600">
        <p>&copy; 2026 MaintainIQ. Secure QR Asset Validation System. All rights reserved.</p>
      </footer>
    </div>
  );
}
