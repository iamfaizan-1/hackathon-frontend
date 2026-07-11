// MaintainIQ Core State & Mock Service

// Initial preloaded assets
const INITIAL_ASSETS = [
  {
    code: "EQ-101",
    name: "Industrial HVAC System B",
    category: "HVAC",
    location: "Main Plant - Roof Sector D",
    condition: "Good",
    status: "Operational",
    lastServiceDate: "2026-05-10",
    nextServiceDate: "2026-11-10",
  },
  {
    code: "EQ-102",
    name: "Backup Diesel Generator 500kVA",
    category: "Electrical",
    location: "Utility Room - Ground Floor",
    condition: "Fair",
    status: "Operational",
    lastServiceDate: "2026-06-15",
    nextServiceDate: "2026-09-15",
  },
  {
    code: "EQ-103",
    name: "Heavy-Duty Conveyor Belt #3",
    category: "Mechanical",
    location: "Packaging Hall - Line A",
    condition: "Needs Service",
    status: "Issue Reported",
    lastServiceDate: "2026-04-01",
    nextServiceDate: "2026-07-01",
  },
  {
    code: "EQ-104",
    name: "Enterprise Database Server Rack B4",
    category: "IT / Infrastructure",
    location: "Data Center - Suite 200",
    condition: "Excellent",
    status: "Operational",
    lastServiceDate: "2026-01-20",
    nextServiceDate: "2026-07-20",
  },
  {
    code: "EQ-105",
    name: "Electric Forklift Toyota 8FGU",
    category: "Vehicles / Fleet",
    location: "Warehouse - Loading Dock 2",
    condition: "Poor",
    status: "Under Maintenance",
    lastServiceDate: "2026-03-12",
    nextServiceDate: "2026-06-12",
  }
];

// Initial issues linked to initial assets
const INITIAL_ISSUES = [
  {
    issueNumber: "ISS-001",
    assetId: "EQ-103",
    title: "Screeching motor noise & minor slip",
    description: "Conveyor belt is slipping under heavy loads, and there is a high-pitched screeching noise coming from the drive pulley.",
    priority: "High",
    category: "Mechanical",
    status: "Reported",
    assignedTech: null,
    techNotes: "",
    cost: 0,
  },
  {
    issueNumber: "ISS-002",
    assetId: "EQ-105",
    title: "Hydraulic cylinder pressure loss",
    description: "Forklift mast is slow to lift and exhibits drift when holding loaded pallets. Fluid leak suspected around lift cylinders.",
    priority: "High",
    category: "Hydraulics / Mechanical",
    status: "Maintenance In Progress",
    assignedTech: "Alex Rivera",
    techNotes: "Replaced seals in left hydraulic cylinder. Still checking line pressure.",
    cost: 320,
  }
];

// Initial history logs
const INITIAL_LOGS = [
  {
    timestamp: "2026-07-10T09:30:00Z",
    actor: "System Scheduler",
    action: "Asset created in database",
    assetId: "EQ-101",
  },
  {
    timestamp: "2026-07-10T09:30:00Z",
    actor: "System Scheduler",
    action: "Asset created in database",
    assetId: "EQ-102",
  },
  {
    timestamp: "2026-07-10T09:30:00Z",
    actor: "System Scheduler",
    action: "Asset created in database",
    assetId: "EQ-103",
  },
  {
    timestamp: "2026-07-10T09:30:00Z",
    actor: "System Scheduler",
    action: "Asset created in database",
    assetId: "EQ-104",
  },
  {
    timestamp: "2026-07-10T09:30:00Z",
    actor: "System Scheduler",
    action: "Asset created in database",
    assetId: "EQ-105",
  },
  {
    timestamp: "2026-07-11T14:15:00Z",
    actor: "Operator Steve",
    action: "Reported new issue ISS-001 (Screeching motor noise & minor slip)",
    assetId: "EQ-103",
    linkedIssueId: "ISS-001",
  },
  {
    timestamp: "2026-07-11T16:00:00Z",
    actor: "Admin Manager",
    action: "Assigned technician Alex Rivera to issue ISS-002",
    assetId: "EQ-105",
    linkedIssueId: "ISS-002",
  }
];

