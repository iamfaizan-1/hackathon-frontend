import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { AlertTriangle, Clock, MapPin, Activity, HelpCircle, Send, Sparkles, CheckCircle2, ShieldAlert, BookOpen } from "lucide-react";
import { mockDb } from "../services/mockDb";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardBody, CardFooter } from "../components/ui/Card";
import { Modal } from "../components/ui/Modal";

export default function PublicAssetView() {
  const { assetCode } = useParams();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Issue Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [isTriageRunning, setIsTriageRunning] = useState(false);
  const [triageResult, setTriageResult] = useState(null);

  // Editable fields after triage
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");

  // Submission result state
  const [submittedIssue, setSubmittedIssue] = useState(null);

  // Fetch asset details on load
  const loadAsset = () => {
    setLoading(true);
    const data = mockDb.getAssetByCode(assetCode);
    setAsset(data);
    setLoading(false);
  };

  useEffect(() => {
    loadAsset();
  }, [assetCode]);

  // A QR report can be submitted without AI assistance. Triage only refines
  // these editable defaults for the operator.
  useEffect(() => {
    if (asset) {
      setEditTitle("New maintenance report");
      setEditCategory(asset.category || "General");
      setEditPriority("Medium");
    }
  }, [asset]);

  // Run mock AI triage
  const handleAiTriage = () => {
    if (!description.trim()) return;
    setIsTriageRunning(true);
    
    // Simulate slight delay (500ms) for AI calculation feel
    setTimeout(() => {
      const result = mockDb.runAiTriage(description);
      setTriageResult(result);
      setEditTitle(result.title);
      setEditCategory(result.category);
      setEditPriority(result.priority);
      setIsTriageRunning(false);
    }, 600);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !description.trim()) return;

    const issueDetails = {
      title: editTitle,
      description: description,
      priority: editPriority,
      category: editCategory,
      actor: "Operator QR Scan",
    };

    const newIssue = mockDb.reportIssue(asset.code, issueDetails);
    setSubmittedIssue(newIssue);
    loadAsset(); // Reload asset status (should be Issue Reported now)
  };

  const handleCloseSuccess = () => {
    setIsModalOpen(false);
    setSubmittedIssue(null);
    setDescription("");
    setTriageResult(null);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-500" />
        <p className="text-slate-400 text-sm">Querying secure asset database...</p>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="text-center py-16 space-y-6">
        <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-400 mx-auto border border-rose-500/25">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-100">Asset Record Not Found</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            The QR label scanned code <span className="font-mono text-slate-200 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{assetCode}</span> does not match any items in the MaintainIQ directory.
          </p>
        </div>
        <Link to="/" className="inline-block mt-4 text-teal-400 hover:text-teal-300 font-semibold text-sm">
          Return to Portal Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Asset Core Details Card */}
      <Card className="overflow-visible relative">
        {/* Glow border marker based on status */}
        <div className={`absolute top-0 left-0 right-0 h-1.5 ${
          asset.status === "Operational" ? "bg-emerald-500" :
          asset.status === "Issue Reported" ? "bg-amber-500" :
          asset.status === "Under Maintenance" || asset.status === "Under Inspection" ? "bg-indigo-500" :
          "bg-rose-500"
        }`} />

        <CardBody className="pt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-800/80">
            <div>
              <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">
                Asset Code: {asset.code}
              </span>
              <h2 className="text-2xl font-extrabold text-slate-100 mt-1">
                {asset.name}
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{asset.location}</span>
              </div>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <Badge>{asset.status}</Badge>
              <div className="text-[11px] text-slate-400 font-semibold">
                Condition: <span className="text-slate-200">{asset.condition}</span>
              </div>
            </div>
          </div>

          {/* Secure details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex items-start gap-3">
              <Activity className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Classification</h4>
                <p className="text-sm font-semibold text-slate-200 mt-1">{asset.category}</p>
              </div>
            </div>

            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex items-start gap-3">
              <Clock className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Operational Cycles</h4>
                <p className="text-xs text-slate-300 mt-1 font-medium">
                  Last Serviced: <span className="font-semibold text-slate-100">{asset.lastServiceDate || "N/A"}</span>
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Next Scheduled: <span className="font-semibold text-slate-200">{asset.nextServiceDate || "N/A"}</span>
                </p>
              </div>
            </div>

          </div>

          {/* Info notice explaining what is hidden */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex gap-3 text-xs text-slate-400">
            <BookOpen className="w-5 h-5 text-slate-500 shrink-0" />
            <div>
              <span className="font-semibold text-slate-300 block mb-0.5">Public Privacy Guard Active</span>
              To comply with security and privacy policies, internal technician log comments, historic maintenance charts, and dollar repair values are encrypted and hidden from unauthorized scanners.
            </div>
          </div>

        </CardBody>

        <CardFooter className="flex justify-end gap-3 bg-slate-900/30">
          <Link to={`/public/report/${asset.code}`} className="w-full sm:w-auto">
            <Button
              variant={asset.status === "Operational" ? "primary" : "secondary"}
              className="w-full"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Report Asset Issue
            </Button>
          </Link>
        </CardFooter>
      </Card>

      {/* Report Issue Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseSuccess}
        title={`Report Incident: [${asset.code}]`}
        size="lg"
      >
        {submittedIssue ? (
          // Success workflow
          <div className="text-center py-6 space-y-6">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-full border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-100">Ticket Submitted Successfully</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Incident ticket <span className="font-mono font-bold text-slate-200 bg-slate-950 px-1.5 py-0.5 rounded">{submittedIssue.issueNumber}</span> was dispatched to the operations desk. Maintenance teams have been alerted.
              </p>
            </div>
            <div className="pt-2">
              <Button onClick={handleCloseSuccess} variant="accent">
                Close Notification
              </Button>
            </div>
          </div>
        ) : (
          // Report Form workflow
          <form onSubmit={handleFormSubmit} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                1. Describe the Issue in Natural Language
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what is wrong (e.g. 'The motor is making a high-pitched grinding sound and smells like smoke...')"
                className="w-full h-24 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-teal-500 placeholder-slate-600 resize-none font-medium"
                required
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] text-slate-500 font-medium">Be specific about noise, temperature, leakage, or safety issues.</span>
                <button
                  type="button"
                  onClick={handleAiTriage}
                  disabled={!description.trim() || isTriageRunning}
                  className="inline-flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 font-bold bg-teal-500/10 hover:bg-teal-500/20 px-3 py-1.5 rounded-lg border border-teal-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 animate-pulse-soft" />
                  {isTriageRunning ? "AI Triage Running..." : "AI Triage Report"}
                </button>
              </div>
            </div>

            {!triageResult && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/50 border border-slate-800 rounded-xl p-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Issue title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
            )}

            {triageResult && (
              // AI suggestions container
              <div className="bg-slate-950/80 rounded-xl border border-teal-500/20 p-5 space-y-4 shadow-inner">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800/80">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider">AI Suggested Triage Details</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Editable Title */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Suggested Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                      required
                    />
                  </div>

                  {/* Editable Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                      required
                    />
                  </div>

                  {/* Editable Priority */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Suggested Priority</label>
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="High">High Priority</option>
                      <option value="Critical">Critical Priority</option>
                    </select>
                  </div>
                </div>

                {/* Diagnostic Causes */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Potential Causes (Diagnostic)</span>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800">
                    {triageResult.potentialCauses.map((cause, idx) => (
                      <li key={idx}>{cause}</li>
                    ))}
                  </ul>
                </div>

                {/* Safety Rules (Mandatory highlight) */}
                <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400 uppercase">
                    <AlertTriangle className="w-4 h-4" />
                    Recommended Safety Protocols
                  </div>
                  <ul className="list-disc list-inside text-xs text-rose-300 space-y-0.5 pl-0.5">
                    {triageResult.safetyChecks.map((check, idx) => (
                      <li key={idx}>{check}</li>
                    ))}
                  </ul>
                </div>

              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <Button variant="secondary" onClick={handleCloseSuccess}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="primary" 
                disabled={!editTitle.trim() || !description.trim()}
              >
                <Send className="w-4 h-4 mr-2" />
                Submit Incident Report
              </Button>
            </div>

          </form>
        )}
      </Modal>

    </div>
  );
}
