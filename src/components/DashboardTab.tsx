import { useState } from 'react';
import { TrendingUp, ShieldCheck, Zap, AlertTriangle, ArrowRight, Save, Play, DollarSign, Clock, ListCollapse, Award, RefreshCw } from 'lucide-react';

interface DashboardTabProps {
  oneTimeCost: number;
  annualOpex: number;
  manualAuditsPerYear: number;
  setManualAuditsPerYear: (v: number) => void;
  workersPerAudit: number;
  setWorkersPerAudit: (v: number) => void;
  hourlyWage: number;
  setHourlyWage: (v: number) => void;
  hoursPerAudit: number;
  setHoursPerAudit: (v: number) => void;
  liftRentalCost: number;
  setLiftRentalCost: (v: number) => void;
  onSyncSheets: () => void;
  isSyncingSheets: boolean;
  spreadsheetUrl?: string | null;
  spreadsheetName: string;
  setSpreadsheetName: (v: string) => void;
  userConnected: boolean;
  onLogin: () => void;
}

export function DashboardTab({
  oneTimeCost,
  annualOpex,
  manualAuditsPerYear,
  setManualAuditsPerYear,
  workersPerAudit,
  setWorkersPerAudit,
  hourlyWage,
  setHourlyWage,
  hoursPerAudit,
  setHoursPerAudit,
  liftRentalCost,
  setLiftRentalCost,
  onSyncSheets,
  isSyncingSheets,
  spreadsheetUrl,
  spreadsheetName,
  setSpreadsheetName,
  userConnected,
  onLogin
}: DashboardTabProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Math equations
  const manualAuditSingleCost = (workersPerAudit * hourlyWage * hoursPerAudit) + liftRentalCost;
  const manualAnnualCost = manualAuditSingleCost * manualAuditsPerYear;
  const annualSavings = manualAnnualCost - annualOpex;
  const paybackMonths = annualSavings > 0 ? parseFloat(((oneTimeCost / annualSavings) * 12).toFixed(1)) : 99;

  const faqs = [
    {
      q: "How does the drone navigate without GPS indoors?",
      a: "It utilizes Solid-State DToF LiDAR coupled with an RGB-D depth camera running local visual SLAM (Simultaneous Localization and Mapping) on an onboard NVIDIA Jetson. It avoids obstacles, shelves, and wires completely autonomously."
    },
    {
      q: "Does it work with standard barcode and passive RFID tags?",
      a: "Yes! High-density directional laser decoders handle standard 1D/2D printed label codes. Simultaneously, a multi-port UHF RFID reader picks up signals from any passive tags up to 4 meters away, even behind container cardboard."
    },
    {
      q: "What WMS systems does this audit model support?",
      a: "Our planning models assume integration API endpoints syncing directly with WMS systems like SAP, Oracle, BlueYonder, or custom SQL-based inventory tables to compare actual scans with the database register."
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-tab-container">
      
      {/* Intro Overview */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl sm:p-8" id="intro-hero-banner">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
            <Award className="h-3 w-3" /> Autonomous Drone Recon Business Case
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3.5xl">
            Drone-Based Inventory Auditing System
          </h2>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            Eliminate unsafe climbing scales, high human error rates, and operational pauses. The drone runs autonomous routing loops at non-working hours, verifies physical rack contents against your Warehouse Management System (WMS), and reports errors instantly.
          </p>
        </div>
      </div>

      {/* Main Stat KPI Panels */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" id="kpi-panel-group">
        
        {/* Hardware & Initial ROI Outlay */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm" id="kpi-one-time-cost">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Drone Setup Capex</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2.5xl font-extrabold text-slate-900">${oneTimeCost.toLocaleString()}</span>
            <span className="text-[10px] font-medium text-slate-500">one-time</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-indigo-600 font-semibold">
            <span>Includes Frame & LiDAR specs</span>
          </div>
        </div>

        {/* Dynamic Operating Cost */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm" id="kpi-annual-opex">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Recurring Annual Opex</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2.5xl font-extrabold text-slate-900">${annualOpex.toLocaleString()}</span>
            <span className="text-[10px] font-medium text-slate-500">/year</span>
          </div>
          <div className="mt-3 text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <span>WMS Sync + Maintenance SLAs included</span>
          </div>
        </div>

        {/* Current Manual Auditing Cost */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm" id="kpi-manual-cost">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Manual Cost</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2.5xl font-extrabold text-slate-900">${manualAnnualCost.toLocaleString()}</span>
            <span className="text-[10px] font-medium text-slate-500">/year</span>
          </div>
          <div className="mt-3 text-xs text-amber-600 font-semibold">
            Based on current wage assumptions
          </div>
        </div>

        {/* Projected Net Savings & Payback Timeline */}
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/20 p-5 shadow-sm relative overflow-hidden" id="kpi-roi">
          <div className="absolute top-0 right-0 h-24 w-24 translate-x-1/3 -translate-y-1/3 rounded-full bg-emerald-500/5"></div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Projected Savings & Payback</p>
          <div className="mt-2 text-baseline">
            <span className="text-2.5xl font-extrabold text-emerald-900">${annualSavings > 0 ? annualSavings.toLocaleString() : '0'}/yr</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <TrendingUp className="h-4 w-4" />
            <span>Payback in {paybackMonths <= 0 || paybackMonths > 60 ? 'Immediate' : `${paybackMonths} months`}</span>
          </div>
        </div>
      </div>

      {/* Center Layout split: Calculator Assumptions vs Cost Visualization */}
      <div className="grid gap-6 lg:grid-cols-12" id="dashboard-details-split">
        
        {/* Left Side: Manual Sourcing Assumptions Editor */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 lg:col-span-7 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Manual Accounting Assumptions</h3>
              <p className="text-xs text-slate-500">Estimate current labor hours spent looking for misplaced items & inventory count checks.</p>
            </div>
            <Clock className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Audit Iterations per Year</label>
                <div className="mt-1.5 flex rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <input
                    type="number"
                    min="1"
                    max="52"
                    value={manualAuditsPerYear}
                    onChange={(e) => setManualAuditsPerYear(Number(e.target.value))}
                    className="w-full border-0 px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                    id="input-audits-per-year"
                  />
                  <span className="bg-slate-50 px-3 py-1.5 text-slate-400 text-xs font-bold border-l border-slate-200">cycles</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Workers per Cycle</label>
                <div className="mt-1.5 flex rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={workersPerAudit}
                    onChange={(e) => setWorkersPerAudit(Number(e.target.value))}
                    className="w-full border-0 px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                    id="input-workers"
                  />
                  <span className="bg-slate-50 px-3 py-1.5 text-slate-400 text-xs font-bold border-l border-slate-200">men</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Avg Hourly Labor Rate</label>
                <div className="mt-1.5 flex rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <span className="bg-slate-50 px-2.5 py-1.5 text-slate-400 text-xs font-bold border-r border-slate-200">$</span>
                  <input
                    type="number"
                    min="10"
                    max="150"
                    value={hourlyWage}
                    onChange={(e) => setHourlyWage(Number(e.target.value))}
                    className="w-full border-0 px-2 py-1.5 text-xs text-slate-800 focus:outline-none"
                    id="input-wage"
                  />
                  <span className="bg-slate-50 px-2.5 py-1.5 text-slate-400 text-xs font-bold border-l border-slate-200">/hr</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Manual Hours per Cycle</label>
                <div className="mt-1.5 flex rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <input
                    type="number"
                    min="5"
                    max="2000"
                    value={hoursPerAudit}
                    onChange={(e) => setHoursPerAudit(Number(e.target.value))}
                    className="w-full border-0 px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                    id="input-hours"
                  />
                  <span className="bg-slate-50 px-3 py-1.5 text-slate-400 text-xs font-bold border-l border-slate-200">hours</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Cherry Picker / Scissor Lift Rental Cost</label>
              <div className="mt-1.5 flex rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <span className="bg-slate-50 px-2.5 py-1.5 text-slate-400 text-xs font-bold border-r border-slate-200">$</span>
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={liftRentalCost}
                  onChange={(e) => setLiftRentalCost(Number(e.target.value))}
                  className="w-full border-0 px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  id="input-rentals"
                />
                <span className="bg-slate-50 px-3 py-1.5 text-slate-400 text-xs font-bold border-l border-slate-200">per cycle</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">Rental cost of safety platforms, lifters, and harness rigging checks per cycle.</p>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-indigo-50/40 border border-indigo-100 p-4">
            <div className="flex items-start gap-3">
              <Zap className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-indigo-900">Calculated Manual Spend Metrics</p>
                <p className="mt-1 text-xs text-indigo-700/90 leading-relaxed">
                  Every cycle requires <span className="font-extrabold">{workersPerAudit * hoursPerAudit} total man-hours</span> of safety harness inspection. This costs <span className="font-extrabold">${manualAuditSingleCost.toLocaleString()} per survey</span>. Annualized over {manualAuditsPerYear} runs, this consumes <span className="font-semibold">${manualAnnualCost.toLocaleString()}</span>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Visualizing Budget Comparisons */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 lg:col-span-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Financial Audit Savings Breakdown</h3>
            <p className="text-xs text-slate-500">Comparing manual labor outlays vs. continuous autonomous drone operations.</p>
          </div>

          {/* Styled SVGs representing modern bar chart bar plots (no heavy dependency) */}
          <div className="my-6 space-y-6" id="dashboard-custom-chart">
            
            {/* Manual Spend Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-400"></span> Current Manual Work
                </span>
                <span className="font-extrabold text-slate-900">${manualAnnualCost.toLocaleString()} /yr</span>
              </div>
              <div className="h-4.5 w-full rounded-md bg-slate-100 overflow-hidden">
                <div 
                  className="h-full bg-slate-400 rounded-md transition-all duration-500"
                  style={{ width: '100%' }}
                ></div>
              </div>
            </div>

            {/* Drone Spend Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-indigo-600 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500"></span> Drone Operating Subscription
                </span>
                <span className="font-extrabold text-indigo-900">${annualOpex.toLocaleString()} /yr</span>
              </div>
              <div className="h-4.5 w-full rounded-md bg-slate-100 overflow-hidden">
                <div 
                  className="h-full bg-slate-900 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
                  style={{ width: `${manualAnnualCost > 0 ? Math.min(100, Math.max(8, (annualOpex / manualAnnualCost) * 100)) : 15}%` }}
                ></div>
              </div>
            </div>

            {/* Savings Indicator Banner */}
            {annualSavings > 0 ? (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-3 text-center">
                <span className="text-xs font-bold text-emerald-800 block">
                  Projected Net Profit Cut: <span className="font-extrabold text-emerald-600">${annualSavings.toLocaleString()} Year 1+</span>
                </span>
                <span className="text-[10px] text-emerald-600/90 tracking-wide mt-0.5 block">
                  Cut accounting overhead by {Math.round((annualSavings / manualAnnualCost) * 100)}% annually
                </span>
              </div>
            ) : (
              <div className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-3.5 py-3 text-center">
                <span className="text-xs font-bold text-amber-900 block flex items-center justify-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600" /> Increase manual audit wage/frequency inputs to calculate positive ROI.
                </span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 flex gap-2 items-center text-xs text-slate-400 font-medium">
            <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full bg-emerald-500"></span>
            <span>Real-time payback analysis dynamically calculated</span>
          </div>
        </div>
      </div>

      {/* Google Sheets Sync Controller */}
      <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-5 sm:p-6 shadow-sm" id="google-sheets-section">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-indigo-700 font-extrabold text-xs uppercase tracking-wider">Workspace Sync Assistant</span>
              <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-2xs font-bold text-green-700 ring-1 ring-inset ring-green-600/20">LIVE API</span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 select-none">Synchronize Business Estimator to Google Sheets</h3>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Authenticate via OAuth to create a newly formatted multipage worksheet in your personal Google Drive containing Drone Specs, Complete Capex budget, projected ongoing operational fees, and actual warehouse stock discrepancy logs.
            </p>
          </div>

          <div>
            {userConnected ? (
              <div className="space-y-3" id="sheets-sync-control">
                <div className="flex flex-col gap-1">
                  <label className="text-3xs font-extrabold uppercase tracking-wide text-slate-500">File Custom Title</label>
                  <input
                    type="text"
                    value={spreadsheetName}
                    onChange={(e) => setSpreadsheetName(e.target.value)}
                    placeholder="Drone Inventory Auditing System Planner"
                    className="rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs text-slate-800 w-full md:w-64 font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder:text-slate-350"
                  />
                </div>
                <button
                  onClick={onSyncSheets}
                  id="btn-sync-sheets"
                  disabled={isSyncingSheets}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-650 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow transition-all duration-200 disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSyncingSheets ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Creating Spreadsheets...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Generate Google Sheet</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                id="btn-login-sheets-hero"
                className="flex items-center justify-center gap-2 w-full md:w-auto px-5 py-2.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-350 rounded-lg shadow-sm transition-all duration-200"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <span>Authorize Google Workspace</span>
              </button>
            )}
          </div>
        </div>

        {/* Sync Success Feedback Area */}
        {spreadsheetUrl && (
          <div className="mt-4 p-4 rounded-lg bg-emerald-50 border border-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in" id="sheets-success-link">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                ✓
              </span>
              <div>
                <p className="text-xs font-bold text-emerald-900">Spreadsheet successfully generated!</p>
                <p className="text-[11px] text-emerald-700/80">Available now in your connected Google Drive folder.</p>
              </div>
            </div>
            <a
              href={spreadsheetUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-md transition-colors"
            >
              Open in Google Sheets <ArrowRight className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>

      {/* Strategic Advantages / Disadvantages Section */}
      <div className="grid gap-6 md:grid-cols-2" id="pros-cons-evaluation">
        {/* Advantages */}
        <div className="rounded-xl border border-emerald-150/40 bg-emerald-50/5 p-6 shadow-sm">
          <h3 className="text-xs font-bold tracking-wider uppercase text-emerald-800 flex items-center gap-1.5 border-b border-emerald-100 pb-3">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Key Strategy Advantages
          </h3>
          <ul className="mt-4 space-y-3.5 text-xs text-slate-700">
            <li className="flex gap-2.5">
              <span className="text-emerald-500 font-bold">10x-20x Speed</span>
              <span>Fully surveys hard-to-reach warehouse tiers up to 20 times faster than manual cherry pickers.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-emerald-500 font-bold">Labor Safety</span>
              <span>Eliminates hazardous ladder climbing, scaffold assembly, or high rack falls.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-emerald-500 font-bold">Zero Interrupts</span>
              <span>Flies safely during quiet night shifts or holidays without disrupting active floor forklift routines.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-emerald-500 font-bold">Discrepancy Flags</span>
              <span>Instantly pinpoints missing barcodes, excessive stocking, or misplaced bins with GPS-free mapping.</span>
            </li>
          </ul>
        </div>

        {/* Challenges & Mitigations */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 flex items-center gap-1.5 border-b border-slate-100 pb-3">
            <AlertTriangle className="h-4 w-4 text-slate-400" /> Anticipated Challenges & Mitigations
          </h3>
          <ul className="mt-4 space-y-3.5 text-xs text-slate-700">
            <li className="flex flex-col gap-1">
              <span className="font-bold text-slate-900">Flight Endurance Limits</span>
              <span className="text-slate-500">Autonomous indoor drones run roughly 20-30 mins per flight. <span className="text-indigo-600 font-medium">Mitigation: Included 3-battery automated magnetic docking plates.</span></span>
            </li>
            <li className="flex flex-col gap-1">
              <span className="font-bold text-slate-900">Poor Label Reading Angle</span>
              <span className="text-slate-500">Occluded barcodes hinder imaging. <span className="text-indigo-600 font-medium">Mitigation: Twin RFID antenna captures regional signals under any light.</span></span>
            </li>
            <li className="flex flex-col gap-1">
              <span className="font-bold text-slate-900">Custom Mapping Complexity</span>
              <span className="text-slate-500">Diverse layout obstacles. <span className="text-indigo-600 font-medium">Mitigation: Front-loaded 3D Digital Twin environment waypoint training software.</span></span>
            </li>
          </ul>
        </div>
      </div>

      {/* Systems SLAM / FAQ Drawer widget */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 select-none">
          <ListCollapse className="h-4.5 w-4.5 text-slate-400" /> System Integration Architecture Q&A
        </h3>
        <p className="text-xs text-slate-500 mt-1">Review core technical concepts explaining how the custom SLAM and scanners cooperate.</p>
        
        <div className="mt-4 space-y-2.5">
          {faqs.map((faq, index) => {
            const IsOpen = activeFaq === index;
            return (
              <div 
                key={index} 
                className="border border-slate-100 rounded-lg overflow-hidden cursor-pointer"
                onClick={() => setActiveFaq(IsOpen ? null : index)}
              >
                <div className={`p-3 text-xs font-bold flex justify-between items-center transition-colors ${IsOpen ? 'bg-slate-50 text-indigo-700' : 'text-slate-800 hover:bg-slate-50/70'}`}>
                  <span>{faq.q}</span>
                  <span className="text-slate-400 text-[10px]">{IsOpen ? '▲ Close' : '▼ Open'}</span>
                </div>
                {IsOpen && (
                  <div className="p-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
