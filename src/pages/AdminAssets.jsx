import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Filter, QrCode, ClipboardList, Clock, ShieldAlert, Download, X } from "lucide-react";
import { mockDb, subscribe } from "../services/mockDb";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardBody } from "../components/ui/Card";
import { Modal } from "../components/ui/Modal";
import { QRGenerator } from "../components/ui/QRGenerator";

export default function AdminAssets() {
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);
  
  // Filter/Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAsset, setNewAsset] = useState({
    code: "",
    name: "",
    category: "Mechanical",
    location: "",
    condition: "Good",
    status: "Operational",
    lastServiceDate: "",
    nextServiceDate: "",
  });
  const [validationError, setValidationError] = useState("");

  // Load assets and subscribe to changes
  useEffect(() => {
    setAssets(mockDb.getAssets());
    const unsubscribe = subscribe(() => {
      setAssets(mockDb.getAssets());
    });
    return unsubscribe;
  }, []);

  // Update selected asset details if the backing asset list changes (e.g. status updates)
  useEffect(() => {
    if (selectedAsset) {
      const updated = assets.find(a => a.code === selectedAsset.code);
      if (updated) setSelectedAsset(updated);
    }
  }, [assets]);

  // Extract unique categories for filters
  const categories = ["ALL", ...new Set(assets.map(a => a.category))];
  const statuses = ["ALL", "Operational", "Issue Reported", "Under Inspection", "Under Maintenance", "Out of Service", "Retired"];

  // Filtered Assets
  const filteredAssets = assets.filter(asset => {
    const matchesSearch = 
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      asset.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.location.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === "ALL" || asset.status === statusFilter;
    const matchesCategory = categoryFilter === "ALL" || asset.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleAddAsset = (e) => {
    e.preventDefault();
    setValidationError("");

    if (!newAsset.code.trim()) {
      setValidationError("Asset Code is required.");
      return;
    }

    try {
      mockDb.addAsset({
        ...newAsset,
        code: newAsset.code.trim().toUpperCase()
      });
      
      // Reset form
      setNewAsset({
        code: "",
        name: "",
        category: "Mechanical",
        location: "",
        condition: "Good",
        status: "Operational",
        lastServiceDate: "",
        nextServiceDate: "",
      });
      setIsAddModalOpen(false);
    } catch (err) {
      setValidationError(err.message);
    }
  };

  const getPublicUrl = (code) => {
    return `${window.location.origin}/public/report/${code}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Action Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by code, name, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs font-semibold text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
          
          {/* Status */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-2 py-1.5 rounded-lg border border-slate-800">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-300 focus:outline-none cursor-pointer"
            >
              {statuses.map(st => (
                <option key={st} value={st} className="bg-slate-950">{st === "ALL" ? "All Statuses" : st}</option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-2 py-1.5 rounded-lg border border-slate-800">
            <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-300 focus:outline-none cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-slate-950">{cat === "ALL" ? "All Categories" : cat}</option>
              ))}
            </select>
          </div>

          {/* Add Button */}
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="ml-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Asset
          </Button>

        </div>

      </div>

      {/* Main Grid: Left is asset list, Right is Inspect drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Assets List */}
        <div className="lg:col-span-2 space-y-3">
          {filteredAssets.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/20 rounded-xl border border-slate-900 border-dashed">
              <ClipboardList className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-sm font-semibold">No assets match your search parameters.</p>
            </div>
          ) : (
            filteredAssets.map(asset => (
              <Card 
                key={asset.code}
                onClick={() => setSelectedAsset(asset)}
                className={`group border transition-all duration-200 ${
                  selectedAsset?.code === asset.code 
                    ? "border-teal-500/40 bg-teal-950/5 shadow-teal-500/5 shadow-lg" 
                    : "border-slate-800/80 hover:border-slate-700/60"
                }`}
              >
                <CardBody className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/10">
                        {asset.code}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">{asset.category}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-100 group-hover:text-teal-400 transition-colors">
                      {asset.name}
                    </h3>
                    <span className="text-[11px] text-slate-400 block">{asset.location}</span>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-right hidden sm:block">
                      <div className="text-[10px] text-slate-500 font-semibold">Condition</div>
                      <span className="text-xs font-bold text-slate-300">{asset.condition}</span>
                    </div>
                    <Badge>{asset.status}</Badge>
                  </div>
                </CardBody>
              </Card>
            ))
          )}
        </div>

        {/* Selected Asset Inspection Drawer */}
        <div className="lg:col-span-1 lg:sticky lg:top-20">
          {selectedAsset ? (
            <Card className="border-slate-800">
              
              <CardHeader className="flex justify-between items-center py-3.5">
                <div className="flex items-center gap-1.5 text-slate-100 font-bold text-xs uppercase tracking-wider">
                  <ClipboardList className="w-4 h-4 text-teal-400" />
                  Asset Inspection Panel
                </div>
                <button 
                  onClick={() => setSelectedAsset(null)}
                  className="text-slate-500 hover:text-slate-200 p-1 hover:bg-slate-800 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </CardHeader>

              <CardBody className="space-y-6">
                
                {/* Basic Asset summary */}
                <div className="space-y-2 pb-4 border-b border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-slate-500 font-bold">{selectedAsset.code}</span>
                    <Badge>{selectedAsset.status}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-slate-100">{selectedAsset.name}</h3>
                  <div className="text-xs text-slate-400">{selectedAsset.location}</div>
                </div>

                {/* Autogenerated QR code segment */}
                <div className="space-y-3 pb-6 border-b border-slate-800">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5 text-teal-400" />
                    Secure QR Label Code
                  </h4>

                  {/* QR Box with print boundary */}
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-col items-center">
                    
                    {/* The label layout mockup */}
                    <div className="bg-white p-4 rounded shadow-md text-slate-900 w-full max-w-[210px] flex flex-col items-center border border-slate-300">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">MaintainIQ Label</span>
                      
                      <QRGenerator 
                        value={getPublicUrl(selectedAsset.code)} 
                        size={130} 
                        qrLink={`/public/report/${selectedAsset.code}`}
                      />
                      
                      <span className="text-[10px] font-extrabold text-slate-900 mt-2 tracking-wide font-mono">
                        ID: {selectedAsset.code}
                      </span>
                      <span className="text-[7px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider text-center">
                        Scan to report issue or verify logs
                      </span>
                    </div>

                  </div>
                </div>

                {/* History log timeline */}
                <div className="space-y-3.5">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-400 animate-pulse-soft" />
                    Service History Logs
                  </h4>

                  <div className="space-y-3 max-h-52 overflow-y-auto pr-1 bg-slate-950/45 p-3 rounded-lg border border-slate-850/50">
                    {mockDb.getLogsForAsset(selectedAsset.code).length === 0 ? (
                      <p className="text-[10px] text-slate-500">No log events recorded.</p>
                    ) : (
                      mockDb.getLogsForAsset(selectedAsset.code).map((log, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start text-xs border-b border-slate-900/60 pb-2.5 last:border-b-0 last:pb-0">
                          <div className="w-1.5 h-1.5 bg-teal-500 rounded-full shrink-0 mt-1.5 shadow-glow" />
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-semibold text-slate-400">
                              {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <p className="text-slate-200 font-medium text-[11px] leading-tight">
                              {log.action}
                            </p>
                            <div className="text-[9px] text-slate-500 font-bold">
                              Actor: <span className="text-slate-400">{log.actor}</span>
                              {log.linkedIssueId && (
                                <span className="ml-2 font-mono text-teal-400">({log.linkedIssueId})</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </CardBody>
            </Card>
          ) : (
            <div className="bg-slate-900/10 border border-slate-900 border-dashed rounded-xl p-8 text-center text-slate-500">
              <QrCode className="w-10 h-10 mx-auto text-slate-650 mb-2" />
              <p className="text-xs font-semibold">Select an asset from the list to preview QR labels and timeline history logs.</p>
            </div>
          )}
        </div>

      </div>

      {/* Add Asset Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setValidationError("");
        }}
        title="Add Asset Record"
        size="md"
      >
        <form onSubmit={handleAddAsset} className="space-y-4">
          
          {validationError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold p-3 rounded-lg flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              {validationError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Asset Code */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase block">Asset Code *</label>
              <input
                type="text"
                placeholder="e.g. EQ-106"
                value={newAsset.code}
                onChange={(e) => setNewAsset({...newAsset, code: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                required
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase block">Category *</label>
              <select
                value={newAsset.category}
                onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="HVAC">HVAC</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Electrical">Electrical</option>
                <option value="IT / Infrastructure">IT / Infrastructure</option>
                <option value="Hydraulics">Hydraulics</option>
                <option value="Vehicles / Fleet">Vehicles / Fleet</option>
              </select>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase block">Asset Name *</label>
            <input
              type="text"
              placeholder="e.g. Auxiliary Steam Turbine B"
              value={newAsset.name}
              onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              required
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase block">Location *</label>
            <input
              type="text"
              placeholder="e.g. Boiler Room - Section C"
              value={newAsset.location}
              onChange={(e) => setNewAsset({...newAsset, location: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Condition */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase block">Condition</label>
              <select
                value={newAsset.condition}
                onChange={(e) => setNewAsset({...newAsset, condition: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
                <option value="Needs Service">Needs Service</option>
              </select>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase block">Initial Status</label>
              <select
                value={newAsset.status}
                onChange={(e) => setNewAsset({...newAsset, status: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              >
                <option value="Operational">Operational</option>
                <option value="Issue Reported">Issue Reported</option>
                <option value="Under Inspection">Under Inspection</option>
                <option value="Under Maintenance">Under Maintenance</option>
                <option value="Out of Service">Out of Service</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Last Service Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase block font-mono">Last Service Date</label>
              <input
                type="date"
                value={newAsset.lastServiceDate}
                onChange={(e) => setNewAsset({...newAsset, lastServiceDate: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>

            {/* Next Service Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase block font-mono">Next Service Date</label>
              <input
                type="date"
                value={newAsset.nextServiceDate}
                onChange={(e) => setNewAsset({...newAsset, nextServiceDate: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button 
              variant="secondary" 
              onClick={() => {
                setIsAddModalOpen(false);
                setValidationError("");
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Asset
            </Button>
          </div>

        </form>
      </Modal>

    </div>
  );
}
