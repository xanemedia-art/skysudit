import type { DroneSpec, HardwareCostItem, OperationalCostItem, StockItem } from '../types';

export async function createAndPopulateSpreadsheet(
  accessToken: string,
  title: string,
  specs: DroneSpec[],
  hardware: HardwareCostItem[],
  operations: OperationalCostItem[],
  simulatedAudit: StockItem[],
  roiMetrics: {
    manualAnnualCost: number;
    droneAnnualCost: number;
    oneTimeSetUpCost: number;
    annualSavings: number;
    paybackMonths: number;
  }
): Promise<{ id: string; url: string }> {
  // Step 1: Create Spreadsheet
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title || 'Drone Inventory Auditing System Planner',
      },
      sheets: [
        { properties: { title: 'Dashboard & Financial ROI' } },
        { properties: { title: 'Drone Specifications' } },
        { properties: { title: 'Hardware Components Cost' } },
        { properties: { title: 'Projected Operational Costs' } },
        { properties: { title: 'Stock Verification Audit Report' } },
      ],
    }),
  });

  if (!createResponse.ok) {
    const errText = await createResponse.text();
    throw new Error(`Failed to create spreadsheet: ${errText}`);
  }

  const spreadsheet = await createResponse.json();
  const spreadsheetId = spreadsheet.spreadsheetId;
  const spreadsheetUrl = spreadsheet.spreadsheetUrl;

  // Extract sheet IDs for formatting purposes
  const sheetMeta: Record<string, number> = {};
  if (spreadsheet.sheets) {
    spreadsheet.sheets.forEach((sh: any) => {
      sheetMeta[sh.properties.title] = sh.properties.sheetId;
    });
  }

  // Step 2: Build Values for each Tab
  const dashboardValues = [
    ['Drone-Based Inventory Auditing System Planner', '', '', '', ''],
    ['Executive Financial Summary', '', '', '', ''],
    ['Financial Metric', 'Value', 'Calculation Base', 'Notes', ''],
    ['One-Time Hardware / Setup Cost', roiMetrics.oneTimeSetUpCost, 'Initial investment', 'Includes pre-flight hardware & mapping', ''],
    ['Projected Annual Drone Operating Cost', roiMetrics.droneAnnualCost, 'Recurring subscriptions + power', 'Includes WMS integration license', ''],
    ['Current Annual Manual Auditing Cost', roiMetrics.manualAnnualCost, 'Labor hours + equipment hire', '10-20x slower and requires lifts/ladders', ''],
    ['Projected Net Annual Savings', roiMetrics.annualSavings, 'Manual Cost - Drone Operating Cost', 'Substantial reduction in human labor errors', ''],
    ['Payback Period (Months)', roiMetrics.paybackMonths, 'Initial Investment / (Savings / 12)', 'Extremely rapid amortization', ''],
    ['', '', '', '', ''],
    ['Strategic Advantages', '', '', 'Disadvantages & Mitigations', ''],
    ['• Audits 10x-20x faster than manual counting', '', '', '• High initial investment (Mitigated by < 1 yr ROI)', ''],
    ['• Drastically reduces manual errors & recounts', '', '', '• Limited battery flight time (Mitigated by auto-charging dock)', ''],
    ['• Safe - eliminates workers using cherry pickers', '', '', '• Barcode occlusion (Mitigated by automated re-routing logic)', ''],
    ['• Dynamic off-hours non-disruptive operation', '', '', '• Specialized operators (Mitigated by fully autonomous indoor flight)', ''],
  ];

  const specsValues = [
    ['Sourced Drone Core Specifications Required', '', '', '', '', ''],
    ['Category', 'Parameter Name', 'Requirement / Target Metric', 'Importance', 'Sourcing Recommendations', 'Notes'],
    ...specs.map(s => [s.category, s.name, s.value, s.importance, s.sourcedFrom, s.notes]),
  ];

  const hwValues = [
    ['Core Drone Hardware & Electronics Spec Budget', '', '', '', '', '', ''],
    ['Component Name', 'Description & Sourcing Specs', 'Quantity Needed', 'Unit Cost ($)', 'Total Cost ($)', 'Importance Level', 'Notes'],
    ...hardware.map(h => [
      h.component,
      h.specifications,
      h.quantity,
      h.unitCost,
      h.quantity * h.unitCost,
      h.unitCost > 800 ? 'Critical (High Expense)' : h.unitCost > 150 ? 'High' : 'Medium',
      h.notes,
    ]),
    ['TOTAL INITIAL HARDWARE OUTLAY', '', '', '', hardware.reduce((acc, h) => acc + h.quantity * h.unitCost, 0), '', ''],
  ];

  const opsValues = [
    ['Projected Drone System Operational Expenses', '', '', '', '', '', ''],
    ['Expense Category', 'Detailed Description', 'Billing Frequency', 'Cost Amount ($)', 'Annualized Cost ($)', 'Importance / Type', 'Notes'],
    ...operations.map(o => {
      const annualized = o.frequency === 'One-Time' ? 0 : o.frequency === 'Monthly' ? o.amount * 12 : o.amount;
      return [o.category, o.description, o.frequency, o.amount, annualized, o.frequency === 'One-Time' ? 'Capex Addon' : 'Opex', o.notes];
    }),
    ['TOTAL ANNUALIZED SYSTEM OPEX', '', '', '', operations.reduce((acc, o) => {
      const ann = o.frequency === 'One-Time' ? 0 : o.frequency === 'Monthly' ? o.amount * 12 : o.amount;
      return acc + ann;
    }, 0), '', ''],
  ];

  const auditValues = [
    [`Stock Verification Report - Warehouse Dynamic Inspection`, '', '', '', '', '', '', '', ''],
    [`Generated Date: ${new Date().toLocaleDateString()} | Verified scanning session`, '', '', '', '', '', '', '', ''],
    ['Rack ID', 'Shelf ID', 'Bin Location', 'Product Barcode', 'Product Name', 'WMS System Qty', 'Scanned Qty', 'Discrepancy', 'Verification Status'],
    ...simulatedAudit.map(i => {
      const diff = i.qtyScanned - i.qtyInWMS;
      return [i.rackId, i.shelfId, i.binLocation, i.barcode, i.productName, i.qtyInWMS, i.qtyScanned, diff, i.status];
    }),
  ];

  // Step 3: Write Values via BatchUpdate
  const writeResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: [
        { range: "'Dashboard & Financial ROI'!A1", values: dashboardValues },
        { range: "'Drone Specifications'!A1", values: specsValues },
        { range: "'Hardware Components Cost'!A1", values: hwValues },
        { range: "'Projected Operational Costs'!A1", values: opsValues },
        { range: "'Stock Verification Audit Report'!A1", values: auditValues },
      ],
    }),
  });

  if (!writeResponse.ok) {
    const errText = await writeResponse.text();
    throw new Error(`Failed to write values: ${errText}`);
  }

  // Step 4: Apply beautiful cell formulas and formatting (soft dark slate/warm accents)
  try {
    const requests: any[] = [];

    // Helper to format high-level headers (Top row)
    const createHeaderFormatter = (sheetId: number, colCount: number) => {
      if (sheetId === undefined) return [];
      return [
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: colCount },
            cell: {
              userEnteredFormat: {
                backgroundColor: { red: 0.05, green: 0.09, blue: 0.16 }, // Deep dark navy #0F172A
                textFormat: { color: { red: 1, green: 1, blue: 1 }, fontSize: 13, bold: true },
                horizontalAlignment: 'LEFT',
              },
            },
            fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
          },
        },
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: colCount },
            cell: {
              userEnteredFormat: {
                backgroundColor: { red: 0.94, green: 0.96, blue: 0.98 }, // Soft slate gray
                textFormat: { color: { red: 0.2, green: 0.27, blue: 0.35 }, fontSize: 10, bold: true },
                horizontalAlignment: 'LEFT',
              },
            },
            fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
          },
        },
        {
          autoResizeDimensions: {
            dimensions: { sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: colCount },
          },
        },
      ];
    };

    // Build formatting for sheets that exist
    Object.keys(sheetMeta).forEach(title => {
      const shId = sheetMeta[title];
      if (title === 'Dashboard & Financial ROI') {
        requests.push(
          {
            repeatCell: {
              range: { sheetId: shId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 5 },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.09, green: 0.26, blue: 0.4 }, // Navy #174066
                  textFormat: { color: { red: 1, green: 1, blue: 1 }, fontSize: 16, bold: true },
                  horizontalAlignment: 'CENTER',
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
            },
          },
          {
            mergeCells: {
              range: { sheetId: shId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 5 },
              mergeType: 'MERGE_ALL',
            },
          },
          {
            repeatCell: {
              range: { sheetId: shId, startRowIndex: 2, endRowIndex: 3, startColumnIndex: 0, endColumnIndex: 4 },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.22, green: 0.35, blue: 0.46 }, // Slate Blue #386184
                  textFormat: { color: { red: 1, green: 1, blue: 1 }, fontSize: 10, bold: true },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          },
          // Format numeric columns
          {
            repeatCell: {
              range: { sheetId: shId, startRowIndex: 3, endRowIndex: 8, startColumnIndex: 1, endColumnIndex: 2 },
              cell: {
                userEnteredFormat: {
                  numberFormat: { type: 'CURRENCY', pattern: '$#,##0' },
                  textFormat: { bold: true },
                },
              },
              fields: 'userEnteredFormat(numberFormat,textFormat)',
            },
          }
        );
      } else {
        const columns = title.includes('Specs') ? 6 : title.includes('Hardware') ? 7 : title.includes('Operational') ? 7 : 9;
        requests.push(...createHeaderFormatter(shId, columns));
      }
    });

    if (requests.length > 0) {
      await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      });
    }
  } catch (err) {
    console.error('Styling Google Sheets failed (non-blocking fallback active):', err);
  }

  return { id: spreadsheetId, url: spreadsheetUrl };
}
