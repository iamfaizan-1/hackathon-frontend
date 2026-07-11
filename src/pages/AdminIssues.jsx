import React, { useState, useEffect } from "react";
import { Wrench, ShieldAlert, Award, FileText, IndianRupee, DollarSign } from "lucide-react";
import { mockDb, subscribe, TECHNICIANS } from "../services/mockDb";
import { Badge } from "../components/ui/Badge";
import { Card, CardHeader, CardBody } from "../components/ui/Card";

export default function AdminIssues() {
  const [issues, setIssues] = useState([]);
  const [assets, setAssets] = useState([]);

  useEffect(() => {
    setIssues(mockDb.getIssues());
    setAssets(mockDb.getAssets());
    const unsubscribe = subscribe(() => {
      setIssues(mockDb.getIssues());
      setAssets(mockDb.getAssets());
    });
    return unsubscribe;
  }, []);

  const handleAssign = (issueNumber, tech) => {
    mockDb.assignIssue(issueNumber, tech || null);
  };

  // Helper to map assetId to asset Name
  const getAssetName = (code) => {
    const asset = assets.find(a => a.code === code);
    return asset ? asset.name : "Unknown Asset";
  };

  // Calculate high-level stats
  const totalIssues = issues.length;
  const activeIssues = issues.filter(i => i.status !== "Resolved").length;
  const resolvedIssues = issues.filter(i => i.status === "Resolved").length;
  const totalCost = issues.reduce((sum, i) => sum + (Number(i.cost) || 0), 0);
  const orderedIssues = [...issues].sort((a, b) => {
    if (!a.assignedTech !== !b.assignedTech) return a.assignedTech ? 1 : -1;
    return new Date(b.reportedAt || 0) - new Date(a.reportedAt || 0);
  });

  return (
    <div className="space-y-6">
      
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <Card className="p-4 bg-slate-900/40 border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Total Incidents</span>
            <span className="text-xl sm:text-2xl font-extrabold text-slate-100">{totalIssues}</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
            <FileText className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/40 border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Active Queue</span>
            <span className="text-xl sm:text-2xl font-extrabold text-amber-400">{activeIssues}</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-5 h-5 animate-pulse-soft" />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/40 border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Resolved Tasks</span>
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-400">{resolvedIssues}</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Wrench className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/40 border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Accumulated Costs</span>
            <span className="text-xl sm:text-2xl font-extrabold text-teal-400">
              ${totalCost.toLocaleString()}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </Card>

      </div>

      {/* Issues Queue Table Layout */}
      <Card className="border-slate-800/80">
        
        <CardHeader className="py-4">
          <div className="flex items-center gap-2 font-bold text-xs text-slate-200 uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Reported Operational Outages & Tickets
          </div>
        </CardHeader>

        <CardBody className="p-0 overflow-x-auto">
          {issues.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <ShieldAlert className="w-10 h-10 mx-auto mb-2 text-slate-650" />
              <p className="text-xs font-semibold">No operational issues reported at this time.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <th className="px-6 py-3.5">Ticket #</th>
                  <th className="px-6 py-3.5">Asset Reference</th>
                  <th className="px-6 py-3.5">Issue Summary</th>
                  <th className="px-6 py-3.5">Severity</th>
                  <th className="px-6 py-3.5">Workflow Status</th>
                  <th className="px-6 py-3.5">Assigned Operator</th>
                  <th className="px-6 py-3.5 text-right">Maintenance Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {orderedIssues.map(issue => (
                  <tr key={issue.issueNumber} className="hover:bg-slate-900/25 transition-colors">
                    
                    {/* Ticket Code */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-slate-300 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                        {issue.issueNumber}
                      </span>
                    </td>

                    {/* Linked Asset */}
                    <td className="px-6 py-4">
                      <div className="text-xs font-bold text-slate-200">{getAssetName(issue.assetId)}</div>
                      <span className="font-mono text-[10px] text-slate-500 bg-slate-900 px-1 py-0.2 rounded mt-0.5 inline-block">
                        ID: {issue.assetId}
                      </span>
                    </td>

                    {/* Title & Desc */}
                    <td className="px-6 py-4 max-w-sm">
                      <h4 className="text-xs font-bold text-slate-200 line-clamp-1">{issue.title}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                        {issue.description}
                      </p>
                      {issue.techNotes && (
                        <div className="text-[9px] bg-indigo-500/5 text-indigo-400 border border-indigo-500/10 px-2 py-1 rounded mt-1 font-medium">
                          Notes: <span className="text-slate-400 font-normal">{issue.techNotes}</span>
                        </div>
                      )}
                    </td>

                    {/* Severity / Priority */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={issue.priority === "High" || issue.priority === "Critical" ? "danger" : "warning"}>
                        {issue.priority}
                      </Badge>
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge>{issue.status}</Badge>
                      {!issue.assignedTech && issue.status !== "Resolved" && (
                        <span className="block mt-1 text-[9px] font-bold uppercase tracking-wide text-amber-400">Awaiting manager assignment</span>
                      )}
                    </td>

                    {/* Assigned Technician selector */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 border border-slate-850 rounded-lg max-w-[170px]">
                        <Award className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <select
                          value={issue.assignedTech || ""}
                          onChange={(e) => handleAssign(issue.issueNumber, e.target.value)}
                          className="bg-transparent text-xs font-bold text-slate-300 focus:outline-none w-full cursor-pointer appearance-none pr-3"
                          disabled={issue.status === "Resolved"}
                        >
                          <option value="" className="bg-slate-950 text-slate-500">Unassigned</option>
                          {TECHNICIANS.map(tech => (
                            <option key={tech} value={tech} className="bg-slate-950 text-slate-200">
                              {tech}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* Total cost */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold text-teal-400 font-mono">
                      ${issue.cost > 0 ? issue.cost.toFixed(2) : "-"}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>

      </Card>

    </div>
  );
}
