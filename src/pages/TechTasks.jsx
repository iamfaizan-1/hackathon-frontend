import React, { useState, useEffect } from "react";
import { Wrench, CheckCircle, ShieldAlert, FileText, IndianRupee, Play, Settings, Clipboard, DollarSign } from "lucide-react";
import { mockDb, subscribe } from "../services/mockDb";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardBody } from "../components/ui/Card";
import { Modal } from "../components/ui/Modal";

export default function TechTasks({ currentTech }) {
  const [issues, setIssues] = useState([]);
  const [assets, setAssets] = useState([]);

  // Resolve Modal states
  const [resolveIssue, setResolveIssue] = useState(null);
  const [notes, setNotes] = useState("");
  const [cost, setCost] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setIssues(mockDb.getIssues());
    setAssets(mockDb.getAssets());
    const unsubscribe = subscribe(() => {
      setIssues(mockDb.getIssues());
      setAssets(mockDb.getAssets());
    });
    return unsubscribe;
  }, []);

  const getAssetName = (code) => {
    const asset = assets.find(a => a.code === code);
    return asset ? asset.name : "Unknown Asset";
  };

  const getAssetLocation = (code) => {
    const asset = assets.find(a => a.code === code);
    return asset ? asset.location : "Unknown Location";
  };

  // Filter tasks for the selected technician (excluding Resolved to keep it focused on active work, but maybe showing resolved at the bottom)
  const myTasks = issues.filter(i => i.assignedTech === currentTech);
  const activeTasks = myTasks.filter(i => i.status !== "Resolved");
  const completedTasks = myTasks.filter(i => i.status === "Resolved");

  // Handle progressive state switches
  const handleTransition = (issueNumber, currentStatus) => {
    if (currentStatus === "Assigned") {
      mockDb.updateIssueStatus(issueNumber, "Inspection Started");
    } else if (currentStatus === "Inspection Started") {
      mockDb.updateIssueStatus(issueNumber, "Maintenance In Progress");
    }
  };

  const handleOpenResolve = (issue) => {
    setResolveIssue(issue);
    setNotes("");
    setCost(0);
    setErrorMsg("");
  };

  const handleResolveSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    // Resolution Validations
    if (!notes.trim()) {
      setErrorMsg("Maintenance notes are required to resolve the ticket.");
      return;
    }
    if (notes.trim().length < 10) {
      setErrorMsg("Please enter detailed maintenance notes (minimum 10 characters).");
      return;
    }
    if (Number(cost) < 0) {
      setErrorMsg("Financial costs cannot be negative.");
      return;
    }

    mockDb.updateIssueStatus(
      resolveIssue.issueNumber, 
      "Resolved", 
      notes.trim(), 
      Math.max(0, Number(cost))
    );
    setResolveIssue(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Profile Info */}
      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest block">Active Operator</span>
          <h2 className="text-base font-bold text-slate-100">{currentTech}</h2>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Open Workorders</span>
          <span className="text-lg font-extrabold text-slate-200">{activeTasks.length} Assigned</span>
        </div>
      </div>

      {/* Active Work Orders */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 px-1">
          <Play className="w-3.5 h-3.5 text-indigo-400" />
          Active Work Orders ({activeTasks.length})
        </h3>

        {activeTasks.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/10 border border-slate-900 border-dashed rounded-xl">
            <CheckCircle className="w-8 h-8 text-slate-650 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-500">All caught up! No active tasks assigned to you.</p>
          </div>
        ) : (
          activeTasks.map(task => (
            <Card key={task.issueNumber} className="border-slate-850 hover:border-indigo-500/25">
              <CardBody className="p-4 space-y-4">
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                      {task.issueNumber}
                    </span>
                    <h4 className="text-sm font-bold text-slate-200 mt-1.5">{task.title}</h4>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                      Asset: <span className="text-slate-300 font-bold">{getAssetName(task.assetId)}</span> ({task.assetId})
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Location: {getAssetLocation(task.assetId)}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge variant={task.priority === "High" || task.priority === "Critical" ? "danger" : "warning"}>
                      {task.priority}
                    </Badge>
                    <Badge>{task.status}</Badge>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900 text-xs text-slate-400 font-medium leading-relaxed">
                  {task.description}
                </div>

                {/* Progressive Actions (Large Mobile Touch Targets) */}
                <div className="pt-2">
                  {task.status === "Assigned" && (
                    <button
                      onClick={() => handleTransition(task.issueNumber, task.status)}
                      className="w-full py-3 bg-indigo-500 hover:bg-indigo-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                    >
                      <Clipboard className="w-4 h-4" />
                      Start Initial Inspection
                    </button>
                  )}

                  {task.status === "Inspection Started" && (
                    <button
                      onClick={() => handleTransition(task.issueNumber, task.status)}
                      className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-teal-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                    >
                      <Settings className="w-4 h-4" />
                      Begin Maintenance Repairs
                    </button>
                  )}

                  {task.status === "Maintenance In Progress" && (
                    <button
                      onClick={() => handleOpenResolve(task)}
                      className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Resolve & Lock Ticket
                    </button>
                  )}
                </div>

              </CardBody>
            </Card>
          ))
        )}
      </div>

      {/* Completed Tasks Queue */}
      {completedTasks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">
            Completed Tasks ({completedTasks.length})
          </h3>
          <div className="space-y-2.5">
            {completedTasks.map(task => (
              <div 
                key={task.issueNumber} 
                className="bg-slate-900/30 border border-slate-900 rounded-xl p-3.5 flex justify-between items-center opacity-70 hover:opacity-100 transition-opacity"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] text-slate-500 font-bold bg-slate-950 border border-slate-900 px-1 py-0.2 rounded">
                      {task.issueNumber}
                    </span>
                    <h5 className="text-xs font-bold text-slate-300">{task.title}</h5>
                  </div>
                  <span className="text-[9px] text-slate-500 block mt-0.5">Asset: {getAssetName(task.assetId)}</span>
                  <p className="text-[10px] text-slate-400 font-medium italic mt-1 leading-relaxed line-clamp-1">
                    "{task.techNotes}"
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant="success">Resolved</Badge>
                  <span className="text-[10px] text-teal-400 font-bold font-mono block mt-1">${task.cost}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resolve Issue Validation Modal */}
      <Modal
        isOpen={resolveIssue !== null}
        onClose={() => setResolveIssue(null)}
        title={resolveIssue ? `Complete Work Order: ${resolveIssue.issueNumber}` : ""}
        size="md"
      >
        <form onSubmit={handleResolveSubmit} className="space-y-4">
          
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold p-3 rounded-lg flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              {errorMsg}
            </div>
          )}

          {/* Maintenance notes input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase block">Maintenance Notes (Required) *</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide a detailed log of repair actions taken (minimum 10 characters)..."
              className="w-full h-24 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 placeholder-slate-650 resize-none font-medium"
              required
            />
          </div>

          {/* Repair Cost input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase block">Repairs Cost ($) *</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-500 font-bold text-xs"><DollarSign className="w-3.5 h-3.5" /></span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-4 py-2 text-xs font-mono font-bold text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
            <span className="text-[10px] text-slate-500 block">Include hardware replacement and specialized testing costs. Must not be negative.</span>
          </div>

          {/* Safety Check Confirmation */}
          <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3.5 space-y-2">
            <h5 className="text-xs font-bold text-amber-400 uppercase flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Pre-Operational Safety Checks
            </h5>
            <div className="text-[11px] text-slate-400 space-y-1">
              <label className="flex items-center gap-2 cursor-pointer py-0.5">
                <input type="checkbox" className="rounded border-slate-800 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0" required />
                <span>All lockout devices removed and breaker energized</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer py-0.5">
                <input type="checkbox" className="rounded border-slate-800 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0" required />
                <span>Diagnostics checked and clearances verified clear of tools</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer py-0.5">
                <input type="checkbox" className="rounded border-slate-800 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0" required />
                <span>Physical inspection complete, safety guards replaced</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setResolveIssue(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="indigo">
              Resolve Issue
            </Button>
          </div>

        </form>
      </Modal>

    </div>
  );
}
