import { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { DashboardTab } from './components/DashboardTab';
import { SpecsTab } from './components/SpecsTab';
import { CostsTab } from './components/CostsTab';
import { SimulatorTab } from './components/SimulatorTab';
import { BlueprintTab } from './components/BlueprintTab';
import { BOMTab } from './components/BOMTab';

import {
  INITIAL_DRONE_SPECS,
  INITIAL_HARDWARE_COSTS,
  INITIAL_OPERATIONAL_COSTS,
  INITIAL_STOCK_ITEMS
} from './data';

import { initAuth, googleSignIn, logout, getAccessToken } from './services/firebaseAuth';
import { createAndPopulateSpreadsheet } from './services/googleSheets';
import { type User } from 'firebase/auth';
import { AlertTriangle, CheckCircle, RefreshCw, Layers } from 'lucide-react';
import { type DroneSpec, type HardwareCostItem, type OperationalCostItem, type StockItem } from './types';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Business state variables
  const [specs, setSpecs] = useState<DroneSpec[]>(INITIAL_DRONE_SPECS);
  const [hardware, setHardware] = useState<HardwareCostItem[]>(INITIAL_HARDWARE_COSTS);
  const [operations, setOperations] = useState<OperationalCostItem[]>(INITIAL_OPERATIONAL_COSTS);
  const [stockItems, setStockItems] = useState<StockItem[]>(INITIAL_STOCK_ITEMS);

  // Manual Auditing parameters
  const [manualAuditsPerYear, setManualAuditsPerYear] = useState(4);
  const [workersPerAudit, setWorkersPerAudit] = useState(3);
  const [hourlyWage, setHourlyWage] = useState(28);
  const [hoursPerAudit, setHoursPerAudit] = useState(120);
  const [liftRentalCost, setLiftRentalCost] = useState(1200);

  // Authentication & Sheets integration
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [spreadsheetName, setSpreadsheetName] = useState('Drone Inventory Auditing System Planner');
  const [spreadsheetUrl, setSpreadsheetUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Initialize Auth listening
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
      },
      () => {
        setUser(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Show Toast utilities
  const triggerNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Google Login / OAuth flow
  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        triggerNotification('success', `Signed in as ${result.user.displayName || 'Authorized User'}`);
      }
    } catch (err: any) {
      console.error('Login action halted:', err);
      triggerNotification('error', `Sign in failed: ${err.message || 'Check browser cookie permissions.'}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout / Disconnect Sheets
  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setSpreadsheetUrl(null);
      triggerNotification('info', 'Disconnected Google Sheets credentials.');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Create & Sync forecast details directly into Google Sheets
  const handleSyncSheets = async () => {
    const token = await getAccessToken();
    if (!token) {
      triggerNotification('error', 'Authentication Token has expired. Please log in again.');
      return;
    }

    setIsSyncingSheets(true);
    try {
      // Calculate dynamic totals to supply to the Dashboard Summary Tab
      const initialHardwareTotal = hardware.reduce((acc, h) => acc + h.quantity * h.unitCost, 0);
      const oneTimeOps = operations.filter(o => o.frequency === 'One-Time').reduce((acc, o) => acc + o.amount, 0);
      const oneTimeSetUpCost = initialHardwareTotal + oneTimeOps;

      const annualOpexTotal = operations.reduce((acc, o) => {
        if (o.frequency === 'One-Time') return acc;
        return acc + (o.frequency === 'Monthly' ? o.amount * 12 : o.amount);
      }, 0);

      const manualSingle = (workersPerAudit * hourlyWage * hoursPerAudit) + liftRentalCost;
      const manualAnnualCost = manualSingle * manualAuditsPerYear;
      const annualSavings = manualAnnualCost - annualOpexTotal;
      const paybackMonths = annualSavings > 0 ? parseFloat(((oneTimeSetUpCost / annualSavings) * 12).toFixed(1)) : 0;

      const result = await createAndPopulateSpreadsheet(
        token,
        spreadsheetName,
        specs,
        hardware,
        operations,
        stockItems,
        {
          manualAnnualCost,
          droneAnnualCost: annualOpexTotal,
          oneTimeSetUpCost,
          annualSavings,
          paybackMonths
        }
      );

      if (result) {
        setSpreadsheetUrl(result.url);
        triggerNotification('success', `Spreadsheet created! Open details above.`);
      }
    } catch (err: any) {
      console.error('Spreadsheet sync error:', err);
      triggerNotification('error', `Sync failed: ${err.message || 'Please verify OAuth scopes are approved.'}`);
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Specs Sourcing CRUD Handlers
  const handleAddSpec = (newSpec: Omit<DroneSpec, 'id'>) => {
    const id = `s-${Date.now()}`;
    setSpecs([...specs, { id, ...newSpec }]);
    triggerNotification('success', 'Specification added.');
  };

  const handleUpdateSpec = (id: string, updated: Partial<DroneSpec>) => {
    setSpecs(specs.map(s => s.id === id ? { ...s, ...updated } : s));
  };

  const handleDeleteSpec = (id: string) => {
    setSpecs(specs.filter(s => s.id !== id));
    triggerNotification('info', 'Specification removed.');
  };

  // Hardware Budgets CRUD Handlers
  const handleAddHardware = (newItem: Omit<HardwareCostItem, 'id'>) => {
    const id = `h-${Date.now()}`;
    setHardware([...hardware, { id, ...newItem }]);
    triggerNotification('success', 'Hardware component added to procurement list.');
  };

  const handleUpdateHardware = (id: string, updated: Partial<HardwareCostItem>) => {
    setHardware(hardware.map(h => h.id === id ? { ...h, ...updated } : h));
  };

  const handleDeleteHardware = (id: string) => {
    setHardware(hardware.filter(h => h.id !== id));
    triggerNotification('info', 'Hardware item removed.');
  };

  // Operational Expenses CRUD Handlers
  const handleAddOperation = (newItem: Omit<OperationalCostItem, 'id'>) => {
    const id = `o-${Date.now()}`;
    setOperations([...operations, { id, ...newItem }]);
    triggerNotification('success', 'Operational fee registered.');
  };

  const handleUpdateOperation = (id: string, updated: Partial<OperationalCostItem>) => {
    setOperations(operations.map(o => o.id === id ? { ...o, ...updated } : o));
  };

  const handleDeleteOperation = (id: string) => {
    setOperations(operations.filter(o => o.id !== id));
    triggerNotification('info', 'Operation item removed.');
  };

  // Stock Items Simulation Adjustments
  const handleUpdateStockItem = (id: string, updated: Partial<StockItem>) => {
    setStockItems(stockItems.map(s => s.id === id ? { ...s, ...updated } : s));
  };

  const handleBulkUpdateStockItems = (updatedItems: StockItem[]) => {
    setStockItems(updatedItems);
  };

  // Calculate high level summaries
  const hardwareCost = hardware.reduce((acc, h) => acc + h.quantity * h.unitCost, 0);
  const setupFee = operations.filter(o => o.frequency === 'One-Time').reduce((acc, o) => acc + o.amount, 0);
  const oneTimeCost = hardwareCost + setupFee;

  const annualOpex = operations.reduce((acc, o) => {
    if (o.frequency === 'One-Time') return acc;
    return acc + (o.frequency === 'Monthly' ? o.amount * 12 : o.amount);
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between select-none" id="app-wrapper">
      
      {/* Dynamic Navigation Header */}
      <Navigation
        currentTab={currentTab}
        setTab={setCurrentTab}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
      />

      {/* Toast Notification HUD */}
      {notification && (
        <div 
          className={`fixed bottom-5 right-5 z-[100] max-w-sm rounded-xl border p-4 shadow-xl flex items-start gap-3 transition-all duration-300 animate-slide-up ${
            notification.type === 'success' 
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
              : notification.type === 'error'
              ? 'bg-rose-50 border-rose-100 text-rose-800'
              : 'bg-indigo-50 border-indigo-100 text-indigo-800'
          }`}
          id="app-toast-alert"
        >
          {notification.type === 'error' ? (
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
          ) : (
            <CheckCircle className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600" />
          )}
          <span className="text-xs font-semibold leading-tight">{notification.message}</span>
        </div>
      )}

      {/* Primary Workspace Stage */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        
        {currentTab === 'dashboard' && (
          <DashboardTab
            oneTimeCost={oneTimeCost}
            annualOpex={annualOpex}
            manualAuditsPerYear={manualAuditsPerYear}
            setManualAuditsPerYear={setManualAuditsPerYear}
            workersPerAudit={workersPerAudit}
            setWorkersPerAudit={setWorkersPerAudit}
            hourlyWage={hourlyWage}
            setHourlyWage={setHourlyWage}
            hoursPerAudit={hoursPerAudit}
            setHoursPerAudit={setHoursPerAudit}
            liftRentalCost={liftRentalCost}
            setLiftRentalCost={setLiftRentalCost}
            onSyncSheets={handleSyncSheets}
            isSyncingSheets={isSyncingSheets}
            spreadsheetUrl={spreadsheetUrl}
            spreadsheetName={spreadsheetName}
            setSpreadsheetName={setSpreadsheetName}
            userConnected={!!user}
            onLogin={handleLogin}
          />
        )}

        {currentTab === 'specs' && (
          <SpecsTab
            specs={specs}
            onAddSpec={handleAddSpec}
            onUpdateSpec={handleUpdateSpec}
            onDeleteSpec={handleDeleteSpec}
          />
        )}

        {currentTab === 'costs' && (
          <CostsTab
            hardware={hardware}
            operations={operations}
            onAddHardware={handleAddHardware}
            onUpdateHardware={handleUpdateHardware}
            onDeleteHardware={handleDeleteHardware}
            onAddOperation={handleAddOperation}
            onUpdateOperation={handleUpdateOperation}
            onDeleteOperation={handleDeleteOperation}
          />
        )}

        {currentTab === 'simulator' && (
          <SimulatorTab
            stockItems={stockItems}
            onUpdateStockItem={handleUpdateStockItem}
            onBulkUpdateStockItems={handleBulkUpdateStockItems}
            onCommitAuditToSheets={handleSyncSheets}
            isSyncingSheets={isSyncingSheets}
            spreadsheetUrl={spreadsheetUrl}
            userConnected={!!user}
          />
        )}

        {currentTab === 'blueprint' && (
          <BlueprintTab />
        )}

        {currentTab === 'bom' && (
          <BOMTab />
        )}
        
      </main>

      {/* Aesthetic footer */}
      <footer className="border-t border-slate-205/60 border-slate-200 bg-white py-6" id="app-footer">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-slate-400 font-medium text-3xs uppercase tracking-wide">
          <span>SkyAudit™ System • Real-Time Warehouse Stock Recon Dashboard</span>
          <span className="text-indigo-650 font-bold bg-indigo-50/50 text-indigo-605 px-2.5 py-1 rounded-md border border-indigo-100">
            Developed by Xane Media
          </span>
          <span>Google Sheets Workspace Enabled via Secure OAuth 2.0 Auth</span>
        </div>
      </footer>

    </div>
  );
}
