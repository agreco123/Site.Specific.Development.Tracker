import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// AMHERST, NY — DATA SOURCED FROM CHAPTER 204 SUBDIVISION REGS
// Effective April 3, 2009 | Erie County, NY
// ── UPDATED with 2025 Verified Corrections ──
// ── V3: EDITABLE FIELDS + DRAG-AND-DROP MODULAR TASKS ──
// ============================================================
const INITIAL_TASKS = [
  // ── PRE-APPLICATION ──────────────────────────────────────
  {
    id: "pre1",
    name: "Site Feasibility & Due Diligence",
    phase: "Pre-Application",
    category: "Applicant",
    min: 14,
    avg: 21,
    max: 45,
    dependencies: [],
    responsible: "Applicant / Engineer",
    notes:
      "Title search, survey review, zoning check (Erie County parcel data), utility availability, flood zone check (FEMA FIRM), wetlands delineation per NYSDEC.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "pre2",
    name: "Boundary Survey & Topographic Survey",
    phase: "Pre-Application",
    category: "Applicant",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["pre1"],
    responsible: "NYS Licensed Land Surveyor",
    notes:
      "Required for all submissions. Must show existing monuments per §3-6. NAVD 1988 datum required; NGVD 1929 in flood hazard areas.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "pre3",
    name: "Pre-Application Conference with Planning Director",
    phase: "Pre-Application",
    category: "Town",
    min: 7,
    avg: 14,
    max: 30,
    dependencies: ["pre1"],
    responsible: "Planning Director (Town of Amherst)",
    notes:
      "MANDATORY per §4-2. Discuss streets, lots, reservations, drainage, soil, flood hazard, wetlands, sewer, water, fire protection. Planning Director classifies as Major or Minor per §4-3. Contact: (716) 631-7051, 5583 Main St, Williamsville.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "pre4",
    name: "Environmental Screening (SEQR Type II check / EAF prep)",
    phase: "Pre-Application",
    category: "Applicant",
    min: 7,
    avg: 14,
    max: 30,
    dependencies: ["pre3"],
    responsible: "Applicant / Environmental Consultant",
    notes:
      "Application not complete until SEQR determination of significance can be made per §4-4-4A. Town Code Chapter 104, Environmental Quality Review governs.",
    confidence: "High",
    risk: true,
    risk_desc:
      "SEQR full EIS can add 6–18 months if significant impact found. Wetlands on site (NYSDEC Part 664) trigger separate 401/404 process.",
  },
  // ── SKETCH PLAN (MAJOR) ──────────────────────────────────
  {
    id: "sk1",
    name: "Sketch Plan Preparation",
    phase: "Sketch Plan",
    category: "Applicant",
    min: 21,
    avg: 45,
    max: 90,
    dependencies: ["pre2", "pre3", "pre4"],
    responsible: "Applicant / PE / Surveyor",
    notes:
      "Per §4-6-1. Shows streets, lots, open space, drainage, utilities. Not recorded. Must show vegetation, wetlands, flood hazard areas per §4-6-1D.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "sk2",
    name: "Sketch Plan Submission & Completeness Review",
    phase: "Sketch Plan",
    category: "Town",
    min: 5,
    avg: 10,
    max: 21,
    dependencies: ["sk1"],
    responsible: "Planning Director",
    notes:
      "Fee paid to Town Clerk. Planning Director reviews for completeness per §4-4-4. Application null and void if not complete within 6 months of initial submittal.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "sk3",
    name: "Agency Referrals (Building, Highway, Engineering, Traffic & Safety, Assessor, Recreation)",
    phase: "Sketch Plan",
    category: "Town",
    min: 20,
    avg: 30,
    max: 40,
    dependencies: ["sk2"],
    responsible: "Multiple Town Departments",
    notes:
      "Per §4-6-1B. All referral agencies have 30 days from completeness determination to submit written comments.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "sk4",
    name: "Planning Board Public Hearing — Sketch Plan",
    phase: "Sketch Plan",
    category: "Town",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["sk3"],
    responsible: "Planning Board",
    notes:
      "Per §4-6-1C. Planning Board meets 1st & 3rd Thursdays at 6:30 PM. Must act within 62 days of completeness OR mutual extension.",
    confidence: "High",
    risk: true,
    risk_desc:
      "Bi-monthly meetings (1st & 3rd Thursdays) — avg wait ~15 days vs. 30 days for monthly boards.",
  },
  {
    id: "sk5",
    name: "Sketch Plan Approval — 2-Year Validity Window",
    phase: "Sketch Plan",
    category: "Milestone",
    min: 0,
    avg: 0,
    max: 0,
    dependencies: ["sk4"],
    responsible: "Planning Board",
    notes:
      "Per §1-9-1. Sketch plan approval expires in 2 years. Extension requires Planning Board determination of continued compliance.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  // ── PRELIMINARY PLAT ─────────────────────────────────────
  {
    id: "pp1",
    name: "Preliminary Plat & Improvement Plans Preparation",
    phase: "Preliminary Plat",
    category: "Applicant",
    min: 45,
    avg: 90,
    max: 180,
    dependencies: ["sk5"],
    responsible: "Applicant / PE / Surveyor",
    notes:
      "Per §4-6-2. Must cover entire tract. Include engineering drawings for ALL improvements.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "pp2",
    name: "Preliminary Plat Submission & Completeness",
    phase: "Preliminary Plat",
    category: "Town",
    min: 5,
    avg: 14,
    max: 21,
    dependencies: ["pp1"],
    responsible: "Planning Director",
    notes:
      "Full fee required. Planning Director reviews completeness. SEQR determination required before complete.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "pp3",
    name: "SEQR Determination of Significance",
    phase: "Preliminary Plat",
    category: "Town",
    min: 20,
    avg: 30,
    max: 45,
    dependencies: ["pp2"],
    responsible: "Planning Board (Lead Agency)",
    notes:
      "Required per Town Code Chapter 104. Negative Declaration allows process to continue. Positive Declaration triggers full EIS.",
    confidence: "High",
    risk: true,
    risk_desc: "Full EIS (Positive Declaration) adds 6–18+ months.",
  },
  {
    id: "pp4",
    name: "Agency Referrals — Preliminary Plat",
    phase: "Preliminary Plat",
    category: "Town",
    min: 20,
    avg: 30,
    max: 40,
    dependencies: ["pp2"],
    responsible: "Building, Highway, Engineering, Traffic & Safety Depts",
    notes:
      "Per §4-6-2B. 30 days from completeness. Same agencies as sketch plan.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "pp5",
    name: "Planning Board Public Hearing — Preliminary Plat",
    phase: "Preliminary Plat",
    category: "Town",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["pp3", "pp4"],
    responsible: "Planning Board",
    notes:
      "Per §4-4-6A(1) and §4-6-2C. Required within 62 days of completeness. Board meets 1st & 3rd Thursdays.",
    confidence: "High",
    risk: true,
    risk_desc: "Contested hearings may require multiple sessions.",
  },
  {
    id: "pp6",
    name: "Preliminary Plat Approval — 6-Month Validity",
    phase: "Preliminary Plat",
    category: "Milestone",
    min: 0,
    avg: 0,
    max: 0,
    dependencies: ["pp5"],
    responsible: "Planning Board",
    notes: "Per §1-9-1. Preliminary plat approval expires in 6 months.",
    confidence: "High",
    risk: true,
    risk_desc: "6-month window is tight.",
  },
  // ── INFRASTRUCTURE PERMITTING ─────────────────────────────
  {
    id: "inf0",
    name: "NYSDEC Jurisdictional Determination (JD) — NEW 2025",
    phase: "Infrastructure Permitting",
    category: "State Agency",
    min: 30,
    avg: 90,
    max: 180,
    dependencies: ["pp6"],
    responsible: "NYSDEC Region 9 (Buffalo)",
    notes:
      "NEW as of Jan 1, 2025: NYSDEC expanded freshwater wetlands jurisdiction. Sequential JD now required BEFORE wetlands permit application.",
    confidence: "Medium",
    risk: true,
    risk_desc:
      "NEW 2025 REGULATION: JD adds 90–180 days BEFORE wetlands permit.",
  },
  {
    id: "inf1",
    name: "NYSDEC Freshwater Wetlands Permit (if applicable)",
    phase: "Infrastructure Permitting",
    category: "State Agency",
    min: 90,
    avg: 180,
    max: 365,
    dependencies: ["inf0"],
    responsible: "NYSDEC Region 9 (Buffalo)",
    notes:
      "Article 24 Freshwater Wetlands permit. GP-0-25-003 may apply for minor impacts under 1/10 acre.",
    confidence: "Medium",
    risk: true,
    risk_desc:
      "Full individual permit 90–365 days. GP-0-25-003 may bypass for <1/10 acre.",
  },
  {
    id: "inf2",
    name: "Erie County Health Dept — Sanitary Sewer / Water Approval",
    phase: "Infrastructure Permitting",
    category: "County",
    min: 30,
    avg: 60,
    max: 120,
    dependencies: ["pp6"],
    responsible: "Erie County Dept of Health",
    notes:
      "Per §3-3-5A. Buildings with sanitary facilities must connect to Health Dept-approved sewer if available.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "inf3",
    name: "NYSDOT / Erie County DPW Highway Access Permit",
    phase: "Infrastructure Permitting",
    category: "State/County",
    min: 30,
    avg: 60,
    max: 120,
    dependencies: ["pp6"],
    responsible: "NYSDOT Region 5 or Erie County DPW",
    notes: "Required if subdivision accesses state or county road.",
    confidence: "Medium",
    risk: true,
    risk_desc: "State highway access permits can take 60–180 days.",
  },
  {
    id: "inf4",
    name: "Army Corps of Engineers Section 404",
    phase: "Infrastructure Permitting",
    category: "Federal",
    min: 60,
    avg: 120,
    max: 365,
    dependencies: ["pp6"],
    responsible: "USACE Buffalo District",
    notes:
      "Nationwide Permit may apply for minor impacts. Individual Permit for larger impacts.",
    confidence: "Medium",
    risk: true,
    risk_desc: "Individual permits 6–12+ months.",
  },
  // ── FINAL PLAT ───────────────────────────────────────────
  {
    id: "fp1",
    name: "Final Plat Preparation",
    phase: "Final Plat",
    category: "Applicant",
    min: 30,
    avg: 60,
    max: 90,
    dependencies: ["pp6", "inf2"],
    responsible: "Applicant / PE / NYS Licensed Surveyor",
    notes:
      "Per §4-6-3A. Must be submitted within 6 months of preliminary approval.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "fp2",
    name: "Final Plat Submission & Staff Review",
    phase: "Final Plat",
    category: "Town",
    min: 10,
    avg: 21,
    max: 30,
    dependencies: ["fp1"],
    responsible: "Planning Director / Town Engineer",
    notes:
      "Per §4-6-3B. 180 days to satisfy conditions after conditional approval.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "fp3",
    name: "Planning Board — Final Plat Approval",
    phase: "Final Plat",
    category: "Town",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["fp2"],
    responsible: "Planning Board",
    notes:
      "Per §4-6-3. No public hearing required if in substantial agreement with preliminary plat.",
    confidence: "High",
    risk: true,
    risk_desc:
      "If not in substantial agreement, public hearing adds 15–45 days.",
  },
  {
    id: "fp4",
    name: "Town Attorney Review — Protective Covenants",
    phase: "Final Plat",
    category: "Town",
    min: 7,
    avg: 14,
    max: 30,
    dependencies: ["fp3"],
    responsible: "Town Attorney",
    notes:
      "Per §4-6-3K. All protective covenants must be approved before filing with Erie County Clerk.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "fp5",
    name: "Final Plat Filing — Erie County Clerk",
    phase: "Final Plat",
    category: "Milestone",
    min: 3,
    avg: 7,
    max: 14,
    dependencies: ["fp4"],
    responsible: "Applicant",
    notes:
      "Per §4-6-3F. Must be filed within 62 days of Planning Board Chairman signature.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  // ── CONSTRUCTION PERMITTING ──────────────────────────────
  {
    id: "cp1",
    name: "Public & Private Improvement Permit (PIP)",
    phase: "Construction Permitting",
    category: "Town",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["fp5"],
    responsible: "Town Board & Town Engineer",
    notes:
      "Per §5-3-1. Town Board meets 1st Monday (work session) & 3rd Monday (regular meeting).",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "cp2",
    name: "Performance Bond Posting",
    phase: "Construction Permitting",
    category: "Applicant",
    min: 7,
    avg: 21,
    max: 45,
    dependencies: ["fp5"],
    responsible: "Applicant / Bonding Company",
    notes:
      "Per §5-2. Bond = up to 125% of remaining improvement cost. Not to exceed 3-year term.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "cp3",
    name: "Building Permits — Individual Lots",
    phase: "Construction Permitting",
    category: "Town",
    min: 14,
    avg: 21,
    max: 45,
    dependencies: ["cp1"],
    responsible: "Building Department",
    notes:
      "Per §1-7-2. Tree planting fee collected at time of building permit.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "cp4",
    name: "Tree Removal Permit (Chapter 179)",
    phase: "Construction Permitting",
    category: "Town",
    min: 7,
    avg: 14,
    max: 30,
    dependencies: ["fp3"],
    responsible: "Building Department",
    notes:
      "Per §3-2-4Q(a). No trees removed without Tree Removal Permit under Chapter 179.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  // ── CONSTRUCTION ─────────────────────────────────────────
  {
    id: "con1",
    name: "Site Clearing, Grading & Erosion Control",
    phase: "Construction",
    category: "Applicant",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["cp1", "cp4"],
    responsible: "Applicant / General Contractor",
    notes: "SPDES General Permit required. Erosion & Sediment Control Plan.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "con2",
    name: "Underground Utilities Installation",
    phase: "Construction",
    category: "Applicant",
    min: 30,
    avg: 60,
    max: 120,
    dependencies: ["con1"],
    responsible: "Applicant / Utility Contractors",
    notes:
      'Per §3-3-1. Utilities placed underground. Sanitary sewer before street. Water main min 8" diameter.',
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "con3",
    name: "Road Base & Pavement Construction",
    phase: "Construction",
    category: "Applicant",
    min: 30,
    avg: 60,
    max: 120,
    dependencies: ["con2"],
    responsible: "Applicant / Contractor",
    notes: "Per §3-2-4. Local streets: 28' min pavement, 52' ROW.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "con4",
    name: "Sidewalks, Curbs & ADA Ramps",
    phase: "Construction",
    category: "Applicant",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["con3"],
    responsible: "Applicant / Contractor",
    notes:
      "Per §3-2-4H. Sidewalks required on all collector streets and arterials. ADA-compliant ramps required.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "con5",
    name: "Street Trees Planting",
    phase: "Construction",
    category: "Applicant",
    min: 7,
    avg: 14,
    max: 30,
    dependencies: ["con4"],
    responsible: "Applicant / Landscape Contractor",
    notes:
      'Per §3-2-4Q(b). 1 tree per 40 LF of street frontage. 1¾" caliper min.',
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "con6",
    name: "Monuments & Lot Corner Markers",
    phase: "Construction",
    category: "Applicant",
    min: 7,
    avg: 14,
    max: 21,
    dependencies: ["con4"],
    responsible: "NYS Licensed Land Surveyor",
    notes: 'Per §3-6. Permanent concrete monuments 4"×6"×24" or 6" dia×24".',
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "con7",
    name: "Vertical Construction — Dwelling Units",
    phase: "Construction",
    category: "Applicant",
    min: 120,
    avg: 180,
    max: 365,
    dependencies: ["con3", "cp3"],
    responsible: "Builder / General Contractor",
    notes:
      "Individual building permits per lot. Construction season April–November.",
    confidence: "Medium",
    risk: true,
    risk_desc: 'Harsh winters (avg 92" snow) impacts scheduling.',
  },
  // ── INSPECTIONS & ACCEPTANCE ─────────────────────────────
  {
    id: "insp1",
    name: "Town Engineer Construction Inspections (Ongoing)",
    phase: "Inspections & Acceptance",
    category: "Town",
    min: 0,
    avg: 0,
    max: 0,
    dependencies: ["con1"],
    responsible: "Town Engineer",
    notes:
      "Per §5-4-2. Town Engineer inspects during construction. Inspection costs charged to petitioner.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "insp2",
    name: "PE As-Built Certification & Submission",
    phase: "Inspections & Acceptance",
    category: "Applicant",
    min: 14,
    avg: 30,
    max: 60,
    dependencies: ["con6", "con4", "con2"],
    responsible: "Registered PE",
    notes:
      "Per §5-4-1. Supervising PE certifies all improvements constructed as required.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "insp3",
    name: "Maintenance Bond Posting (25%)",
    phase: "Inspections & Acceptance",
    category: "Applicant",
    min: 7,
    avg: 14,
    max: 21,
    dependencies: ["insp2"],
    responsible: "Applicant / Bonding Company",
    notes: "Per §5-5. 2-year maintenance bond = 25% of construction cost.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
  {
    id: "insp4",
    name: "Town Engineer Cert & Town Board Acceptance",
    phase: "Inspections & Acceptance",
    category: "Town",
    min: 10,
    avg: 21,
    max: 45,
    dependencies: ["insp3"],
    responsible: "Town Engineer → Town Board",
    notes:
      "Per §4-6-3I(2). Town Board meets 1st & 3rd Mondays. Streets remain PRIVATE until accepted.",
    confidence: "High",
    risk: true,
    risk_desc: "Acceptance may be delayed if deficiencies found.",
  },
  {
    id: "insp5",
    name: "Certificate of Occupancy — Per Dwelling",
    phase: "Inspections & Acceptance",
    category: "Town",
    min: 7,
    avg: 14,
    max: 30,
    dependencies: ["con7", "insp1"],
    responsible: "Commissioner of Building",
    notes: "Per §1-7-2. No CO issued for non-conforming lots.",
    confidence: "High",
    risk: false,
    risk_desc: "",
  },
];

const AMHERST_DATA = {
  town: "Town of Amherst, NY",
  county: "Erie County",
  state: "New York",
  authority: "NYS Town Law §276 & §278",
  planningBoard: "1st & 3rd Thursdays at 6:30 PM (bi-monthly)",
  townBoard: "1st Monday (work session) & 3rd Monday (regular meeting)",
  planningDept: {
    address: "5583 Main St, Williamsville, NY 14221",
    phone: "(716) 631-7051",
    hours: "8:00 AM – 4:00 PM, Mon–Fri",
  },
  notes:
    "Jurisdiction excludes Village of Williamsville. Planning Director classifies subdivision as Major (10+ lots) or Minor (5–9 lots on existing street). SEQR review required.",
};

const PHASE_COLORS = {
  "Pre-Application": {
    bar: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "#10b981",
    glow: "rgba(16,185,129,0.2)",
  },
  "Sketch Plan": {
    bar: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "#f59e0b",
    glow: "rgba(245,158,11,0.2)",
  },
  "Preliminary Plat": {
    bar: "#f97316",
    bg: "rgba(249,115,22,0.08)",
    border: "#f97316",
    glow: "rgba(249,115,22,0.2)",
  },
  "Infrastructure Permitting": {
    bar: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "#ef4444",
    glow: "rgba(239,68,68,0.2)",
  },
  "Final Plat": {
    bar: "#6366f1",
    bg: "rgba(99,102,241,0.08)",
    border: "#6366f1",
    glow: "rgba(99,102,241,0.2)",
  },
  "Construction Permitting": {
    bar: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "#8b5cf6",
    glow: "rgba(139,92,246,0.2)",
  },
  Construction: {
    bar: "#06b6d4",
    bg: "rgba(6,182,212,0.08)",
    border: "#06b6d4",
    glow: "rgba(6,182,212,0.2)",
  },
  "Inspections & Acceptance": {
    bar: "#22c55e",
    bg: "rgba(34,197,94,0.08)",
    border: "#22c55e",
    glow: "rgba(34,197,94,0.2)",
  },
};

const PHASE_ORDER = [
  "Pre-Application",
  "Sketch Plan",
  "Preliminary Plat",
  "Infrastructure Permitting",
  "Final Plat",
  "Construction Permitting",
  "Construction",
  "Inspections & Acceptance",
];

function computeSchedule(tasks) {
  const map = {};
  tasks.forEach((t) => {
    map[t.id] = { ...t, startDay: 0, endDay: 0 };
  });
  function resolve(id) {
    const t = map[id];
    if (!t) return 0;
    if (t._resolved) return t.startDay;
    t._resolved = true;
    if (!t.dependencies || t.dependencies.length === 0) {
      t.startDay = 0;
    } else {
      t.startDay = Math.max(
        ...t.dependencies.map((dep) => {
          if (!map[dep]) return 0;
          resolve(dep);
          return map[dep].endDay;
        })
      );
    }
    t.endDay = t.startDay + (t.avg || 1);
    return t.startDay;
  }
  tasks.forEach((t) => resolve(t.id));
  return map;
}

const fontLink = document.createElement("link");
fontLink.href =
  "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=JetBrains+Mono:wght@400;500&display=swap";
fontLink.rel = "stylesheet";
if (!document.querySelector('link[href*="DM+Sans"]'))
  document.head.appendChild(fontLink);

const S = {
  fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  monoFont: "'JetBrains Mono', monospace",
};

// ── Inline edit component ──
function InlineEdit({
  value,
  onChange,
  type = "text",
  mono,
  style: extraStyle,
  min,
  step,
  placeholder,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);
  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus();
  }, [editing]);

  if (!editing) {
    return (
      <span
        onClick={(e) => {
          e.stopPropagation();
          setEditing(true);
        }}
        title="Click to edit"
        style={{
          cursor: "pointer",
          borderBottom: "1px dashed rgba(255,255,255,0.15)",
          paddingBottom: 1,
          transition: "border-color 0.2s",
          fontFamily: mono ? S.monoFont : "inherit",
          ...extraStyle,
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.borderBottomColor = "rgba(99,102,241,0.5)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.borderBottomColor = "rgba(255,255,255,0.15)")
        }
      >
        {value === "" || value === undefined
          ? placeholder || "—"
          : String(value)}
      </span>
    );
  }

  const commit = () => {
    setEditing(false);
    if (type === "number") {
      const n = parseFloat(draft);
      onChange(isNaN(n) ? 0 : n);
    } else {
      onChange(draft);
    }
  };

  return (
    <input
      ref={inputRef}
      type={type}
      value={draft}
      min={min}
      step={step}
      onChange={(e) =>
        setDraft(type === "number" ? e.target.value : e.target.value)
      }
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") {
          setDraft(value);
          setEditing(false);
        }
      }}
      onClick={(e) => e.stopPropagation()}
      style={{
        background: "rgba(99,102,241,0.1)",
        border: "1px solid rgba(99,102,241,0.4)",
        borderRadius: 6,
        padding: "2px 6px",
        color: "#e2e8f0",
        fontSize: "inherit",
        fontFamily: mono ? S.monoFont : S.fontFamily,
        outline: "none",
        width: type === "number" ? 52 : "100%",
        ...extraStyle,
      }}
    />
  );
}

