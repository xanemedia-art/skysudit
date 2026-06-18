import { useState, type FormEvent } from 'react';
import { type HardwareCostItem, type OperationalCostItem } from '../types';
import { DollarSign, Plus, Edit2, Trash2, Check, X, ShieldCheck, Scale, Calculator } from 'lucide-react';

interface CostsTabProps {
  hardware: HardwareCostItem[];
  operations: OperationalCostItem[];
  onAddHardware: (item: Omit<HardwareCostItem, 'id'>) => void;
  onUpdateHardware: (id: string, updated: Partial<HardwareCostItem>) => void;
  onDeleteHardware: (id: string) => void;
  onAddOperation: (item: Omit<OperationalCostItem, 'id'>) => void;
  onUpdateOperation: (id: string, updated: Partial<OperationalCostItem>) => void;
  onDeleteOperation: (id: string) => void;
}

export function CostsTab({
  hardware,
  operations,
  onAddHardware,
  onUpdateHardware,
  onDeleteHardware,
  onAddOperation,
  onUpdateOperation,
  onDeleteOperation
}: CostsTabProps) {
  // Editing states
  const [editingHwId, setEditingHwId] = useState<string | null>(null);
  const [editingOpsId, setEditingOpsId] = useState<string | null>(null);

  // Form Addition triggers
  const [isAddingHw, setIsAddingHw] = useState(false);
  const [isAddingOps, setIsAddingOps] = useState(false);

  // Addition Form states - Hardware
  const [hwComponent, setHwComponent] = useState('');
  const [hwSpecs, setHwSpecs] = useState('');
  const [hwQuantity, setHwQuantity] = useState(1);
  const [hwUnitCost, setHwUnitCost] = useState(100);
  const [hwNotes, setHwNotes] = useState('');

  // Addition Form states - Operations
  const [opsCategory, setOpsCategory] = useState('');
  const [opsDescription, setOpsDescription] = useState('');
  const [opsFrequency, setOpsFrequency] = useState<'One-Time' | 'Monthly' | 'Annual'>('Monthly');
  const [opsAmount, setOpsAmount] = useState(50);
  const [opsNotes, setOpsNotes] = useState('');

  // Inline edit states - Hardware
  const [editHwCom, setEditHwCom] = useState('');
  const [editHwSpec, setEditHwSpec] = useState('');
  const [editHwQty, setEditHwQty] = useState(1);
  const [editHwUnit, setEditHwUnit] = useState(0);
  const [editHwNotes, setEditHwNotes] = useState('');

  // Inline edit states - Operations
  const [editOpsCat, setEditOpsCat] = useState('');
  const [editOpsDesc, setEditOpsDesc] = useState('');
  const [editOpsFreq, setEditOpsFreq] = useState<'One-Time' | 'Monthly' | 'Annual'>('Monthly');
  const [editOpsAmount, setEditOpsAmount] = useState(0);
  const [editOpsNotes, setEditOpsNotes] = useState('');

  // Calculations
  const totalHardware = hardware.reduce((acc, h) => acc + h.quantity * h.unitCost, 0);
  
  const totalAnnualOps = operations.reduce((acc, o) => {
    if (o.frequency === 'One-Time') return acc; // Setup fees in capex, not opex
    const multiplier = o.frequency === 'Monthly' ? 12 : 1;
    return acc + o.amount * multiplier;
  }, 0);

  const handleStartHwEdit = (item: HardwareCostItem) => {
    setEditingHwId(item.id);
    setEditHwCom(item.component);
    setEditHwSpec(item.specifications);
    setEditHwQty(item.quantity);
    setEditHwUnit(item.unitCost);
    setEditHwNotes(item.notes);
  };

  const handleSaveHwEdit = (id: string) => {
    onUpdateHardware(id, {
      component: editHwCom,
      specifications: editHwSpec,
      quantity: Number(editHwQty),
      unitCost: Number(editHwUnit),
      notes: editHwNotes
    });
    setEditingHwId(null);
  };

  const handleStartOpsEdit = (item: OperationalCostItem) => {
    setEditingOpsId(item.id);
    setEditOpsCat(item.category);
    setEditOpsDesc(item.description);
    setEditOpsFreq(item.frequency);
    setEditOpsAmount(item.amount);
    setEditOpsNotes(item.notes);
  };

  const handleSaveOpsEdit = (id: string) => {
    onUpdateOperation(id, {
      category: editOpsCat,
      description: editOpsDesc,
      frequency: editOpsFreq,
      amount: Number(editOpsAmount),
      notes: editOpsNotes
    });
    setEditingOpsId(null);
  };

  const handleAddHwSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!hwComponent || hwUnitCost <= 0) return;
    onAddHardware({
      component: hwComponent,
      specifications: hwSpecs,
      quantity: Number(hwQuantity),
      unitCost: Number(hwUnitCost),
      notes: hwNotes
    });
    setHwComponent('');
    setHwSpecs('');
    setHwQuantity(1);
    setHwUnitCost(100);
    setHwNotes('');
    setIsAddingHw(false);
  };

  const handleAddOpsSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!opsCategory || opsAmount <= 0) return;
    onAddOperation({
      category: opsCategory,
      description: opsDescription,
      frequency: opsFrequency,
      amount: Number(opsAmount),
      notes: opsNotes
    });
    setOpsCategory('');
    setOpsDescription('');
    setOpsAmount(50);
    setOpsNotes('');
    setIsAddingOps(false);
  };

  return (
    <div className="space-y-10 animate-fade-in" id="costs-tab-main">
      
      {/* Top Banner Summarizer */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm" id="costs-financial-summary">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <DollarSign className="h-4.5 w-4.5 text-slate-500" /> Commercial Budget Estimate Overview
          </h2>
          <p className="text-xs text-slate-500">Add or edit individual line-item hardware parts and operational services to reflect custom target quotes.</p>
        </div>

        <div className="flex gap-4">
          <div className="border-l-2 border-slate-900 pl-3">
            <p className="text-3xs font-extrabold uppercase tracking-widest text-slate-400">Total Setup Capex</p>
            <p className="text-lg font-extrabold text-slate-900">${totalHardware.toLocaleString()}</p>
          </div>
          <div className="border-l-2 border-indigo-600 pl-3">
            <p className="text-3xs font-extrabold uppercase tracking-widest text-indigo-400">Annual Operational Opex</p>
            <p className="text-lg font-extrabold text-indigo-900">${totalAnnualOps.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* 1. Hardware Parts Segment */}
      <div className="space-y-4" id="section-capex-hardware">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">1. Drone CAPEX - Components Sourcing Cost</h3>
            <p className="text-xs text-slate-500">Initial flight platform, processing payload, cameras, and dock components.</p>
          </div>
          <button
            onClick={() => setIsAddingHw(!isAddingHw)}
            id="btn-toggle-add-hw"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            {isAddingHw ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {isAddingHw ? 'Cancel' : 'Add Component'}
          </button>
        </div>

        {/* Capex Registration Form */}
        {isAddingHw && (
          <form onSubmit={handleAddHwSubmit} className="rounded-xl border border-indigo-100 bg-indigo-50/15 p-5 space-y-4 animate-fade-in" id="form-add-hw">
            <div className="flex justify-between items-center border-b border-indigo-100 pb-1.5">
              <span className="text-xs font-bold text-indigo-950 uppercase tracking-wider">Register Drone Hardware Component</span>
              <span className="text-3xs text-indigo-600 font-bold">Initial Capex Item</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase">Component Name</label>
                <input
                  type="text"
                  placeholder="e.g. Telemetry Radio Link"
                  required
                  value={hwComponent}
                  onChange={(e) => setHwComponent(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  id="add-hw-component"
                />
              </div>

              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase">System Sourcing Specs</label>
                <input
                  type="text"
                  placeholder="e.g. 915MHz telemetry receiver"
                  value={hwSpecs}
                  onChange={(e) => setHwSpecs(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  id="add-hw-specs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase">Qty</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={hwQuantity}
                    onChange={(e) => setHwQuantity(Number(e.target.value))}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                    id="add-hw-quantity"
                  />
                </div>
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase">Unit Cost ($)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={hwUnitCost}
                    onChange={(e) => setHwUnitCost(Number(e.target.value))}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                    id="add-hw-unitcost"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase">Sourcing Notes / Logistics</label>
                <input
                  type="text"
                  placeholder="Sourced from local electronics shop"
                  value={hwNotes}
                  onChange={(e) => setHwNotes(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  id="add-hw-notes"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs pt-1.5 border-t border-indigo-100">
              <button type="button" onClick={() => setIsAddingHw(false)} className="px-3 py-1 text-slate-500 hover:text-slate-800">Discard</button>
              <button type="submit" id="btn-add-hw-submit" className="px-3.5 py-1 text-white bg-indigo-600 font-bold rounded-lg hover:bg-indigo-700 active:bg-indigo-800">Add Item</button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm" id="hw-grid-scroller">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-bold text-slate-600">
              <tr>
                <th className="px-5 py-3">Component Core Parts</th>
                <th className="px-5 py-3">Sourcing Technical Specifications</th>
                <th className="px-5 py-3 text-center">Qty</th>
                <th className="px-5 py-3 text-right">Unit Price</th>
                <th className="px-5 py-3 text-right">Total Outlay</th>
                <th className="px-5 py-3">Notes</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {hardware.map((item) => {
                const IsHwEditing = editingHwId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors" id={`hw-row-${item.id}`}>
                    
                    {/* Component Name */}
                    <td className="px-5 py-3 text-slate-900 font-semibold">
                      {IsHwEditing ? (
                        <input
                          type="text"
                          value={editHwCom}
                          onChange={(e) => setEditHwCom(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-800"
                        />
                      ) : (
                        item.component
                      )}
                    </td>

                    {/* Sourcing spec details */}
                    <td className="px-5 py-3">
                      {IsHwEditing ? (
                        <input
                          type="text"
                          value={editHwSpec}
                          onChange={(e) => setEditHwSpec(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs w-full"
                        />
                      ) : (
                        item.specifications
                      )}
                    </td>

                    {/* Quantity */}
                    <td className="px-5 py-3 text-center font-mono">
                      {IsHwEditing ? (
                        <input
                          type="number"
                          value={editHwQty}
                          min="1"
                          onChange={(e) => setEditHwQty(Number(e.target.value))}
                          className="rounded border border-slate-300 px-1 py-1 text-xs text-center w-12"
                        />
                      ) : (
                        item.quantity
                      )}
                    </td>

                    {/* Unit Cost */}
                    <td className="px-5 py-3 text-right font-mono text-slate-950 font-bold">
                      {IsHwEditing ? (
                        <input
                          type="number"
                          value={editHwUnit}
                          min="1"
                          onChange={(e) => setEditHwUnit(Number(e.target.value))}
                          className="rounded border border-slate-300 px-2 py-1 text-xs w-20 text-right"
                        />
                      ) : (
                        `$${item.unitCost.toLocaleString()}`
                      )}
                    </td>

                    {/* Total cost for hardware limit */}
                    <td className="px-5 py-3 text-right font-semibold font-mono text-slate-900">
                      ${(item.quantity * item.unitCost).toLocaleString()}
                    </td>

                    {/* Notes */}
                    <td className="px-5 py-3 text-slate-500">
                      {IsHwEditing ? (
                        <input
                          type="text"
                          value={editHwNotes}
                          onChange={(e) => setEditHwNotes(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        item.notes
                      )}
                    </td>

                    {/* Actions buttons */}
                    <td className="px-5 py-3 text-right">
                      {IsHwEditing ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleSaveHwEdit(item.id)}
                            id={`btn-save-hw-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingHwId(null)}
                            className="flex h-7 w-7 items-center justify-center rounded bg-slate-100 text-slate-600 hover:bg-slate-200"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1 text-slate-400 hover:text-slate-850">
                          <button
                            onClick={() => handleStartHwEdit(item)}
                            id={`btn-edit-hw-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-slate-150 text-slate-500 hover:text-slate-900"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => onDeleteHardware(item.id)}
                            id={`btn-delete-hw-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50 text-slate-500 hover:text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                );
              })}
              <tr className="bg-slate-50 font-black text-slate-900 text-xs">
                <td colSpan={4} className="px-5 py-3 text-right uppercase tracking-wider font-extrabold text-slate-500">Sum of initial procurement hardware:</td>
                <td className="px-5 py-3 text-right font-mono font-black">${totalHardware.toLocaleString()}</td>
                <td colSpan={2} className="px-5 py-3"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Operational System Expenses Segment */}
      <div className="space-y-4" id="section-opex-operations">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">2. Drone OPEX - Operating Expenses Breakdown</h3>
            <p className="text-xs text-slate-500">Continuous cloud integrations, navigation SLAM licenses, maintenance SLAs, and nominal logistics cost.</p>
          </div>
          <button
            onClick={() => setIsAddingOps(!isAddingOps)}
            id="btn-toggle-add-ops"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            {isAddingOps ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {isAddingOps ? 'Cancel' : 'Add Operating Expense'}
          </button>
        </div>

        {/* Operating fee registration forms */}
        {isAddingOps && (
          <form onSubmit={handleAddOpsSubmit} className="rounded-xl border border-indigo-100 bg-indigo-50/15 p-5 space-y-4 animate-fade-in" id="form-add-ops">
            <div className="flex justify-between items-center border-b border-indigo-100 pb-1.5">
              <span className="text-xs font-bold text-indigo-950 uppercase tracking-wider">Register Operational Expense Line</span>
              <span className="text-3xs text-indigo-600 font-bold">Opex Allocation</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase">Expense Category</label>
                <input
                  type="text"
                  placeholder="e.g. Navigation SLAM Server"
                  required
                  value={opsCategory}
                  onChange={(e) => setOpsCategory(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  id="add-ops-category"
                />
              </div>

              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase">Service Description</label>
                <input
                  type="text"
                  placeholder="e.g. Cloud storage for point cloud map files"
                  value={opsDescription}
                  onChange={(e) => setOpsDescription(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  id="add-ops-description"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase">Frequency</label>
                  <select
                    value={opsFrequency}
                    onChange={(e) => setOpsFrequency(e.target.value as any)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                    id="add-ops-frequency"
                  >
                    <option value="One-Time">One-Time (excluded from annual opex)</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Annual">Annual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase">Amount ($)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={opsAmount}
                    onChange={(e) => setOpsAmount(Number(e.target.value))}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                    id="add-ops-amount"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase">Administrative Notes</label>
                <input
                  type="text"
                  placeholder="Shared across regional depots"
                  value={opsNotes}
                  onChange={(e) => setOpsNotes(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  id="add-ops-notes"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs pt-1.5 border-t border-indigo-100">
              <button type="button" onClick={() => setIsAddingOps(false)} className="px-3 py-1 text-slate-500 hover:text-slate-800">Discard</button>
              <button type="submit" id="btn-add-ops-submit" className="px-3.5 py-1 text-white bg-indigo-600 font-bold rounded-lg hover:bg-indigo-700 active:bg-indigo-800">Register Expense</button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm" id="ops-grid-scroller">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-bold text-slate-600">
              <tr>
                <th className="px-5 py-3">Expense Class</th>
                <th className="px-5 py-3">Vendor / Service Description</th>
                <th className="px-5 py-3">Billing Cycle</th>
                <th className="px-5 py-3 text-right">Cost Rate</th>
                <th className="px-5 py-3 text-right">Annualized Amount</th>
                <th className="px-5 py-3">Operational Notes</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {operations.map((item) => {
                const IsOpsEditing = editingOpsId === item.id;
                const annualizedAmount = item.frequency === 'One-Time' ? 0 : item.frequency === 'Monthly' ? item.amount * 12 : item.amount;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors" id={`ops-row-${item.id}`}>
                    
                    {/* Category */}
                    <td className="px-5 py-3 text-slate-900 font-semibold">
                      {IsOpsEditing ? (
                        <input
                          type="text"
                          value={editOpsCat}
                          onChange={(e) => setEditOpsCat(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-800"
                        />
                      ) : (
                        item.category
                      )}
                    </td>

                    {/* Vendor description */}
                    <td className="px-5 py-3">
                      {IsOpsEditing ? (
                        <input
                          type="text"
                          value={editOpsDesc}
                          onChange={(e) => setEditOpsDesc(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs w-full"
                        />
                      ) : (
                        item.description
                      )}
                    </td>

                    {/* Billing Frequency */}
                    <td className="px-5 py-3">
                      {IsOpsEditing ? (
                        <select
                          value={editOpsFreq}
                          onChange={(e) => setEditOpsFreq(e.target.value as any)}
                          className="rounded border border-slate-300 p-1 text-xs"
                        >
                          <option value="One-Time">One-Time</option>
                          <option value="Monthly">Monthly</option>
                          <option value="Annual">Annual</option>
                        </select>
                      ) : (
                        <span className={`inline-flex items-center rounded px-2.5 py-0.5 text-3xs font-bold ${
                          item.frequency === 'One-Time'
                            ? 'bg-slate-100 text-slate-650'
                            : item.frequency === 'Monthly'
                            ? 'bg-indigo-50 text-indigo-750'
                            : 'bg-green-50 text-green-755'
                        }`}>
                          {item.frequency}
                        </span>
                      )}
                    </td>

                    {/* Expense amount */}
                    <td className="px-5 py-3 text-right font-mono text-slate-900 font-bold">
                      {IsOpsEditing ? (
                        <input
                          type="number"
                          value={editOpsAmount}
                          min="1"
                          onChange={(e) => setEditOpsAmount(Number(e.target.value))}
                          className="rounded border border-slate-300 px-2 py-1 text-xs text-right w-20"
                        />
                      ) : (
                        `$${item.amount.toLocaleString()}`
                      )}
                    </td>

                    {/* Annualized Amount */}
                    <td className="px-5 py-3 text-right font-semibold font-mono text-slate-900">
                      {item.frequency === 'One-Time' ? (
                        <span className="text-slate-400 font-normal italic">excluded</span>
                      ) : (
                        `$${annualizedAmount.toLocaleString()}`
                      )}
                    </td>

                    {/* Sourcing notes */}
                    <td className="px-5 py-3 text-slate-500">
                      {IsOpsEditing ? (
                        <input
                          type="text"
                          value={editOpsNotes}
                          onChange={(e) => setEditOpsNotes(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        item.notes
                      )}
                    </td>

                    {/* Edit actions buttons mapping */}
                    <td className="px-5 py-3 text-right">
                      {IsOpsEditing ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleSaveOpsEdit(item.id)}
                            id={`btn-save-ops-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingOpsId(null)}
                            className="flex h-7 w-7 items-center justify-center rounded bg-slate-100 text-slate-600 hover:bg-slate-200"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1 text-slate-400 hover:text-slate-850">
                          <button
                            onClick={() => handleStartOpsEdit(item)}
                            id={`btn-edit-ops-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-slate-150 text-slate-500 hover:text-slate-900"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => onDeleteOperation(item.id)}
                            id={`btn-delete-ops-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50 text-slate-500 hover:text-red-650"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                );
              })}
              <tr className="bg-slate-50 font-black text-slate-900 text-xs">
                <td colSpan={4} className="px-5 py-3 text-right uppercase tracking-wider font-extrabold text-slate-500 font-extrabold">Sum of annualized opex:</td>
                <td className="px-5 py-3 text-right font-mono font-black">${totalAnnualOps.toLocaleString()}</td>
                <td colSpan={2} className="px-5 py-3"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Strategic cost modeling tools */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-5 grid gap-4 sm:grid-cols-2" id="costs-additional-kpi">
        <div className="flex gap-3">
          <Scale className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-900 leading-tight block">Budget Balancing Principle</span>
            <p className="text-xs text-slate-500 leading-normal">
              Hardware setup is formatted as a singular non-recurring CAPEX investment, amortizing comfortably under standard financial parameters over 12 months.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Calculator className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-900 leading-tight block">Cloud Integration Sync API cost</span>
            <p className="text-xs text-slate-500 leading-normal">
              The Google Sheets Integration uses the live client-side OAuth API, which requests zero additional infrastructure setup costs or recurring operational server nodes.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
