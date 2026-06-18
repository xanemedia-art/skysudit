import { useState, type FormEvent } from 'react';
import { type DroneSpec } from '../types';
import { Settings, Plus, Search, HelpCircle, Edit3, Trash2, Check, X, ShieldAlert } from 'lucide-react';

interface SpecsTabProps {
  specs: DroneSpec[];
  onAddSpec: (spec: Omit<DroneSpec, 'id'>) => void;
  onUpdateSpec: (id: string, updated: Partial<DroneSpec>) => void;
  onDeleteSpec: (id: string) => void;
}

export function SpecsTab({
  specs,
  onAddSpec,
  onUpdateSpec,
  onDeleteSpec
}: SpecsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterImportance, setFilterImportance] = useState<string>('All');

  // Addition form states
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Onboard Processing');
  const [value, setValue] = useState('');
  const [sourcedFrom, setSourcedFrom] = useState('');
  const [importance, setImportance] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('High');
  const [notes, setNotes] = useState('');

  // Inline edits
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editValue, setEditValue] = useState('');
  const [editSourcedFrom, setEditSourcedFrom] = useState('');
  const [editImportance, setEditImportance] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('High');
  const [editNotes, setEditNotes] = useState('');

  const categories = ['All', 'Onboard Processing', 'Scanning Payload', 'Computer Vision', 'Sensors / Flight', 'Drone Hardware', 'Stationing'];

  const filteredSpecs = specs.filter((s) => {
    const matchesCat = filterCategory === 'All' || s.category === filterCategory;
    const matchesImp = filterImportance === 'All' || s.importance === filterImportance;
    return matchesCat && matchesImp;
  });

  const handleStartEdit = (s: DroneSpec) => {
    setEditingId(s.id);
    setEditName(s.name);
    setEditCategory(s.category);
    setEditValue(s.value);
    setEditSourcedFrom(s.sourcedFrom);
    setEditImportance(s.importance);
    setEditNotes(s.notes);
  };

  const handleSaveEdit = (id: string) => {
    onUpdateSpec(id, {
      name: editName,
      category: editCategory,
      value: editValue,
      sourcedFrom: editSourcedFrom,
      importance: editImportance,
      notes: editNotes
    });
    setEditingId(null);
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !value) return;
    onAddSpec({
      name,
      category,
      value,
      sourcedFrom,
      importance,
      notes
    });
    // Reset
    setName('');
    setValue('');
    setSourcedFrom('');
    setNotes('');
    setIsAdding(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="specs-tab-view">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Settings className="h-4.5 w-4.5 text-slate-500" /> Sourcing Hardware Specifications
          </h2>
          <p className="text-xs text-slate-500">
            Define requirements for the drone core electronics, scanning payload, indoor navigation sensors, and automated base station.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          id="btn-toggle-add-spec"
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer shadow-sm ml-auto"
        >
          {isAdding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {isAdding ? 'Cancel' : 'Add Specification'}
        </button>
      </div>

      {/* Adding Box Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="rounded-xl border border-indigo-150 bg-indigo-50/10 p-5 space-y-4 animate-fade-in" id="form-add-spec">
          <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
            <h3 className="text-xs font-bold text-indigo-950 uppercase tracking-wide">Register New Drone Specification</h3>
            <span className="text-3xs text-indigo-600 font-semibold">Requirement Definition</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Parameter Name</label>
              <input
                type="text"
                placeholder="e.g. Laser Peak Frequency"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-505"
                id="add-spec-name"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Category Group</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                id="add-spec-cat"
              >
                {categories.filter(c => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Requirement / Metric</label>
              <input
                type="text"
                placeholder="e.g. 650nm Class II scan diode"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                id="add-spec-value"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Sourcing Recommendations</label>
              <input
                type="text"
                placeholder="e.g. Sourced from OEM supplier ($120)"
                value={sourcedFrom}
                onChange={(e) => setSourcedFrom(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                id="add-spec-source"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Priority Importance</label>
              <select
                value={importance}
                onChange={(e) => setImportance(e.target.value as any)}
                className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                id="add-spec-importance"
              >
                <option value="Critical">Critical (Flight Mandatory)</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Integration Notes</label>
              <input
                type="text"
                placeholder="Enables down-facing rack reading"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                id="add-spec-notes"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 rounded-lg hover:bg-slate-100"
            >
              Discard
            </button>
            <button
              type="submit"
              id="btn-add-submit"
              className="px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 shadow-sm"
            >
              Save Requirement
            </button>
          </div>
        </form>
      )}

      {/* Search & Filtering bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-50/80 border border-slate-200/60 rounded-xl" id="specs-filter-bar">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">Classify:</span>
          
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
            id="filter-category"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
            ))}
          </select>

          <select
            value={filterImportance}
            onChange={(e) => setFilterImportance(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 focus:outline-none"
            id="filter-importance"
          >
            <option value="All">All Importances</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="text-[10px] font-bold text-slate-500">
          Showing {filteredSpecs.length} of {specs.length} specs
        </div>
      </div>

      {/* Specs Tables Layout */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm" id="specs-grid-scroller">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-5 py-3">Specification Name</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Requirement / Metric Target</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Sourcing Recommendation</th>
              <th className="px-5 py-3">Technical Notes</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filteredSpecs.map((spec) => {
              const IsEditing = editingId === spec.id;
              return (
                <tr key={spec.id} className="hover:bg-slate-50/50 transition-colors" id={`spec-row-${spec.id}`}>
                  
                  {/* Parameter Name Column */}
                  <td className="px-5 py-3 font-semibold text-slate-900">
                    {IsEditing ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-800"
                      />
                    ) : (
                      spec.name
                    )}
                  </td>

                  {/* Category Column */}
                  <td className="px-5 py-3">
                    {IsEditing ? (
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="rounded border border-slate-300 px-1.5 py-1 text-2xs text-slate-800"
                      >
                        {categories.filter(c => c !== 'All').map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-3xs font-bold text-slate-600">
                        {spec.category}
                      </span>
                    )}
                  </td>

                  {/* Target metric value Column */}
                  <td className="px-5 py-3 font-mono">
                    {IsEditing ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    ) : (
                      spec.value
                    )}
                  </td>

                  {/* Priority Column */}
                  <td className="px-5 py-3">
                    {IsEditing ? (
                      <select
                        value={editImportance}
                        onChange={(e) => setEditImportance(e.target.value as any)}
                        className="rounded border border-slate-300 p-1 text-2xs"
                      >
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    ) : (
                      <span className={`inline-flex items-center rounded px-2.5 py-0.5 text-3xs font-bold ${
                        spec.importance === 'Critical' 
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20' 
                          : spec.importance === 'High'
                          ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {spec.importance}
                      </span>
                    )}
                  </td>

                  {/* Sourced From Column */}
                  <td className="px-5 py-3">
                    {IsEditing ? (
                      <input
                        type="text"
                        value={editSourcedFrom}
                        onChange={(e) => setEditSourcedFrom(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    ) : (
                      spec.sourcedFrom
                    )}
                  </td>

                  {/* Notes Column */}
                  <td className="px-5 py-3 text-slate-500 text-xs">
                    {IsEditing ? (
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    ) : (
                      spec.notes
                    )}
                  </td>

                  {/* Edit/Delete Actions Column */}
                  <td className="px-5 py-3 text-right">
                    {IsEditing ? (
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleSaveEdit(spec.id)}
                          title="Save Changes"
                          id={`btn-save-inline-${spec.id}`}
                          className="flex h-7 w-7 items-center justify-center rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          title="Discard Change"
                          className="flex h-7 w-7 items-center justify-center rounded bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-1.5 opacity-80 hover:opacity-100">
                        <button
                          onClick={() => handleStartEdit(spec)}
                          title="Edit Requirement"
                          id={`btn-edit-inline-${spec.id}`}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteSpec(spec.id)}
                          title="Delete Requirement"
                          id={`btn-delete-inline-${spec.id}`}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50 text-slate-500 hover:text-red-650 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>

                </tr>
              );
            })}
            
            {filteredSpecs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                  No specifications match the specified category or importance thresholds.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Sourcing Guidelines Box */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/20 p-5">
        <div className="flex items-start gap-3">
          <HelpCircle className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wide">Helpful Sourcing Guidelines for UAV Hardware</h4>
            <ul className="list-disc pl-4 space-y-1.5 text-xs text-blue-800 leading-relaxed">
              <li>
                <strong>Propeller Guards / Duct bumpers:</strong> Non-negotiable for close-proximity indoor mapping SLAM flights inside standard warehouse rack corridors. Avoid open blade designs to prevent motor friction crashes.
              </li>
              <li>
                <strong>Solid-State LiDAR vs Rotating arrays:</strong> Solid-State options are far lighter and more resilient during abrupt flight direction turns, significantly optimizing drone battery duration.
              </li>
              <li>
                <strong>Dual Scanner Array:</strong> Barcodes require perfect view alignments, whereas UHF RFID reads passive signals up to 4 meters away without perfect sight lines. Combining both yields the highest audits accuracy.
              </li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
}