// ── Inline textarea component ──
function InlineTextarea({ value, onChange, style: extraStyle, placeholder }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);
  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      ref.current.style.height = "auto";
      ref.current.style.height = ref.current.scrollHeight + "px";
    }
  }, [editing]);

  if (!editing) {
    return (
      <span
        onClick={(e) => {
          e.stopPropagation();
          setEditing(true);
        }}
        title="Click to edit"
        style={{
          cursor: "pointer",
          borderBottom: "1px dashed rgba(255,255,255,0.1)",
          transition: "border-color 0.2s",
          display: "inline",
          ...extraStyle,
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.borderBottomColor = "rgba(99,102,241,0.4)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.borderBottomColor = "rgba(255,255,255,0.1)")
        }
      >
        {value || placeholder || "—"}
      </span>
    );
  }

  const commit = () => {
    setEditing(false);
    onChange(draft);
  };

  return (
    <textarea
      ref={ref}
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        e.target.style.height = "auto";
        e.target.style.height = e.target.scrollHeight + "px";
      }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setDraft(value);
          setEditing(false);
        }
      }}
      onClick={(e) => e.stopPropagation()}
      style={{
        background: "rgba(99,102,241,0.08)",
        border: "1px solid rgba(99,102,241,0.3)",
        borderRadius: 8,
        padding: "6px 10px",
        color: "#e2e8f0",
        fontSize: "inherit",
        fontFamily: S.fontFamily,
        outline: "none",
        width: "100%",
        resize: "vertical",
        minHeight: 48,
        lineHeight: 1.6,
        ...extraStyle,
      }}
    />
  );
}