// Available technicians
export const TECHNICIANS = [
  "Alex Rivera",
  "Jordan Vance",
  "Morgan Chen",
  "Taylor Brooks"
];

// Database state
let assets = [];
let issues = [];
let logs = [];
let listeners = [];

// Initialize database from localStorage or preloads
function initDb() {
  const storedAssets = localStorage.getItem("maintainiq_assets");
  const storedIssues = localStorage.getItem("maintainiq_issues");
  const storedLogs = localStorage.getItem("maintainiq_logs");

  if (storedAssets) {
    assets = JSON.parse(storedAssets);
  } else {
    assets = [...INITIAL_ASSETS];
    saveAssets();
  }

  if (storedIssues) {
    issues = JSON.parse(storedIssues);
  } else {
    issues = [...INITIAL_ISSUES];
    saveIssues();
  }

  if (storedLogs) {
    logs = JSON.parse(storedLogs);
  } else {
    logs = [...INITIAL_LOGS];
    saveLogs();
  }
}

// Storage helpers
function saveAssets() {
  localStorage.setItem("maintainiq_assets", JSON.stringify(assets));
}

function saveIssues() {
  localStorage.setItem("maintainiq_issues", JSON.stringify(issues));
}

function saveLogs() {
  localStorage.setItem("maintainiq_logs", JSON.stringify(logs));
}

// Pub/sub subscription
export function subscribe(listener) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function notify() {
  listeners.forEach((l) => l());
}

// Initialize database right away
initDb();

