import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Database, Wrench, QrCode, ArrowRight, CheckCircle, Flame, Server, Cpu } from "lucide-react";
import { mockDb } from "../services/mockDb";

export default function HomePortal() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState("EQ-101");

  useEffect(() => {
    setAssets(mockDb.getAssets());
  }, []);

  const handleSimulateScan = () => {
    navigate(`/public/report/${selectedAsset}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Container */}
      <div className="max-w-4xl mx-auto w-full z-10 space-y-12">
        
        {/* Portal Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-teal-400 shadow-inner">
            <ShieldCheck className="w-5 h-5 animate-pulse-soft" />
            <span className="text-xs font-bold uppercase tracking-wider">MaintainIQ Security Gateway</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            AI-Powered QR Maintenance & Asset History
          </h1>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-400 font-medium">
            Bridge physical assets with digital management workflows. Select an entry portal or simulate a QR code scan.
          </p>
        </div>

        {/* Roles Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          
          {/* Admin Portal Card */}
          <div className="group relative bg-slate-900/60 backdrop-blur-md border border-slate-800 hover:border-teal-500/40 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-teal-500/5 hover:-translate-y-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform duration-200">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100 group-hover:text-teal-400 transition-colors">
                  Administrator Desk
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Oversee inventory status, add assets, review reported tickets, print QR label codes, and delegate repair orders to field technicians.
                </p>
              </div>
            </div>
            <Link 
              to="/admin/assets" 
              className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 bg-slate-800 hover:bg-teal-500 text-slate-200 hover:text-slate-950 text-sm font-bold rounded-lg transition-all duration-200 border border-slate-700 hover:border-teal-400 shadow-md group-hover:shadow-teal-500/10"
            >
              Access System Desk
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Technician Portal Card */}
          <div className="group relative bg-slate-900/60 backdrop-blur-md border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform duration-200">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                  Technician Workspace
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Mobile-first operator cockpit. Update diagnostic logs in real-time, view steps for safety checklists, and complete tasks directly from the field.
                </p>
              </div>
            </div>
            <Link 
              to="/technician/tasks" 
              className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 bg-slate-800 hover:bg-indigo-500 text-slate-200 hover:text-slate-950 text-sm font-bold rounded-lg transition-all duration-200 border border-slate-700 hover:border-indigo-400 shadow-md group-hover:shadow-indigo-500/10"
            >
              Access Technician Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>

        {/* QR Scan Simulator Card */}
        <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800/80 rounded-2xl p-6 max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            
            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center text-teal-400 animate-float">
              <QrCode className="w-12 h-12" />
            </div>

            <div className="flex-1 space-y-3 text-center sm:text-left">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Simulate QR Label Scan
              </h4>
              <p className="text-xs text-slate-400">
                In production, scanning an asset's physical QR label links directly to its public triage checklist. Select an asset to simulate a mobile scan:
              </p>

              <div className="flex flex-col sm:flex-row gap-2 pt-1.5">
                <select
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                >
                  {assets.map((asset) => (
                    <option key={asset.code} value={asset.code}>
                      [{asset.code}] {asset.name} ({asset.status})
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleSimulateScan}
                  className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-extrabold rounded-lg shadow-md hover:shadow-teal-500/10 transition-all flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Scan Label
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-600 mt-12">
        <p>&copy; 2026 MaintainIQ Inc. Enterprise Operations. Designed with React + Tailwind CSS.</p>
      </footer>
      
    </div>
  );
}