// ── Phase select ──
function PhaseSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <span
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        style={{
          cursor: "pointer",
          fontSize: 11,
          padding: "3px 10px",
          borderRadius: 6,
          background: PHASE_COLORS[value]?.bg || "rgba(255,255,255,0.04)",
          color: PHASE_COLORS[value]?.bar || "#94a3b8",
          border:
            "1px solid " +
            (PHASE_COLORS[value]?.border || "rgba(255,255,255,0.08)") +
            "33",
          fontWeight: 500,
          userSelect: "none",
        }}
      >
        {value} ▾
      </span>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            marginTop: 4,
            zIndex: 100,
            background: "#1e293b",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            overflow: "hidden",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            minWidth: 200,
          }}
        >
          {PHASE_ORDER.map((p) => (
            <div
              key={p}
              onClick={(e) => {
                e.stopPropagation();
                onChange(p);
                setOpen(false);
              }}
              style={{
                padding: "8px 14px",
                cursor: "pointer",
                background:
                  p === value ? "rgba(99,102,241,0.12)" : "transparent",
                color: PHASE_COLORS[p]?.bar || "#e2e8f0",
                fontSize: 12,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.06)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  p === value ? "rgba(99,102,241,0.12)" : "transparent")
              }
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 3,
                  background: PHASE_COLORS[p]?.bar,
                }}
              />
              {p}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===================== MAIN APP =====================
