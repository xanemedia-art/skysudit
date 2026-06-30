export interface DroneSpec {
  id: string;
  name: string;
  category: string;
  value: string;
  sourcedFrom: string;
  importance: 'Critical' | 'High' | 'Medium' | 'Low';
  notes: string;
}

export interface HardwareCostItem {
  id: string;
  component: string;
  specifications: string;
  quantity: number;
  unitCost: number;
  notes: string;
}

export interface OperationalCostItem {
  id: string;
  category: string;
  description: string;
  frequency: 'One-Time' | 'Monthly' | 'Annual';
  amount: number;
  notes: string;
}

export interface StockItem {
  id: string;
  rackId: string;
  shelfId: string;
  barcode: string;
  productName: string;
  qtyInWMS: number;
  qtyScanned: number;
  status: 'Match' | 'Discrepancy' | 'Missing' | 'Excess';
  binLocation: string;
}

export interface SpreadsheetStatus {
  status: 'idle' | 'creating' | 'populating' | 'formatting' | 'success' | 'error';
  message?: string;
  url?: string;
  id?: string;
}

export interface BOMItem {
  id: string;
  mpn: string;
  name: string;
  category: 'Hardware' | 'Software';
  subsystem: string;
  specification: string;
  quantity: number;
  unitCost: number;
  source: string;
  certification: string;
}