// State API queries
export const mockDb = {
  // --- ASSETS ---
  getAssets: () => [...assets],
  
  getAssetByCode: (code) => assets.find((a) => a.code.toUpperCase() === code.toUpperCase()),
  
  addAsset: (asset) => {
    const codeUpper = asset.code.trim().toUpperCase();
    if (assets.some((a) => a.code.toUpperCase() === codeUpper)) {
      throw new Error(`Asset code "${asset.code}" already exists.`);
    }
    const newAsset = {
      ...asset,
      code: codeUpper,
      status: asset.status || "Operational",
    };
    assets.push(newAsset);
    saveAssets();
    
    mockDb.addLog("Admin Manager", `Created new asset: ${newAsset.name} [${newAsset.code}]`, newAsset.code);
    notify();
    return newAsset;
  },

  updateAssetStatus: (code, status) => {
    const asset = assets.find((a) => a.code.toUpperCase() === code.toUpperCase());
    if (asset) {
      const oldStatus = asset.status;
      asset.status = status;
      saveAssets();
      mockDb.addLog("System Status Tracker", `Updated asset status from "${oldStatus}" to "${status}"`, code);
      notify();
    }
  },

  // --- ISSUES ---
  getIssues: () => [...issues],
  
  getIssueByNumber: (issueNumber) => issues.find((i) => i.issueNumber === issueNumber),
  
  reportIssue: (assetCode, issueDetails) => {
    const asset = assets.find((item) => item.code.toUpperCase() === assetCode.toUpperCase());
    if (!asset) {
      throw new Error("This QR code is not linked to an asset.");
    }

    // Keep ticket numbers unique even when old records have been removed.
    const highestTicketNumber = issues.reduce((highest, issue) => {
      const number = Number.parseInt(issue.issueNumber.replace(/\D/g, ""), 10);
      return Number.isFinite(number) ? Math.max(highest, number) : highest;
    }, 100);
    const issueNumber = `ISS-${String(highestTicketNumber + 1).padStart(3, "0")}`;
    const newIssue = {
      issueNumber,
      assetId: assetCode,
      title: issueDetails.title,
      description: issueDetails.description,
      priority: issueDetails.priority || "Medium",
      category: issueDetails.category || "General",
      status: "Reported",
      assignedTech: null,
      techNotes: "",
      cost: 0,
      reportedAt: new Date().toISOString(),
      reporter: issueDetails.actor || "Public Operator",
    };
    
    issues.push(newIssue);
    saveIssues();

    // Update asset status
    asset.status = "Issue Reported";
    saveAssets();

    mockDb.addLog(
      issueDetails.actor || "Public Operator",
      `Reported issue ${issueNumber}: ${newIssue.title}`,
      assetCode,
      issueNumber
    );
    notify();
    return newIssue;
  },

  assignIssue: (issueNumber, technician) => {
    const issue = issues.find((i) => i.issueNumber === issueNumber);
    if (issue) {
      issue.assignedTech = technician;
      issue.status = technician ? "Assigned" : "Reported";
      saveIssues();
      
      mockDb.addLog(
        "Admin Manager",
        technician 
          ? `Assigned technician ${technician} to issue ${issueNumber}`
          : `Unassigned technician from issue ${issueNumber}`,
        issue.assetId,
        issueNumber
      );
      notify();
    }
  },

  updateIssueStatus: (issueNumber, status, techNotes = "", cost = 0) => {
    const issue = issues.find((i) => i.issueNumber === issueNumber);
    if (issue) {
      const oldStatus = issue.status;
      issue.status = status;
      if (techNotes) issue.techNotes = techNotes;
      if (cost >= 0) issue.cost = cost;
      
      saveIssues();
      
      mockDb.addLog(
        issue.assignedTech || "Technician",
        `Updated issue ${issueNumber} status to "${status}"`,
        issue.assetId,
        issueNumber
      );

      // If resolved, update asset status to Operational
      if (status === "Resolved") {
        const asset = assets.find((a) => a.code === issue.assetId);
        if (asset) {
          asset.status = "Operational";
          asset.condition = "Good"; // assume restored condition
          asset.lastServiceDate = new Date().toISOString().split("T")[0];
          // calculate next service date (6 months from now)
          const nextDate = new Date();
          nextDate.setMonth(nextDate.getMonth() + 6);
          asset.nextServiceDate = nextDate.toISOString().split("T")[0];
          saveAssets();
          
          mockDb.addLog(
            "System Automation",
            `Restored asset ${asset.code} status to Operational (restored condition Good)`,
            asset.code,
            issueNumber
          );
        }
      } else if (status === "Inspection Started") {
        const asset = assets.find((a) => a.code === issue.assetId);
        if (asset && asset.status !== "Under Inspection") {
          asset.status = "Under Inspection";
          saveAssets();
        }
      } else if (status === "Maintenance In Progress") {
        const asset = assets.find((a) => a.code === issue.assetId);
        if (asset && asset.status !== "Under Maintenance") {
          asset.status = "Under Maintenance";
          saveAssets();
        }
      }
      
      notify();
    }
  },

  // --- LOGS & HISTORY ---
  getLogs: () => [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
  
  getLogsForAsset: (assetCode) => {
    return logs
      .filter((l) => l.assetId.toUpperCase() === assetCode.toUpperCase())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },
  
  addLog: (actor, action, assetId, linkedIssueId = null) => {
    const newLog = {
      timestamp: new Date().toISOString(),
      actor,
      action,
      assetId,
      linkedIssueId,
    };
    logs.push(newLog);
    saveLogs();
  },

  // --- AI TRIAGE PROCESSOR ---
  runAiTriage: (text) => {
    const lower = text.toLowerCase();
    
    // Default triage values
    let title = "Reported Mechanical Anomaly";
    let category = "General Maintenance";
    let priority = "Medium";
    let potentialCauses = ["Wear and tear", "Vibration loosening", "Lack of lubrication"];
    let safetyChecks = ["Inspect surrounding workspace for hazards", "Maintain safe distance from moving parts"];

    // Category & details detection
    if (lower.includes("leak") || lower.includes("water") || lower.includes("coolant") || lower.includes("fluid") || lower.includes("oil")) {
      category = "Hydraulics & Fluids";
      title = "Detected Liquid Leak / Pressure Loss";
      priority = "High";
      potentialCauses = [
        "Worn dynamic shaft seal",
        "Loose hydraulic connector thread",
        "Ruptured flexible line hose",
        "Overfilled reservoir tank"
      ];
      safetyChecks = [
        "Place chemical spill containment tray under leak",
        "Depressurize lines before touching connections",
        "Wear fluid-resistant safety goggles & gloves"
      ];
    } else if (lower.includes("heat") || lower.includes("hot") || lower.includes("cooling") || lower.includes("ac") || lower.includes("hvac") || lower.includes("temperature")) {
      category = "HVAC & Thermal Systems";
      title = "Thermal Overheat / Fan Fault";
      priority = "High";
      potentialCauses = [
        "Clogged external condenser coils",
        "Ruptured condenser belt or broken fan motor",
        "Refrigerant circuit low pressure",
        "Faulty thermostat relay sensor"
      ];
      safetyChecks = [
        "De-energize main electrical breaker switch (LOTO)",
        "Allow compressor and heating elements to cool down (30 mins)",
        "Verify HVAC air filters are clear of blocking debris"
      ];
    } else if (lower.includes("electricity") || lower.includes("spark") || lower.includes("fuse") || lower.includes("wire") || lower.includes("circuit") || lower.includes("power")) {
      category = "Electrical System";
      title = "Electrical Panel / Power Fault";
      priority = "Critical";
      potentialCauses = [
        "Short circuit to earth ground",
        "Overloaded branch circuit breaker trip",
        "Terminals deteriorated due to thermal cycle",
        "Faulty voltage regulator module"
      ];
      safetyChecks = [
        "Perform full lock-out tag-out (LOTO) at upstream distribution board",
        "Verify absence of voltage with calibrated multimeter",
        "Do not touch bare metal; use rated insulated tools only"
      ];
    } else if (lower.includes("conveyor") || lower.includes("belt") || lower.includes("grind") || lower.includes("screech") || lower.includes("motor") || lower.includes("gear")) {
      category = "Mechanical Transmission";
      title = "Rotary Gearbox / Belt Friction Slip";
      priority = "High";
      potentialCauses = [
        "Misaligned drive shaft coupler",
        "Drive belt tension depletion (elongation)",
        "Bearing race wear causing friction overheating",
        "Gear teeth shear or lubrication depletion"
      ];
      safetyChecks = [
        "Apply Lockout-Tagout (LOTO) to primary motor drive disconnect",
        "Wait for rotational inertia to cease completely",
        "Secure loose clothing, long hair, and jewelry"
      ];
    } else if (lower.includes("server") || lower.includes("it") || lower.includes("network") || lower.includes("rack") || lower.includes("cable") || lower.includes("router")) {
      category = "IT & Infrastructure";
      title = "Infrastructure Offline / Rack Overheat";
      priority = "Medium";
      potentialCauses = [
        "Intake filter blocked with dust layer",
        "Redundant hot-swap power supply module failure",
        "Network switch patch cord disconnect",
        "Aggregated CPU queue overload"
      ];
      safetyChecks = [
        "Ensure electrostatic discharge (ESD) wrist strap is worn",
        "Verify server chassis sliding rails are locked",
        "Do not block flow vents of adjacent cabinets"
      ];
    } else if (lower.includes("forklift") || lower.includes("truck") || lower.includes("tire") || lower.includes("wheel") || lower.includes("steer") || lower.includes("brakes")) {
      category = "Fleet / Materials Handling";
      title = "Industrial Mobile Equipment Steering/Brakes";
      priority = "Critical";
      potentialCauses = [
        "Brake master cylinder fluid level depletion",
        "Steering linkage tie-rod wear",
        "Hydraulic seal rupture inside steering actuator",
        "Pneumatic tire pressure deflation"
      ];
      safetyChecks = [
        "Immobilize vehicle: engage parking brake & place wheel chocks",
        "Tag steering wheel 'DO NOT OPERATE' and secure vehicle key",
        "Deploy safety jacks before crawler inspection"
      ];
    }

    // Adjust title to encompass user input slightly
    if (text.length > 5 && text.length < 50) {
      title = `AI Suggestion: ${text}`;
    }

    return {
      title,
      category,
      priority,
      potentialCauses,
      safetyChecks,
    };
  },
};