export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [activeTab, setActiveTab] = useState("gantt");
  const [startDate, setStartDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [viewMode, setViewMode] = useState("month");
  const [selectedTask, setSelectedTask] = useState(null);
  const [filterPhase, setFilterPhase] = useState("All");
  const [hoveredTask, setHoveredTask] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [dragTaskId, setDragTaskId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const ganttRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Task mutation helpers ──
  const updateTask = useCallback(
    (taskId, field, value) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, [field]: value } : t))
      );
      if (selectedTask?.id === taskId) {
        setSelectedTask((prev) => (prev ? { ...prev, [field]: value } : null));
      }
    },
    [selectedTask]
  );

  const addTask = useCallback(
    (afterId) => {
      const idx = tasks.findIndex((t) => t.id === afterId);
      const refTask = tasks[idx];
      const newId = "custom_" + Date.now();
      const newTask = {
        id: newId,
        name: "New Task",
        phase: refTask?.phase || "Pre-Application",
        category: "Applicant",
        min: 7,
        avg: 14,
        max: 30,
        dependencies: afterId ? [afterId] : [],
        responsible: "TBD",
        notes: "",
        confidence: "Medium",
        risk: false,
        risk_desc: "",
      };
      setTasks((prev) => {
        const copy = [...prev];
        copy.splice(idx + 1, 0, newTask);
        return copy;
      });
      setEditingTaskId(newId);
    },
    [tasks]
  );

  const deleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => {
        // Remove task and clean up dependencies referencing it
        return prev
          .filter((t) => t.id !== taskId)
          .map((t) => ({
            ...t,
            dependencies: t.dependencies.filter((d) => d !== taskId),
          }));
      });
      if (selectedTask?.id === taskId) setSelectedTask(null);
    },
    [selectedTask]
  );

  const duplicateTask = useCallback(
    (taskId) => {
      const idx = tasks.findIndex((t) => t.id === taskId);
      const src = tasks[idx];
      const newId = "dup_" + Date.now();
      const dup = { ...src, id: newId, name: src.name + " (copy)" };
      setTasks((prev) => {
        const copy = [...prev];
        copy.splice(idx + 1, 0, dup);
        return copy;
      });
    },
    [tasks]
  );

  // ── Drag and drop ──
  const handleDragStart = useCallback((taskId) => {
    setDragTaskId(taskId);
  }, []);

  const handleDragOver = useCallback(
    (taskId) => {
      if (taskId !== dragTaskId) setDragOverId(taskId);
    },
    [dragTaskId]
  );

  const handleDrop = useCallback(
    (targetId) => {
      if (!dragTaskId || dragTaskId === targetId) {
        setDragTaskId(null);
        setDragOverId(null);
        return;
      }
      setTasks((prev) => {
        const copy = [...prev];
        const fromIdx = copy.findIndex((t) => t.id === dragTaskId);
        const toIdx = copy.findIndex((t) => t.id === targetId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const [moved] = copy.splice(fromIdx, 1);
        copy.splice(toIdx, 0, moved);
        return copy;
      });
      setDragTaskId(null);
      setDragOverId(null);
    },
    [dragTaskId]
  );

  const handleDragEnd = useCallback(() => {
    setDragTaskId(null);
    setDragOverId(null);
  }, []);

  // ── Computed ──
  const schedule = computeSchedule(tasks);
  const totalDays = Math.max(
    ...tasks.map((t) => schedule[t.id]?.endDay || 0),
    1
  );
  const start = new Date(startDate);
  const projectedEnd = new Date(start);
  projectedEnd.setDate(projectedEnd.getDate() + totalDays);
  const dayWidth = viewMode === "week" ? 14 : viewMode === "month" ? 4 : 1.5;
  const phaseGroups = {};
  PHASE_ORDER.forEach((p) => {
    phaseGroups[p] = [];
  });
  tasks.forEach((t) => {
    if (phaseGroups[t.phase]) phaseGroups[t.phase].push(t);
  });
  const visiblePhases = filterPhase === "All" ? PHASE_ORDER : [filterPhase];
  const riskTasks = tasks.filter((t) => t.risk);
  const totalMonths = Math.round(totalDays / 30.44);

  const monthHeaders = [];
  let md = new Date(start);
  let dayCount = 0;
  while (dayCount < totalDays + 30) {
    const label = md.toLocaleString("default", {
      month: "short",
      year: "2-digit",
    });
    const daysInMonth = new Date(
      md.getFullYear(),
      md.getMonth() + 1,
      0
    ).getDate();
    monthHeaders.push({ label, days: daysInMonth, startDay: dayCount });
    dayCount += daysInMonth;
    md.setMonth(md.getMonth() + 1);
  }

  function getDayLabel(day) {
    const d = new Date(start);
    d.setDate(d.getDate() + day);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  function formatDate(date) {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // ── Button style helper ──
  const iconBtn = (accent = "#64748b", small) => ({
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: small ? 6 : 8,
    width: small ? 24 : 30,
    height: small ? 24 : 30,
    color: accent,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: small ? 12 : 14,
    transition: "all 0.2s",
    flexShrink: 0,
    padding: 0,
  });

  // ===================== RENDER =====================
  return (
    <div
      style={{
        fontFamily: S.fontFamily,
        background:
          "linear-gradient(145deg, #0c0f1a 0%, #111827 50%, #0c1220 100%)",
        minHeight: "100vh",
        color: "#e2e8f0",
      }}
    >
      {/* GRAIN */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E")`,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1400,
          margin: "0 auto",
          padding: "24px 20px",
        }}
      >
        {/* ── HEADER ── */}
        <div
          style={{
            marginBottom: 32,
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(-20px)",
            transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
                  }}
                >
                  ⬡
                </div>
                <div>
                  <h1
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      margin: 0,
                      letterSpacing: "-0.02em",
                      background: "linear-gradient(135deg, #e2e8f0, #94a3b8)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Amherst Development Tracker
                  </h1>
                  <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
                    Major Residential Subdivision · Erie County, NY ·{" "}
                    <span style={{ color: "#6366f1" }}>V3 — Editable</span>
                  </p>
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={() => setShowInfo(!showInfo)}
                style={{
                  background: showInfo
                    ? "rgba(99,102,241,0.15)"
                    : "rgba(255,255,255,0.04)",
                  border:
                    "1px solid " +
                    (showInfo
                      ? "rgba(99,102,241,0.4)"
                      : "rgba(255,255,255,0.08)"),
                  borderRadius: 10,
                  padding: "8px 14px",
                  color: showInfo ? "#a5b4fc" : "#94a3b8",
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: S.fontFamily,
                  fontWeight: 500,
                  transition: "all 0.2s",
                }}
              >
                ℹ Dept Info
              </button>
              <button
                onClick={() => addTask(tasks[tasks.length - 1]?.id)}
                style={{
                  background: "rgba(16,185,129,0.1)",
                  border: "1px solid rgba(16,185,129,0.25)",
                  borderRadius: 10,
                  padding: "8px 14px",
                  color: "#34d399",
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: S.fontFamily,
                  fontWeight: 600,
                  transition: "all 0.2s",
                }}
              >
                + Add Task
              </button>
              <button
                onClick={() => {
                  setTasks(INITIAL_TASKS);
                  setSelectedTask(null);
                  setEditingTaskId(null);
                }}
                style={{
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: 10,
                  padding: "8px 14px",
                  color: "#f87171",
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: S.fontFamily,
                  fontWeight: 500,
                  transition: "all 0.2s",
                }}
              >
                ↺ Reset
              </button>
              <div
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 10,
                  padding: "8px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}
                >
                  Start
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#e2e8f0",
                    fontSize: 13,
                    fontFamily: S.monoFont,
                    outline: "none",
                    cursor: "pointer",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Info Panel */}
          {showInfo && (
            <div
              style={{
                marginTop: 16,
                padding: "20px 24px",
                background: "rgba(99,102,241,0.06)",
                border: "1px solid rgba(99,102,241,0.15)",
                borderRadius: 16,
                animation: "fadeSlideIn 0.3s ease",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 20,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#6366f1",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      marginBottom: 6,
                    }}
                  >
                    Planning Department
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.7 }}
                  >
                    {AMHERST_DATA.planningDept.address}
                    <br />
                    {AMHERST_DATA.planningDept.phone}
                    <br />
                    {AMHERST_DATA.planningDept.hours}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#6366f1",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      marginBottom: 6,
                    }}
                  >
                    Planning Board
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.7 }}
                  >
                    {AMHERST_DATA.planningBoard}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#6366f1",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      marginBottom: 6,
                    }}
                  >
                    Town Board
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.7 }}
                  >
                    {AMHERST_DATA.townBoard}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#6366f1",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      marginBottom: 6,
                    }}
                  >
                    Authority
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.7 }}
                  >
                    {AMHERST_DATA.authority}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── STATS ROW ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
            marginBottom: 24,
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.15s",
          }}
        >
          {[
            {
              label: "Total Tasks",
              value: tasks.length,
              sub: `${riskTasks.length} risk items`,
              accent: "#6366f1",
            },
            {
              label: "Projected Duration",
              value: `${totalDays}d`,
              sub: `~${totalMonths} months`,
              accent: "#06b6d4",
            },
            {
              label: "Start → End",
              value: formatDate(start),
              sub: `→ ${formatDate(projectedEnd)}`,
              accent: "#10b981",
            },
            {
              label: "Risk Exposure",
              value: `${riskTasks.length}/${tasks.length}`,
              sub: `${Math.round(
                (riskTasks.length / tasks.length) * 100
              )}% of tasks`,
              accent: "#ef4444",
            },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 14,
                padding: "18px 20px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "#64748b",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: 8,
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#f1f5f9",
                  letterSpacing: "-0.02em",
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                {stat.sub}
              </div>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: 60,
                  height: "100%",
                  background: `linear-gradient(to left, ${stat.accent}08, transparent)`,
                  pointerEvents: "none",
                }}
              />
            </div>
          ))}
        </div>

        {/* ── TAB BAR ── */}
        <div
          style={{
            display: "flex",
            gap: 4,
            marginBottom: 20,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 14,
            padding: 4,
          }}
        >
          {[
            { key: "gantt", label: "Timeline", icon: "◫" },
            { key: "risks", label: "Risk Register", icon: "⚡" },
            { key: "details", label: "Task Details", icon: "☰" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                padding: "10px 16px",
                background:
                  activeTab === tab.key
                    ? "rgba(99,102,241,0.12)"
                    : "transparent",
                border:
                  activeTab === tab.key
                    ? "1px solid rgba(99,102,241,0.25)"
                    : "1px solid transparent",
                borderRadius: 10,
                color: activeTab === tab.key ? "#a5b4fc" : "#64748b",
                fontSize: 13,
                fontWeight: activeTab === tab.key ? 600 : 500,
                cursor: "pointer",
                fontFamily: S.fontFamily,
                transition: "all 0.25s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span style={{ fontSize: 14 }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ════════════════ GANTT TAB ════════════════ */}
        {activeTab === "gantt" && (
          <div
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {/* Controls */}
            <div
              style={{
                padding: "14px 20px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", gap: 6 }}>
                {["week", "month", "quarter"].map((v) => (
                  <button
                    key={v}
                    onClick={() => setViewMode(v)}
                    style={{
                      padding: "5px 14px",
                      borderRadius: 8,
                      background:
                        viewMode === v
                          ? "rgba(99,102,241,0.15)"
                          : "transparent",
                      border:
                        "1px solid " +
                        (viewMode === v
                          ? "rgba(99,102,241,0.3)"
                          : "rgba(255,255,255,0.06)"),
                      color: viewMode === v ? "#a5b4fc" : "#64748b",
                      fontSize: 12,
                      cursor: "pointer",
                      fontFamily: S.fontFamily,
                      fontWeight: 500,
                    }}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: "#475569" }}>
                  Drag ⬡ handles to reorder
                </span>
                <select
                  value={filterPhase}
                  onChange={(e) => setFilterPhase(e.target.value)}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8,
                    padding: "5px 10px",
                    color: "#e2e8f0",
                    fontSize: 12,
                    fontFamily: S.fontFamily,
                    cursor: "pointer",
                    outline: "none",
                  }}
                >
                  <option value="All">All Phases</option>
                  {PHASE_ORDER.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chart */}
            <div
              ref={ganttRef}
              style={{
                overflowX: "auto",
                overflowY: "auto",
                maxHeight: "70vh",
              }}
            >
              <div
                style={{
                  minWidth: totalDays * dayWidth + 360,
                  position: "relative",
                }}
              >
                {/* Month Header */}
                <div
                  style={{
                    display: "flex",
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    background: "rgba(15,23,42,0.95)",
                    backdropFilter: "blur(12px)",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div
                    style={{
                      width: 340,
                      minWidth: 340,
                      padding: "10px 16px",
                      fontSize: 11,
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      position: "sticky",
                      left: 0,
                      zIndex: 12,
                      background: "rgba(15,23,42,0.95)",
                      backdropFilter: "blur(12px)",
                      borderRight: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    Task
                  </div>
                  <div style={{ display: "flex", flex: 1 }}>
                    {monthHeaders.map((mh, i) => (
                      <div
                        key={i}
                        style={{
                          width: mh.days * dayWidth,
                          minWidth: mh.days * dayWidth,
                          padding: "10px 8px",
                          fontSize: 11,
                          color: "#64748b",
                          fontWeight: 500,
                          borderLeft: "1px solid rgba(255,255,255,0.04)",
                          fontFamily: S.monoFont,
                        }}
                      >
                        {mh.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Task Rows */}
                {visiblePhases.map((phase) => {
                  const phaseTasks = phaseGroups[phase] || [];
                  if (!phaseTasks.length) return null;
                  const colors = PHASE_COLORS[phase];
                  return (
                    <div key={phase}>
                      {/* Phase Header */}
                      <div
                        style={{
                          display: "flex",
                          position: "sticky",
                          top: 37,
                          zIndex: 5,
                          background: colors.bg,
                          borderBottom: "1px solid " + colors.border + "22",
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        <div
                          style={{
                            width: 340,
                            minWidth: 340,
                            padding: "8px 16px",
                            fontSize: 11,
                            fontWeight: 700,
                            color: colors.bar,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            position: "sticky",
                            left: 0,
                            zIndex: 6,
                            background: colors.bg,
                            borderRight: "1px solid rgba(255,255,255,0.06)",
                          }}
                        >
                          <div
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 3,
                              background: colors.bar,
                            }}
                          />
                          {phase}
                          <button
                            onClick={() => {
                              const lastInPhase =
                                phaseTasks[phaseTasks.length - 1];
                              addTask(
                                lastInPhase?.id || tasks[tasks.length - 1]?.id
                              );
                            }}
                            style={{
                              marginLeft: "auto",
                              background: "rgba(255,255,255,0.06)",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: 5,
                              color: colors.bar,
                              fontSize: 11,
                              padding: "2px 8px",
                              cursor: "pointer",
                              fontFamily: S.fontFamily,
                              fontWeight: 600,
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Tasks */}
                      {phaseTasks.map((task) => {
                        const s = schedule[task.id];
                        if (!s) return null;
                        const isHovered = hoveredTask === task.id;
                        const isSelected = selectedTask?.id === task.id;
                        const isDragOver = dragOverId === task.id;
                        const isDragging = dragTaskId === task.id;
                        return (
                          <div
                            key={task.id}
                            onDragOver={(e) => {
                              e.preventDefault();
                              handleDragOver(task.id);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              handleDrop(task.id);
                            }}
                            style={{
                              display: "flex",
                              cursor: "pointer",
                              background: isDragOver
                                ? "rgba(99,102,241,0.08)"
                                : isSelected
                                ? colors.bg
                                : isHovered
                                ? "rgba(255,255,255,0.02)"
                                : "transparent",
                              borderBottom: "1px solid rgba(255,255,255,0.03)",
                              borderTop: isDragOver
                                ? "2px solid #6366f1"
                                : "2px solid transparent",
                              opacity: isDragging ? 0.4 : 1,
                              transition: "background 0.15s, opacity 0.15s",
                            }}
                            onClick={() =>
                              setSelectedTask(isSelected ? null : task)
                            }
                            onMouseEnter={() => setHoveredTask(task.id)}
                            onMouseLeave={() => setHoveredTask(null)}
                          >
                            {/* Task Label */}
                            <div
                              style={{
                                width: 340,
                                minWidth: 340,
                                padding: "8px 10px 8px 10px",
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                position: "sticky",
                                left: 0,
                                zIndex: 2,
                                background: isDragOver
                                  ? "rgba(99,102,241,0.08)"
                                  : isSelected
                                  ? colors.bg
                                  : isHovered
                                  ? "rgba(30,41,59,1)"
                                  : "rgba(15,23,42,1)",
                                borderRight: "1px solid rgba(255,255,255,0.06)",
                              }}
                            >
                              {/* Drag handle */}
                              <div
                                draggable
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  handleDragStart(task.id);
                                }}
                                onDragEnd={handleDragEnd}
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  cursor: "grab",
                                  color: "#334155",
                                  fontSize: 13,
                                  padding: "4px 2px",
                                  userSelect: "none",
                                  flexShrink: 0,
                                }}
                                title="Drag to reorder"
                              >
                                ⬡
                              </div>
                              <div
                                style={{
                                  width: 4,
                                  height: 28,
                                  borderRadius: 2,
                                  background: isSelected
                                    ? colors.bar
                                    : "rgba(255,255,255,0.06)",
                                  flexShrink: 0,
                                }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div
                                  style={{
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                    color: "#e2e8f0",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 5,
                                  }}
                                >
                                  {task.risk && (
                                    <span
                                      style={{ color: "#ef4444", fontSize: 11 }}
                                    >
                                      ●
                                    </span>
                                  )}
                                  {task.category === "Milestone" && (
                                    <span
                                      style={{ color: "#6366f1", fontSize: 11 }}
                                    >
                                      ◆
                                    </span>
                                  )}
                                  {task.name}
                                </div>
                                <div
                                  style={{
                                    fontSize: 11,
                                    color: "#475569",
                                    marginTop: 1,
                                    fontFamily: S.monoFont,
                                  }}
                                >
                                  {task.min}d – {task.avg}d – {task.max}d
                                </div>
                              </div>
                              {/* Quick action buttons */}
                              {isHovered && (
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 3,
                                    flexShrink: 0,
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    onClick={() => addTask(task.id)}
                                    style={iconBtn("#10b981", true)}
                                    title="Add after"
                                  >
                                    +
                                  </button>
                                  <button
                                    onClick={() => duplicateTask(task.id)}
                                    style={iconBtn("#6366f1", true)}
                                    title="Duplicate"
                                  >
                                    ⧉
                                  </button>
                                  <button
                                    onClick={() => deleteTask(task.id)}
                                    style={iconBtn("#ef4444", true)}
                                    title="Delete"
                                  >
                                    ✕
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Gantt Bar */}
                            <div
                              style={{
                                flex: 1,
                                position: "relative",
                                display: "flex",
                                alignItems: "center",
                              }}
                            >
                              <div
                                style={{
                                  position: "absolute",
                                  left: s.startDay * dayWidth,
                                  width: Math.max(
                                    (task.max - task.min) * dayWidth,
                                    2
                                  ),
                                  marginLeft: task.min * dayWidth,
                                  height: 6,
                                  borderRadius: 3,
                                  background: colors.bar + "15",
                                }}
                              />
                              <div
                                style={{
                                  position: "absolute",
                                  left: s.startDay * dayWidth,
                                  width: Math.max(
                                    task.avg * dayWidth,
                                    task.category === "Milestone" ? 10 : 4
                                  ),
                                  height:
                                    task.category === "Milestone" ? 10 : 20,
                                  borderRadius:
                                    task.category === "Milestone" ? 5 : 6,
                                  background:
                                    task.category === "Milestone"
                                      ? colors.bar
                                      : `linear-gradient(90deg, ${colors.bar}, ${colors.bar}aa)`,
                                  boxShadow:
                                    isHovered || isSelected
                                      ? `0 0 16px ${colors.glow}`
                                      : "none",
                                  transform:
                                    task.category === "Milestone"
                                      ? "rotate(45deg)"
                                      : "none",
                                  transition: "box-shadow 0.2s",
                                  opacity: 0.85,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── SELECTED TASK DETAIL (editable) ── */}
            {selectedTask && (
              <div
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.06)",
                  padding: 24,
                  background: "rgba(255,255,255,0.02)",
                  animation: "fadeSlideIn 0.3s ease",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 16,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 3,
                          background: PHASE_COLORS[selectedTask.phase]?.bar,
                          flexShrink: 0,
                        }}
                      />
                      <h3
                        style={{
                          fontSize: 16,
                          fontWeight: 600,
                          margin: 0,
                          color: "#f1f5f9",
                        }}
                      >
                        <InlineEdit
                          value={selectedTask.name}
                          onChange={(v) =>
                            updateTask(selectedTask.id, "name", v)
                          }
                          style={{ fontSize: 16, fontWeight: 600 }}
                        />
                      </h3>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        alignItems: "center",
                      }}
                    >
                      <PhaseSelect
                        value={selectedTask.phase}
                        onChange={(v) =>
                          updateTask(selectedTask.id, "phase", v)
                        }
                      />
                      <span
                        style={{
                          fontSize: 11,
                          padding: "3px 10px",
                          borderRadius: 6,
                          background: "rgba(255,255,255,0.04)",
                          color: "#94a3b8",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        <InlineEdit
                          value={selectedTask.responsible}
                          onChange={(v) =>
                            updateTask(selectedTask.id, "responsible", v)
                          }
                          style={{ fontSize: 11 }}
                        />
                      </span>
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          fontSize: 11,
                          color: "#94a3b8",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedTask.risk}
                          onChange={(e) =>
                            updateTask(
                              selectedTask.id,
                              "risk",
                              e.target.checked
                            )
                          }
                          onClick={(e) => e.stopPropagation()}
                          style={{ accentColor: "#ef4444" }}
                        />
                        Risk
                      </label>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      onClick={() => duplicateTask(selectedTask.id)}
                      style={iconBtn("#6366f1")}
                      title="Duplicate"
                    >
                      ⧉
                    </button>
                    <button
                      onClick={() => {
                        deleteTask(selectedTask.id);
                      }}
                      style={iconBtn("#ef4444")}
                      title="Delete"
                    >
                      ✕
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTask(null);
                      }}
                      style={iconBtn()}
                      title="Close"
                    >
                      ╳
                    </button>
                  </div>
                </div>

                {/* Duration editors */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                    gap: 10,
                    marginBottom: 16,
                  }}
                >
                  {[
                    { label: "Min Days", field: "min", color: "#10b981" },
                    { label: "Avg Days", field: "avg", color: "#6366f1" },
                    { label: "Max Days", field: "max", color: "#ef4444" },
                    { label: "Starts (calc)", field: null, color: "#f1f5f9" },
                  ].map((item, i) => (
                    <div
                      key={i}
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        borderRadius: 10,
                        padding: "12px 14px",
                        border: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          color: "#475569",
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          marginBottom: 6,
                        }}
                      >
                        {item.label}
                      </div>
                      {item.field ? (
                        <InlineEdit
                          value={selectedTask[item.field]}
                          onChange={(v) =>
                            updateTask(selectedTask.id, item.field, v)
                          }
                          type="number"
                          mono
                          min={0}
                          style={{
                            fontSize: 16,
                            fontWeight: 600,
                            color: item.color,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: item.color,
                            fontFamily: S.monoFont,
                          }}
                        >
                          {getDayLabel(
                            schedule[selectedTask.id]?.startDay || 0
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Notes editor */}
                <div style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 6,
                    }}
                  >
                    Notes
                  </div>
                  <InlineTextarea
                    value={selectedTask.notes}
                    onChange={(v) => updateTask(selectedTask.id, "notes", v)}
                    style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.7 }}
                    placeholder="Click to add notes..."
                  />
                </div>

                {/* Risk description editor */}
                {selectedTask.risk && (
                  <div
                    style={{
                      padding: "14px 18px",
                      borderRadius: 12,
                      background: "rgba(239,68,68,0.06)",
                      border: "1px solid rgba(239,68,68,0.15)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10,
                        color: "#ef4444",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        marginBottom: 6,
                      }}
                    >
                      ⚡ Risk Description
                    </div>
                    <InlineTextarea
                      value={selectedTask.risk_desc}
                      onChange={(v) =>
                        updateTask(selectedTask.id, "risk_desc", v)
                      }
                      style={{
                        fontSize: 13,
                        color: "#fca5a5",
                        lineHeight: 1.6,
                      }}
                      placeholder="Describe the risk..."
                    />
                  </div>
                )}

                {/* Dependencies */}
                <div style={{ marginTop: 14 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#475569",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 6,
                    }}
                  >
                    Dependencies
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    {(selectedTask.dependencies || []).map((depId) => {
                      const depTask = tasks.find((t) => t.id === depId);
                      return (
                        <span
                          key={depId}
                          style={{
                            fontSize: 11,
                            padding: "3px 8px",
                            borderRadius: 6,
                            background: "rgba(255,255,255,0.04)",
                            color: "#94a3b8",
                            border: "1px solid rgba(255,255,255,0.08)",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          {depTask ? depTask.name.substring(0, 30) : depId}
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              updateTask(
                                selectedTask.id,
                                "dependencies",
                                selectedTask.dependencies.filter(
                                  (d) => d !== depId
                                )
                              );
                            }}
                            style={{
                              cursor: "pointer",
                              color: "#ef4444",
                              fontWeight: 700,
                              marginLeft: 2,
                            }}
                          >
                            ×
                          </span>
                        </span>
                      );
                    })}
                    <select
                      value=""
                      onChange={(e) => {
                        if (
                          e.target.value &&
                          !selectedTask.dependencies.includes(e.target.value)
                        ) {
                          updateTask(selectedTask.id, "dependencies", [
                            ...selectedTask.dependencies,
                            e.target.value,
                          ]);
                        }
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 6,
                        padding: "3px 8px",
                        color: "#94a3b8",
                        fontSize: 11,
                        fontFamily: S.fontFamily,
                        cursor: "pointer",
                        outline: "none",
                      }}
                    >
                      <option value="">+ Add dep</option>
                      {tasks
                        .filter(
                          (t) =>
                            t.id !== selectedTask.id &&
                            !(selectedTask.dependencies || []).includes(t.id)
                        )
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name.substring(0, 40)}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ════════════════ RISKS TAB ════════════════ */}
        {activeTab === "risks" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 4px",
                marginBottom: 4,
              }}
            >
              <span style={{ fontSize: 13, color: "#64748b" }}>
                {riskTasks.length} risk items across{" "}
                {new Set(riskTasks.map((t) => t.phase)).size} phases
              </span>
            </div>
            {riskTasks.map((task, i) => {
              const colors = PHASE_COLORS[task.phase];
              const isNew = task.id === "inf0";
              return (
                <div
                  key={task.id}
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    border: isNew
                      ? "1px solid rgba(239,68,68,0.25)"
                      : "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 14,
                    padding: "18px 22px",
                    animation: `fadeSlideIn 0.4s ease ${i * 0.05}s both`,
                  }}
                >
                  {isNew && (
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 14,
                        fontSize: 10,
                        padding: "3px 10px",
                        borderRadius: 6,
                        background: "rgba(239,68,68,0.12)",
                        color: "#f87171",
                        border: "1px solid rgba(239,68,68,0.2)",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                      }}
                    >
                      NEW 2025
                    </div>
                  )}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#ef4444",
                        boxShadow: "0 0 8px rgba(239,68,68,0.4)",
                      }}
                    />
                    <span
                      style={{
                        fontSize: 14,
                        color: "#f1f5f9",
                        fontWeight: 600,
                      }}
                    >
                      <InlineEdit
                        value={task.name}
                        onChange={(v) => updateTask(task.id, "name", v)}
                        style={{ fontSize: 14, fontWeight: 600 }}
                      />
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      marginBottom: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <PhaseSelect
                      value={task.phase}
                      onChange={(v) => updateTask(task.id, "phase", v)}
                    />
                    <span
                      style={{
                        fontSize: 11,
                        padding: "2px 10px",
                        borderRadius: 6,
                        background: "rgba(255,255,255,0.04)",
                        color: "#94a3b8",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      <InlineEdit
                        value={task.responsible}
                        onChange={(v) => updateTask(task.id, "responsible", v)}
                        style={{ fontSize: 11 }}
                      />
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        padding: "2px 10px",
                        borderRadius: 6,
                        background: "rgba(255,255,255,0.04)",
                        color: "#94a3b8",
                        fontFamily: S.monoFont,
                      }}
                    >
                      <InlineEdit
                        value={task.min}
                        onChange={(v) => updateTask(task.id, "min", v)}
                        type="number"
                        mono
                        style={{ fontSize: 11, width: 36 }}
                      />
                      d –{" "}
                      <InlineEdit
                        value={task.max}
                        onChange={(v) => updateTask(task.id, "max", v)}
                        type="number"
                        mono
                        style={{ fontSize: 11, width: 36 }}
                      />
                      d
                    </span>
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#fca5a5", lineHeight: 1.7 }}
                  >
                    <InlineTextarea
                      value={task.risk_desc}
                      onChange={(v) => updateTask(task.id, "risk_desc", v)}
                      style={{ fontSize: 13, color: "#fca5a5" }}
                      placeholder="Add risk description..."
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ════════════════ DETAILS TAB (full editable) ════════════════ */}
        {activeTab === "details" && (
          <div>
            {PHASE_ORDER.map((phase) => {
              const pTasks = tasks.filter((t) => t.phase === phase);
              if (!pTasks.length) return null;
              const colors = PHASE_COLORS[phase];
              return (
                <div key={phase} style={{ marginBottom: 24 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 12,
                      paddingBottom: 10,
                      borderBottom: "1px solid " + colors.border + "22",
                    }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: colors.bar,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: colors.bar,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {phase}
                    </span>
                    <span style={{ fontSize: 12, color: "#475569" }}>
                      · {pTasks.length} tasks
                    </span>
                    <button
                      onClick={() => {
                        const last = pTasks[pTasks.length - 1];
                        addTask(last?.id || tasks[tasks.length - 1]?.id);
                      }}
                      style={{
                        marginLeft: "auto",
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 7,
                        color: colors.bar,
                        fontSize: 12,
                        padding: "4px 12px",
                        cursor: "pointer",
                        fontFamily: S.fontFamily,
                        fontWeight: 600,
                      }}
                    >
                      + Add Task
                    </button>
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {pTasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={() => handleDragStart(task.id)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => {
                          e.preventDefault();
                          handleDragOver(task.id);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDrop(task.id);
                        }}
                        style={{
                          background:
                            dragOverId === task.id
                              ? "rgba(99,102,241,0.08)"
                              : "rgba(255,255,255,0.02)",
                          border:
                            dragOverId === task.id
                              ? "1px solid rgba(99,102,241,0.4)"
                              : "1px solid rgba(255,255,255,0.06)",
                          borderRadius: 12,
                          padding: "16px 20px",
                          opacity: dragTaskId === task.id ? 0.4 : 1,
                          transition: "all 0.2s",
                          cursor: "grab",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: 8,
                            flexWrap: "wrap",
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flex: 1,
                              minWidth: 0,
                            }}
                          >
                            <span
                              style={{
                                color: "#334155",
                                fontSize: 16,
                                cursor: "grab",
                                userSelect: "none",
                              }}
                              title="Drag to reorder"
                            >
                              ⬡
                            </span>
                            {task.risk && (
                              <span style={{ color: "#ef4444", fontSize: 10 }}>
                                ●
                              </span>
                            )}
                            <span
                              style={{
                                fontSize: 13.5,
                                color: "#e2e8f0",
                                fontWeight: 500,
                              }}
                            >
                              <InlineEdit
                                value={task.name}
                                onChange={(v) => updateTask(task.id, "name", v)}
                                style={{ fontSize: 13.5, fontWeight: 500 }}
                              />
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 6,
                              alignItems: "center",
                            }}
                          >
                            {[
                              { v: task.min, c: "#10b981", f: "min", l: "min" },
                              { v: task.avg, c: "#6366f1", f: "avg", l: "avg" },
                              { v: task.max, c: "#ef4444", f: "max", l: "max" },
                            ].map((x, i) => (
                              <span
                                key={i}
                                style={{
                                  fontSize: 11,
                                  fontFamily: S.monoFont,
                                  fontWeight: 500,
                                  color: x.c,
                                  padding: "1px 6px",
                                  borderRadius: 5,
                                  background: x.c + "10",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 2,
                                }}
                              >
                                <InlineEdit
                                  value={x.v}
                                  onChange={(v) => updateTask(task.id, x.f, v)}
                                  type="number"
                                  mono
                                  style={{
                                    fontSize: 11,
                                    width: 36,
                                    color: x.c,
                                  }}
                                />
                                d
                              </span>
                            ))}
                            <button
                              onClick={() => duplicateTask(task.id)}
                              style={iconBtn("#6366f1", true)}
                              title="Duplicate"
                            >
                              ⧉
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              style={iconBtn("#ef4444", true)}
                              title="Delete"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "#64748b",
                            marginBottom: 6,
                            fontWeight: 500,
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <PhaseSelect
                            value={task.phase}
                            onChange={(v) => updateTask(task.id, "phase", v)}
                          />
                          <InlineEdit
                            value={task.responsible}
                            onChange={(v) =>
                              updateTask(task.id, "responsible", v)
                            }
                            style={{ fontSize: 12, color: "#64748b" }}
                          />
                        </div>
                        <div
                          style={{
                            fontSize: 12.5,
                            color: "#94a3b8",
                            lineHeight: 1.65,
                          }}
                        >
                          <InlineTextarea
                            value={task.notes}
                            onChange={(v) => updateTask(task.id, "notes", v)}
                            style={{ fontSize: 12.5, color: "#94a3b8" }}
                            placeholder="Add notes..."
                          />
                        </div>
                        {task.risk && task.risk_desc && (
                          <div
                            style={{
                              marginTop: 10,
                              padding: "10px 14px",
                              borderRadius: 8,
                              background: "rgba(239,68,68,0.06)",
                              border: "1px solid rgba(239,68,68,0.12)",
                              fontSize: 12,
                              lineHeight: 1.5,
                            }}
                          >
                            <span style={{ fontWeight: 600, color: "#ef4444" }}>
                              Risk:{" "}
                            </span>
                            <InlineTextarea
                              value={task.risk_desc}
                              onChange={(v) =>
                                updateTask(task.id, "risk_desc", v)
                              }
                              style={{ fontSize: 12, color: "#fca5a5" }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── PHASE LEGEND ── */}
        <div
          style={{
            marginTop: 24,
            padding: "16px 20px",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 14,
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          {PHASE_ORDER.map((p) => (
            <div
              key={p}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 3,
                  background: PHASE_COLORS[p]?.bar,
                }}
              />
              <span style={{ fontSize: 11, color: "#64748b", fontWeight: 500 }}>
                {p}
              </span>
            </div>
          ))}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginLeft: "auto",
            }}
          >
            <span style={{ color: "#ef4444", fontSize: 10 }}>●</span>
            <span style={{ fontSize: 11, color: "#64748b" }}>Risk</span>
            <span style={{ color: "#6366f1", fontSize: 10, marginLeft: 8 }}>
              ◆
            </span>
            <span style={{ fontSize: 11, color: "#64748b" }}>Milestone</span>
          </div>
        </div>

        {/* FOOTER */}
        <div
          style={{
            marginTop: 16,
            padding: "12px 4px",
            fontSize: 11,
            color: "#334155",
            lineHeight: 1.6,
            textAlign: "center",
          }}
        >
          Data sourced: Town of Amherst Chapter 204 Subdivision Regulations
          (eff. April 3, 2009) · Erie County, NY · NYSDEC 2025 Wetlands
          Regulations · V3 Editable · Click any value to edit · Drag ⬡ to
          reorder · Not legal advice
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.14); }
        select option { background: #1e293b; color: #e2e8f0; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.7); }
      `}</style>
    </div>
  );
}
