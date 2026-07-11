import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { AlertTriangle, Clock, MapPin, Activity, Send, Sparkles, CheckCircle2, ShieldAlert, BookOpen, ArrowLeft, ArrowRight, ClipboardList } from "lucide-react";
import { mockDb } from "../services/mockDb";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, CardBody, CardFooter } from "../components/ui/Card";

export default function PublicReportView() {
  const { assetCode } = useParams();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [description, setDescription] = useState("");
  const [isTriageRunning, setIsTriageRunning] = useState(false);
  const [triageResult, setTriageResult] = useState(null);

  // Editable fields
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");

  // Safety checklist states
  const [safetyChecked, setSafetyChecked] = useState({});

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

  useEffect(() => {
    if (asset) {
      setEditTitle(`Unscheduled Maintenance - ${asset.code}`);
      setEditCategory(asset.category || "General");
      setEditPriority("Medium");
    }
  }, [asset]);

  // Run mock AI triage
  const handleAiTriage = () => {
    if (!description.trim()) return;
    setIsTriageRunning(true);
    
    // Simulate slight delay (600ms) for AI calculation feel
    setTimeout(() => {
      const result = mockDb.runAiTriage(description);
      setTriageResult(result);
      setEditTitle(result.title);
      setEditCategory(result.category);
      setEditPriority(result.priority);
      setIsTriageRunning(false);
      // Reset safety checks
      setSafetyChecked({});
    }, 600);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !description.trim()) return;

    // Verify all safety checks if triage suggested them
    if (triageResult && triageResult.safetyChecks) {
      const unchecked = triageResult.safetyChecks.some((_, idx) => !safetyChecked[idx]);
      if (unchecked) {
        alert("Please review and confirm all safety protocols before submitting.");
        return;
      }
    }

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

  const handleResetForm = () => {
    setSubmittedIssue(null);
    setDescription("");
    setTriageResult(null);
    setSafetyChecked({});
    if (asset) {
      setEditTitle(`Unscheduled Maintenance - ${asset.code}`);
      setEditCategory(asset.category || "General");
      setEditPriority("Medium");
    }
  };

  const toggleSafetyCheck = (idx) => {
    setSafetyChecked(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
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
            The QR code code <span className="font-mono text-slate-200 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{assetCode}</span> does not match any items in the MaintainIQ directory.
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
      
      {/* Back button & page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-900">
        <div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 font-bold mb-2 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Portal Selector
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-teal-400" />
            Dynamic Incident Triage Page
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Fill out a report for QR Code scan: <span className="font-mono text-slate-200 bg-slate-900 px-1 py-0.5 rounded border border-slate-850 font-bold">{asset.code}</span>
          </p>
        </div>

        <Link 
          to={`/public/asset/${asset.code}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-xs font-semibold text-teal-400 border border-slate-800 rounded-lg transition-colors"
        >
          View Public Asset Details
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {submittedIssue ? (
        // Premium Success Feedback Screen
        <Card className="border-teal-500/30 overflow-hidden relative">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 to-emerald-500" />
          
          <CardBody className="py-12 px-6 sm:px-10 text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto animate-bounce-soft">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Report Logged Successfully</h2>
              <span className="inline-block font-mono text-sm font-bold text-teal-400 bg-teal-950/40 border border-teal-500/20 px-3 py-1 rounded-full mt-1">
                TICKET ID: {submittedIssue.issueNumber}
              </span>
              <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed pt-2">
                Your incident report has been securely saved in the MaintainIQ database. The operations desk has been notified, and the manager will assign a technician to inspect the asset shortly.
              </p>
            </div>

            {/* Summary details */}
            <div className="bg-slate-900/50 rounded-xl border border-slate-800/80 p-5 max-w-md mx-auto text-left space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">Ticket Summary</h4>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <span className="text-slate-500 font-bold">Asset:</span>
                <span className="col-span-2 text-slate-200 font-semibold">{asset.name} ({asset.code})</span>
                
                <span className="text-slate-500 font-bold">Category:</span>
                <span className="col-span-2 text-slate-200">{submittedIssue.category}</span>
                
                <span className="text-slate-500 font-bold">Severity:</span>
                <span className="col-span-2">
                  <Badge variant={submittedIssue.priority === "High" || submittedIssue.priority === "Critical" ? "danger" : "warning"}>
                    {submittedIssue.priority}
                  </Badge>
                </span>
                
                <span className="text-slate-500 font-bold">Details:</span>
                <span className="col-span-2 text-slate-400 italic line-clamp-2">"{submittedIssue.description}"</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button onClick={handleResetForm} variant="accent" className="w-full sm:w-auto">
                File Another Report
              </Button>
              <Link 
                to="/admin/issues" 
                className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold rounded-lg transition-colors border border-slate-700 text-center"
              >
                Access Admin Desk (Verify Assignment)
              </Link>
            </div>
          </CardBody>
        </Card>
      ) : (
        // Main reporting form workflow
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left asset brief */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="overflow-hidden border-slate-850">
              <div className={`h-1 bg-gradient-to-r ${
                asset.status === "Operational" ? "from-emerald-500 to-teal-500" :
                asset.status === "Issue Reported" ? "from-amber-500 to-yellow-500" :
                "from-indigo-500 to-blue-500"
              }`} />
              <CardBody className="p-4 space-y-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Target Asset</span>
                  <h3 className="text-base font-bold text-slate-100 mt-0.5">{asset.name}</h3>
                  <span className="font-mono text-[10px] text-teal-400 bg-teal-500/10 px-1.5 py-0.2 rounded mt-1.5 inline-block">
                    Code: {asset.code}
                  </span>
                </div>

                <div className="space-y-2 border-t border-slate-900 pt-3 text-xs">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Current Status:</span>
                    <Badge>{asset.status}</Badge>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Condition:</span>
                    <span className="text-slate-200 font-bold">{asset.condition}</span>
                  </div>
                  <div className="flex justify-between items-start text-slate-400">
                    <span>Location:</span>
                    <span className="text-slate-200 text-right max-w-[150px] font-medium">{asset.location}</span>
                  </div>
                </div>

                {/* Secure policy banner */}
                <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-lg text-[10px] text-slate-500 leading-relaxed flex gap-2">
                  <BookOpen className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                  <span>
                    Incident filing generates a permanent cryptographic maintenance log entry. Operator identities and device contexts are recorded automatically.
                  </span>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Right report form */}
          <div className="lg:col-span-2">
            <Card className="border-slate-850">
              <CardHeader className="py-4 flex justify-between items-center">
                <div className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Outage / Malfunction Details
                </div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Step 1 of 2</span>
              </CardHeader>

              <CardBody className="p-5 space-y-6">
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  
                  {/* Step 1: Natural Language Description */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                      1. Describe the Issue in Natural Language *
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g. 'The HVAC condenser on sector D is vibrating violently and emitting a sharp metallic scraping noise. It feels hot and is failing to cool the main server room...'"
                      className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-100 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 placeholder-slate-650 resize-none font-medium leading-relaxed"
                      required
                    />
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-1">
                      <span className="text-[10px] text-slate-500 font-medium">Please be specific regarding anomalous noise, temperature spikes, or fluid leakage.</span>
                      <button
                        type="button"
                        onClick={handleAiTriage}
                        disabled={!description.trim() || isTriageRunning}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 font-bold bg-teal-500/10 hover:bg-teal-500/20 px-3.5 py-2 rounded-lg border border-teal-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5 animate-pulse-soft text-teal-400" />
                        {isTriageRunning ? "AI Triage Running..." : "Run AI Triage Report"}
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Diagnostic Triage Review */}
                  {triageResult ? (
                    <div className="bg-slate-950/80 rounded-xl border border-teal-500/20 p-5 space-y-5 shadow-inner animate-fade-in">
                      
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-900">
                        <Sparkles className="w-4 h-4 text-teal-400" />
                        <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider">AI Suggested Triage Details</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Title input */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Suggested Title *</label>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                            required
                          />
                        </div>

                        {/* Category input */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Class/Category *</label>
                          <input
                            type="text"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                            required
                          />
                        </div>

                        {/* Priority Selector */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Suggested Priority</label>
                          <select
                            value={editPriority}
                            onChange={(e) => setEditPriority(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
                          >
                            <option value="Low">Low Priority</option>
                            <option value="Medium">Medium Priority</option>
                            <option value="High">High Priority</option>
                            <option value="Critical">Critical Priority</option>
                          </select>
                        </div>

                      </div>

                      {/* Diagnostic Causes */}
                      <div className="space-y-2 pt-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">Potential Diagnostic Causes</span>
                        <ul className="list-disc list-inside text-xs text-slate-355 space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-850">
                          {triageResult.potentialCauses.map((cause, idx) => (
                            <li key={idx} className="text-slate-300 font-medium">{cause}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Safety Rules (Mandatory check checkboxes) */}
                      {triageResult.safetyChecks && triageResult.safetyChecks.length > 0 && (
                        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 space-y-3">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400 uppercase">
                            <ShieldAlert className="w-4 h-4" />
                            Acknowledge Mandatory Safety Protocols
                          </div>
                          
                          <div className="space-y-2">
                            {triageResult.safetyChecks.map((check, idx) => (
                              <label key={idx} className="flex items-start gap-2.5 cursor-pointer text-xs text-rose-350 select-none">
                                <input
                                  type="checkbox"
                                  checked={!!safetyChecked[idx]}
                                  onChange={() => toggleSafetyCheck(idx)}
                                  className="mt-0.5 rounded border-rose-900/50 bg-slate-950 text-rose-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                                />
                                <span className={safetyChecked[idx] ? "line-through text-slate-500 transition-all" : "font-medium"}>
                                  {check}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  ) : (
                    // Default basic fields (before AI Triage run)
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/40 border border-slate-850 rounded-xl p-4">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Report Title</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-slate-900/60 border border-slate-800/80 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Initial Priority</label>
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="w-full bg-slate-900/60 border border-slate-800/80 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Form Submission */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-900">
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 text-xs font-bold rounded-lg border border-slate-800 transition-colors"
                    >
                      Clear
                    </button>
                    <Button 
                      type="submit" 
                      variant="primary" 
                      disabled={!editTitle.trim() || !description.trim() || (triageResult && triageResult.safetyChecks && triageResult.safetyChecks.some((_, idx) => !safetyChecked[idx]))}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Submit Incident Report
                    </Button>
                  </div>

                </form>
              </CardBody>
            </Card>
          </div>

        </div>
      )}

    </div>
  );
}
