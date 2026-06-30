import { useState } from 'react';
import { INITIAL_BOM_ITEMS } from '../data';
import { type BOMItem } from '../types';
import { ClipboardList, Download, Search, Settings, HelpCircle, ShieldCheck, Cpu, Layers } from 'lucide-react';

export function BOMTab() {
  const [items] = useState<BOMItem[]>(INITIAL_BOM_ITEMS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Hardware' | 'Software'>('All');
  const [selectedSubsystem, setSelectedSubsystem] = useState<string>('All');

  // Subsystems computed dynamically
  const subsystems = ['All', ...Array.from(new Set(items.map(i => i.subsystem)))];

  // Filtering logic
  const filteredItems = items.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.mpn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.specification.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.subsystem.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSubsystem = selectedSubsystem === 'All' || item.subsystem === selectedSubsystem;

    return matchesSearch && matchesCategory && matchesSubsystem;
  });

  // Financial Metrics calculations
  const totalHardwareCapex = items
    .filter(i => i.category === 'Hardware')
    .reduce((acc, i) => acc + i.quantity * i.unitCost, 0);

  const monthlySoftwareOpex = items
    .filter(i => i.category === 'Software' && i.specification.toLowerCase().includes('monthly'))
    .reduce((acc, i) => acc + i.unitCost, 0);

  const annualSoftwareOpex = items
    .filter(i => i.category === 'Software' && i.specification.toLowerCase().includes('annual'))
    .reduce((acc, i) => acc + i.unitCost, 0);

  const totalAnnualizedOpex = (monthlySoftwareOpex * 12) + annualSoftwareOpex;

  // CSV Export utility
  const handleExportCSV = () => {
    const headers = ['MPN', 'Name', 'Category', 'Subsystem', 'Technical Specification', 'Quantity', 'Unit Cost ($)', 'Subtotal ($)', 'Sourcing Vendor', 'Certifications / Status'];
    const rows = filteredItems.map(item => [
      item.mpn,
      item.name,
      item.category,
      item.subsystem,
      item.specification,
      item.quantity,
      item.unitCost,
      (item.quantity * item.unitCost).toFixed(2),
      item.source,
      item.certification
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SkyAudit_BOM_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="bom-tab-container">
      
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5 flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-905 text-slate-900 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-indigo-650 text-indigo-600" /> Integrated Bill of Materials (BOM)
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Highly detailed catalog of UAV structural components, electrical sensors, fasteners, and accompanying enterprise software licensing suites.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition-colors shadow-sm ml-auto cursor-pointer"
          id="btn-export-bom-csv"
        >
          <Download className="h-4 w-4" /> Export BOM CSV
        </button>
      </div>

      {/* Financial Metrics Highlight Hud */}
      <div className="grid gap-4 sm:grid-cols-3" id="bom-metrics-hud">
        {/* Metric 1 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">UAV Hardware Build CAPEX</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl font-black text-slate-900">${totalHardwareCapex.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="text-3xs text-slate-400 font-bold">One-Time Setup</span>
          </div>
          <p className="text-3xs text-slate-500 mt-2 font-medium">Sum total of structural plates, propulsion nodes, sensors, charger docks, and mounting fasteners.</p>
        </div>

        {/* Metric 2 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Annual Software Licenses OPEX</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl font-black text-indigo-900">${totalAnnualizedOpex.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="text-3xs text-indigo-400 font-bold">Annualized Rate</span>
          </div>
          <p className="text-3xs text-slate-500 mt-2 font-medium">Includes API sync licenses ($120/mo), cloud hosting dashboard ($45/mo), and SLAM multi-mapping ($850/yr).</p>
        </div>

        {/* Metric 3 */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total BOM Assembly Items</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl font-black text-emerald-900">{items.length} Modules</span>
            <span className="text-3xs text-emerald-500 font-bold">Active Catalog</span>
          </div>
          <p className="text-3xs text-slate-500 mt-2 font-medium">15 physical hardware components & 5 critical software edge libraries, firmware systems, or WMS APIs.</p>
        </div>
      </div>

      {/* Sourcing Filters HUD */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm" id="bom-filters-hud">
        
        {/* Search input */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by MPN, name, vendor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-350"
            id="bom-search-input"
          />
        </div>

        {/* Categories Tab selectors */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            {(['All', 'Hardware', 'Software'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">Subsystem:</span>
            <select
              value={selectedSubsystem}
              onChange={(e) => setSelectedSubsystem(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-2xs font-semibold text-slate-750 focus:outline-none"
              id="bom-subsystem-select"
            >
              {subsystems.map(sub => (
                <option key={sub} value={sub}>{sub === 'All' ? 'All Subsystems' : sub}</option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* Structured Detailed BOM Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm" id="bom-table-wrapper">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs font-semibold">
          <thead className="bg-slate-50 font-extrabold text-slate-500 text-[10px] uppercase tracking-wider">
            <tr>
              <th className="px-5 py-3.5">MPN</th>
              <th className="px-5 py-3.5">Component / Assembly Name</th>
              <th className="px-5 py-3.5">Subsystem</th>
              <th className="px-5 py-3.5">Technical Specification</th>
              <th className="px-5 py-3.5 text-center">Qty</th>
              <th className="px-5 py-3.5 text-right">Unit Price</th>
              <th className="px-5 py-3.5 text-right">Subtotal</th>
              <th className="px-5 py-3.5">Sourcing / License Vendor</th>
              <th className="px-5 py-3.5">Certifications / Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filteredItems.map(item => {
              const subtotal = item.quantity * item.unitCost;
              return (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors" id={`bom-row-${item.id}`}>
                  
                  {/* MPN Code */}
                  <td className="px-5 py-4 font-mono text-[10px] text-indigo-650 bg-slate-50/40 select-all font-bold">
                    <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                      {item.mpn}
                    </span>
                  </td>

                  {/* Component Name */}
                  <td className="px-5 py-4 font-extrabold text-slate-900 max-w-[200px]">
                    <div className="flex flex-col">
                      <span>{item.name}</span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider mt-0.5 ${
                        item.category === 'Hardware' ? 'text-indigo-500' : 'text-emerald-600'
                      }`}>
                        {item.category}
                      </span>
                    </div>
                  </td>

                  {/* Subsystem */}
                  <td className="px-5 py-4 text-slate-505 text-slate-500 max-w-[120px]">
                    {item.subsystem}
                  </td>

                  {/* Technical Specification */}
                  <td className="px-5 py-4 text-slate-500 max-w-[250px] font-normal leading-relaxed text-slate-600">
                    {item.specification}
                  </td>

                  {/* Quantity */}
                  <td className="px-5 py-4 text-center font-mono font-bold text-slate-800">
                    {item.quantity}
                  </td>

                  {/* Unit Cost */}
                  <td className="px-5 py-4 text-right font-mono text-slate-900 font-bold">
                    {item.unitCost > 0 ? `$${item.unitCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : <span className="text-slate-400 font-normal italic">Free</span>}
                  </td>

                  {/* Subtotal */}
                  <td className="px-5 py-4 text-right font-mono text-slate-950 font-black">
                    {subtotal > 0 ? `$${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : <span className="text-slate-400 font-normal italic">Free</span>}
                  </td>

                  {/* Sourcing Vendor */}
                  <td className="px-5 py-4 text-slate-600 max-w-[150px]">
                    {item.source}
                  </td>

                  {/* Certification status */}
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold font-mono ${
                      item.certification.toLowerCase().includes('compliant') || item.certification.toLowerCase().includes('certified') || item.certification.toLowerCase().includes('license') || item.certification.toLowerCase().includes('safe')
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10'
                        : 'bg-slate-100 text-slate-650 text-slate-600'
                    }`}>
                      {item.certification}
                    </span>
                  </td>

                </tr>
              );
            })}

            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={9} className="px-5 py-12 text-center text-slate-400 italic font-medium">
                  No Bill of Materials items match the specified search parameters or category groupings.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Compliance Warning Section */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-5 grid gap-4 sm:grid-cols-2" id="bom-compliance-warnings">
        <div className="flex gap-3">
          <ShieldCheck className="h-5 w-5 text-indigo-650 text-indigo-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-900 leading-tight block">Production BOM Certification Audit</span>
            <p className="text-xs text-slate-500 leading-normal font-medium">
              Every mechanical component on the SkyAudit UAV, from carbon composite frame sheets to the brushless motor shafts, complies fully with RoHS lead-free environmental manufacturing standards.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <HelpCircle className="h-5 w-5 text-indigo-650 text-indigo-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-900 leading-tight block">Software License & Middleware Disclosures</span>
            <p className="text-xs text-slate-500 leading-normal font-medium">
              The SkyAudit edge firmware combines open-source frameworks (NVIDIA JetPack, ROS2 Humble) with proprietary commercial WMS API keys and cloud analytic hosts, achieving maximum security under SOC2 Type II.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
