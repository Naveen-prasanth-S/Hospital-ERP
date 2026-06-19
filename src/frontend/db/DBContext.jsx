import React, { createContext, useContext, useState, useEffect } from 'react';

const DBContext = createContext(null);

export function DBProvider({ children }) {
  // ─────────────────────────────────────────────────────────────────────────
  // INITIAL SEED DATA
  // ─────────────────────────────────────────────────────────────────────────

  const initialMedicineCategories = [
    { id: 1, name: 'Analgesic', description: 'Pain relief medicines (Paracetamol, Ibuprofen)' },
    { id: 2, name: 'Antibiotic', description: 'Infection treatment medicines (Amoxicillin, Azithromycin)' },
    { id: 3, name: 'Anti-diabetic', description: 'Diabetes management (Metformin, Insulin)' },
    { id: 4, name: 'Cardiovascular', description: 'Heart and BP medicines (Atorvastatin, Amlodipine)' },
    { id: 5, name: 'Antacid', description: 'Stomach acidity and ulcer medicines (Pantoprazole, Omeprazole)' },
    { id: 6, name: 'Vaccine', description: 'Immunization vaccines (Covishield, Hepatitis B)' },
    { id: 7, name: 'Vitamin & Supplement', description: 'Vitamins and nutritional supplements' },
    { id: 8, name: 'Antifungal', description: 'Fungal infection treatment medicines' },
    { id: 9, name: 'Antihistamine', description: 'Allergy and cold medicines' },
    { id: 10, name: 'Respiratory', description: 'Asthma and lung condition medicines' }
  ];

  const initialManufacturers = [
    { id: 1, name: 'GlaxoSmithKline', country: 'India', contactEmail: 'india@gsk.com', phone: '+91 80 2222 1111' },
    { id: 2, name: 'Sanofi India', country: 'India', contactEmail: 'orders@sanofi.in', phone: '+91 22 2222 3333' },
    { id: 3, name: 'Alkem Laboratories', country: 'India', contactEmail: 'supply@alkem.com', phone: '+91 22 3333 4444' },
    { id: 4, name: 'Pfizer Ltd', country: 'USA', contactEmail: 'india.orders@pfizer.com', phone: '+91 22 6693 2000' },
    { id: 5, name: 'Serum Institute of India', country: 'India', contactEmail: 'sii@seruminstitute.com', phone: '+91 20 2699 8000' },
    { id: 6, name: 'USV Pharma', country: 'India', contactEmail: 'orders@usv.com', phone: '+91 22 6698 1000' },
    { id: 7, name: 'Sun Pharmaceutical', country: 'India', contactEmail: 'sunpharma@sun.com', phone: '+91 22 4324 4324' }
  ];

  const initialMedicines = [
    { id: 1, name: 'Calpol 650mg', generic: 'Paracetamol 650mg', brand: 'Calpol', sku: 'SKU-CAL-001', category: 'Analgesic', manufacturer: 'GlaxoSmithKline', price: 32.50, stock: 150, minStock: 20, rack: 'A1', tempRequirement: 'Normal', activeBatches: 2, gstRate: 12, rxRequired: false, description: 'Used for relieving mild to moderate pain, including headache, toothache, backache, and period pain, and reducing fever caused by illnesses like cold and flu.' },
    { id: 2, name: 'Insulin Glargine 100 IU/ml', generic: 'Insulin Glargine', brand: 'Lantus', sku: 'SKU-INS-002', category: 'Anti-diabetic', manufacturer: 'Sanofi India', price: 420.00, stock: 15, minStock: 10, rack: 'Cold-1', tempRequirement: 'Cold', activeBatches: 1, gstRate: 5, rxRequired: true, description: 'A long-acting insulin used to treat type 1 or type 2 diabetes mellitus by helping control high blood sugar levels throughout the day.' },
    { id: 3, name: 'Amoxicillin 500mg', generic: 'Amoxicillin Trihydrate', brand: 'Novamox', sku: 'SKU-AMX-003', category: 'Antibiotic', manufacturer: 'Alkem Laboratories', price: 85.00, stock: 8, minStock: 15, rack: 'A2', tempRequirement: 'Normal', activeBatches: 1, gstRate: 12, rxRequired: true, description: 'An antibiotic used to treat bacterial infections, such as chest infections (including pneumonia), dental abscesses, and urinary tract infections (UTIs).' },
    { id: 4, name: 'Lipitor 10mg', generic: 'Atorvastatin Calcium', brand: 'Lipitor', sku: 'SKU-LIP-004', category: 'Cardiovascular', manufacturer: 'Pfizer Ltd', price: 115.00, stock: 0, minStock: 12, rack: 'B1', tempRequirement: 'Normal', activeBatches: 0, gstRate: 12, rxRequired: true, description: 'A cardiovascular statin medicine used to lower "bad" cholesterol (LDL) and triglycerides in the blood, and raise "good" cholesterol (HDL), lowering risks of stroke or heart attack.' },
    { id: 5, name: 'Covishield Vaccine', generic: 'ChAdOx1-S Recombinant', brand: 'Covishield', sku: 'SKU-COV-005', category: 'Vaccine', manufacturer: 'Serum Institute of India', price: 780.00, stock: 45, minStock: 15, rack: 'Cold-2', tempRequirement: 'Cold', activeBatches: 2, gstRate: 5, rxRequired: true, description: 'An immunization vaccine indicated for active immunization to prevent COVID-19 disease caused by the SARS-CoV-2 virus.' },
    { id: 6, name: 'Metformin 500mg', generic: 'Metformin Hydrochloride', brand: 'Glycomet', sku: 'SKU-MET-006', category: 'Anti-diabetic', manufacturer: 'USV Pharma', price: 18.00, stock: 200, minStock: 30, rack: 'A3', tempRequirement: 'Normal', activeBatches: 1, gstRate: 12, rxRequired: false, description: 'A biguanide oral antidiabetic medicine used to improve glycemic control in people with type 2 diabetes mellitus by reducing glucose production in the liver.' },
    { id: 7, name: 'Pantocid 40mg', generic: 'Pantoprazole Sodium', brand: 'Pantocid', sku: 'SKU-PAN-007', category: 'Antacid', manufacturer: 'Sun Pharmaceutical', price: 65.00, stock: 120, minStock: 25, rack: 'B2', tempRequirement: 'Normal', activeBatches: 2, gstRate: 12, rxRequired: false, description: 'A proton pump inhibitor (PPI) that reduces stomach acid production, used to treat gastroesophageal reflux disease (GERD), acid reflux, heartburn, and stomach ulcers.' }
  ];

  const initialBatches = [
    { id: 1, medicineId: 1, batchNumber: 'B-CALP42', expiryDate: '2026-06-24', stock: 50, status: 'Active' },
    { id: 2, medicineId: 1, batchNumber: 'B-CALP43', expiryDate: '2027-12-10', stock: 100, status: 'Active' },
    { id: 3, medicineId: 2, batchNumber: 'B-INS202', expiryDate: '2026-09-15', stock: 15, status: 'Active' },
    { id: 4, medicineId: 3, batchNumber: 'B-AMX99', expiryDate: '2026-06-30', stock: 8, status: 'Active' },
    { id: 5, medicineId: 5, batchNumber: 'B-COV551', expiryDate: '2026-07-01', stock: 25, status: 'Active' },
    { id: 6, medicineId: 5, batchNumber: 'B-COV552', expiryDate: '2026-03-12', stock: 20, status: 'Blocked' }
  ];

  const initialRacks = [
    { id: 'A1', mainRack: 'A', slot: '1', targetSymptom: 'Head & Stomach', category: 'Analgesics', capacity: 150, currentUsage: 150, status: 'Full' },
    { id: 'A2', mainRack: 'A', slot: '2', targetSymptom: 'Infections', category: 'Antibiotics', capacity: 100, currentUsage: 8, status: 'Active' },
    { id: 'A3', mainRack: 'A', slot: '3', targetSymptom: 'Diabetes', category: 'Anti-diabetic', capacity: 250, currentUsage: 200, status: 'Active' },
    { id: 'B1', mainRack: 'B', slot: '1', targetSymptom: 'Heart & BP', category: 'Cardiovascular', capacity: 120, currentUsage: 0, status: 'Active' },
    { id: 'B2', mainRack: 'B', slot: '2', targetSymptom: 'Stomach Acid', category: 'Antacids', capacity: 150, currentUsage: 120, status: 'Active' },
    { id: 'Cold-1', mainRack: 'Cold', slot: '1', targetSymptom: 'Insulins', category: 'Insulins (Freezer)', capacity: 50, currentUsage: 15, status: 'Active' },
    { id: 'Cold-2', mainRack: 'Cold', slot: '2', targetSymptom: 'Vaccines', category: 'Vaccines (Freezer)', capacity: 50, currentUsage: 45, status: 'Active' }
  ];

  const initialMedicineLocations = [
    { id: 1, medicineId: 1, medicineName: 'Calpol 650mg', rackId: 'A1', slotNumber: 'A1-01', qty: 150 },
    { id: 2, medicineId: 2, medicineName: 'Insulin Glargine 100 IU/ml', rackId: 'Cold-1', slotNumber: 'Cold-1-01', qty: 15 },
    { id: 3, medicineId: 3, medicineName: 'Amoxicillin 500mg', rackId: 'A2', slotNumber: 'A2-01', qty: 8 },
    { id: 4, medicineId: 5, medicineName: 'Covishield Vaccine', rackId: 'Cold-2', slotNumber: 'Cold-2-01', qty: 45 },
    { id: 5, medicineId: 6, medicineName: 'Metformin 500mg', rackId: 'A3', slotNumber: 'A3-01', qty: 200 },
    { id: 6, medicineId: 7, medicineName: 'Pantocid 40mg', rackId: 'B2', slotNumber: 'B2-01', qty: 120 }
  ];

  const initialWarehouseStock = [
    { warehouseName: 'Central Warehouse A', medicineId: 1, name: 'Calpol 650mg', qty: 250, location: 'W-Row-4-Bin-A' },
    { warehouseName: 'Central Warehouse A', medicineId: 2, name: 'Insulin Glargine 100 IU/ml', qty: 50, location: 'W-Cold-Freezer-B' },
    { warehouseName: 'Central Warehouse A', medicineId: 3, name: 'Amoxicillin 500mg', qty: 100, location: 'W-Row-2-Bin-C' },
    { warehouseName: 'Central Warehouse A', medicineId: 6, name: 'Metformin 500mg', qty: 400, location: 'W-Row-3-Bin-B' },

    { warehouseName: 'Secondary Warehouse B', medicineId: 1, name: 'Calpol 650mg', qty: 100, location: 'W-Row-1-Bin-A' },
    { warehouseName: 'Secondary Warehouse B', medicineId: 5, name: 'Covishield Vaccine', qty: 80, location: 'W-Cold-Freezer-C' },
    { warehouseName: 'Secondary Warehouse B', medicineId: 7, name: 'Pantocid 40mg', qty: 150, location: 'W-Row-2-Bin-D' }
  ];

  const initialStockTransfers = [
    { id: 'TRF-001', date: '2026-06-10 09:00 AM', medicineId: 1, medicineName: 'Calpol 650mg', fromLocation: 'W-Row-4-Bin-A', toRack: 'A1', qty: 50, transferredBy: 'Inventory Staff', remarks: 'Restocking shelf from warehouse' }
  ];

  const initialSuppliers = [
    { id: 1, name: 'Apex Medical Supplies', contact: 'John Carter', phone: '+91 98765 43210', email: 'orders@apexmed.com', paymentStatus: 'Paid', returnsCount: 2, balanceDue: 0.00 },
    { id: 2, name: 'Biocare Pharma Distributors', contact: 'Sarah Jenkins', phone: '+91 99887 76655', email: 'billing@biocare.com', paymentStatus: 'Credit', returnsCount: 5, balanceDue: 4500.00 },
    { id: 3, name: 'Universal Healthcare Ltd', contact: 'Robert Downey', phone: '+91 88776 65544', email: 'sales@universalhealth.com', paymentStatus: 'Pending', returnsCount: 0, balanceDue: 12400.00 }
  ];

  const initialPurchaseRequests = [
    { id: 'PR-001', medicineId: 3, medicineName: 'Amoxicillin 500mg', requestedQty: 100, priority: 'High', status: 'Approved', requestDate: '2026-06-10', requestedBy: 'Pharmacist', remarks: 'Stock critically low at 8 pcs' },
    { id: 'PR-002', medicineId: 4, medicineName: 'Lipitor 10mg', requestedQty: 50, priority: 'Medium', status: 'Pending', requestDate: '2026-06-12', requestedBy: 'Inventory Staff', remarks: 'Out of stock' }
  ];

  const initialPurchaseOrders = [
    { id: 'PO-2026-001', supplier: 'Apex Medical Supplies', prId: 'PR-001', date: '2026-06-01', total: 12450.00, status: 'Approved', items: [{ medicineId: 1, medicineName: 'Calpol 650mg', qty: 200, unitPrice: 28.00, total: 5600.00 }, { medicineId: 3, medicineName: 'Amoxicillin 500mg', qty: 100, unitPrice: 68.00, total: 6800.00 }] },
    { id: 'PO-2026-002', supplier: 'Biocare Pharma Distributors', prId: null, date: '2026-06-05', total: 8500.00, status: 'Goods Received', items: [{ medicineId: 6, medicineName: 'Metformin 500mg', qty: 300, unitPrice: 15.00, total: 4500.00 }, { medicineId: 7, medicineName: 'Pantocid 40mg', qty: 50, unitPrice: 55.00, total: 2750.00 }] },
    { id: 'PO-2026-003', supplier: 'Universal Healthcare Ltd', prId: null, date: '2026-06-11', total: 19800.00, status: 'Pending Approval', items: [{ medicineId: 2, medicineName: 'Insulin Glargine 100 IU/ml', qty: 30, unitPrice: 380.00, total: 11400.00 }, { medicineId: 5, medicineName: 'Covishield Vaccine', qty: 20, unitPrice: 420.00, total: 8400.00 }] }
  ];

  const initialGoodsReceipts = [
    {
      id: 'GRN-001', poId: 'PO-2026-002', supplierId: 2, supplierName: 'Biocare Pharma Distributors',
      receivedDate: '2026-06-08 11:30 AM', receivedBy: 'Inventory Staff', status: 'Completed',
      items: [
        { medicineId: 6, medicineName: 'Metformin 500mg', batchNumber: 'B-MET-301', expiryDate: '2028-03-31', receivedQty: 300, unitPrice: 15.00 },
        { medicineId: 7, medicineName: 'Pantocid 40mg', batchNumber: 'B-PAN-201', expiryDate: '2027-09-30', receivedQty: 50, unitPrice: 55.00 }
      ]
    }
  ];

  const initialPrescriptions = [
    { id: 'RX-9844', patient: 'Anand Kumar', doctor: 'Dr. S. Sharma', department: 'Cardiology', date: '2026-06-12', items: [{ name: 'Lipitor 10mg', qty: 10, dosage: '1-0-1', note: 'Daily 1 after dinner' }, { name: 'Calpol 650mg', qty: 5, dosage: '0-0-1', note: 'SOS' }], status: 'Pending', entryMode: 'System' },
    { id: 'RX-9845', patient: 'Meera Nair', doctor: 'Dr. V. Menon', department: 'Endocrinology', date: '2026-06-12', items: [{ name: 'Metformin 500mg', qty: 30, dosage: '1-0-1', note: 'Twice daily with meals' }, { name: 'Insulin Glargine', qty: 1, dosage: '0-0-0', note: '10 units daily before breakfast' }], status: 'Pending', entryMode: 'System' },
    { id: 'RX-9842', patient: 'David Miller', doctor: 'Dr. G. Roy', department: 'General Medicine', date: '2026-06-11', items: [{ name: 'Amoxicillin 500mg', qty: 15, dosage: '1-1-1', note: 'Thrice daily for 5 days' }], status: 'Dispensed', entryMode: 'System' }
  ];

  const initialSalesHistory = [
    { id: 'BILL-10029', date: '2026-06-12 09:30 AM', patient: 'Rohan Sharma', total: 420.00, gst: 45.00, discount: 0, paymentMethod: 'UPI', status: 'Paid', items: [{ name: 'Insulin Glargine 100 IU/ml', qty: 1, price: 420.00, gstRate: 5, total: 420.00 }] },
    { id: 'BILL-10030', date: '2026-06-12 10:15 AM', patient: 'Grace Taylor', total: 65.00, gst: 7.20, discount: 0, paymentMethod: 'Cash', status: 'Paid', items: [{ name: 'Pantocid 40mg', qty: 1, price: 65.00, gstRate: 12, total: 65.00 }] },
    { id: 'BILL-10031', date: '2026-06-12 10:30 AM', patient: 'Aarav Patel', total: 195.00, gst: 21.00, discount: 0, paymentMethod: 'Mixed (Cash/UPI)', status: 'Paid', items: [{ name: 'Calpol 650mg', qty: 6, price: 32.50, gstRate: 12, total: 195.00 }] },
    { id: 'BILL-10028', date: '2026-05-28 02:15 PM', patient: 'Priya Singh', total: 340.00, gst: 38.00, discount: 10, paymentMethod: 'Card', status: 'Paid', items: [{ name: 'Amoxicillin 500mg', qty: 4, price: 85.00, gstRate: 12, total: 340.00 }] },
    { id: 'BILL-10027', date: '2026-05-15 11:00 AM', patient: 'Rajan Das', total: 130.00, gst: 14.00, discount: 0, paymentMethod: 'UPI', status: 'Paid', items: [{ name: 'Calpol 650mg', qty: 4, price: 32.50, gstRate: 12, total: 130.00 }] }
  ];

  const initialInventoryLogs = [
    { id: 'TRX-101', date: '2026-06-12 08:30 AM', medicineName: 'Calpol 650mg', type: 'Stock In', qty: 50, user: 'Inventory Staff', remarks: 'Received from GRN B-CALP42' },
    { id: 'TRX-102', date: '2026-06-12 09:45 AM', medicineName: 'Lipitor 10mg', type: 'Stock Out', qty: 10, user: 'Billing Staff', remarks: 'Dispensed under RX-9844' },
    { id: 'TRX-103', date: '2026-06-12 10:00 AM', medicineName: 'Amoxicillin 500mg', type: 'Adjustment', qty: -2, user: 'Pharmacist', remarks: 'Damaged capsule strip disposed' }
  ];

  const initialNotifications = [
    { id: 1, type: 'warning', message: 'Low Stock Alert: Amoxicillin 500mg (8 left)', time: '10 mins ago', resolved: false },
    { id: 2, type: 'danger', message: 'Critical Expiry: Batch B-CALP42 (Calpol) expires in 12 days!', time: '1 hour ago', resolved: false },
    { id: 3, type: 'info', message: 'Purchase Order PO-2026-003 pending manager approval', time: '2 hours ago', resolved: false },
    { id: 4, type: 'success', message: 'Freezer Temp stabilized at 4.2°C', time: '4 hours ago', resolved: true },
    { id: 5, type: 'danger', message: 'Rack A1 Full: Moving overflow to A2', time: 'Yesterday', resolved: false }
  ];

  const initialCustomers = [
    { id: 1, name: 'Anand Kumar', email: 'anand@gmail.com', phone: '+91 94455 12345', loyaltyPoints: 120, outstandingBalance: 0.00 },
    { id: 2, name: 'Meera Nair', email: 'meera@gmail.com', phone: '+91 98401 23456', loyaltyPoints: 340, outstandingBalance: 0.00 },
    { id: 3, name: 'David Miller', email: 'david@gmail.com', phone: '+91 99620 98765', loyaltyPoints: 50, outstandingBalance: 0.00 }
  ];

  const initialExpenses = [
    { id: 'EXP-881', date: '2026-06-12 11:00 AM', category: 'Electricity Bill', amount: 4800.00, remarks: 'Monthly warehouse power bill' },
    { id: 'EXP-882', date: '2026-06-12 12:15 PM', category: 'Packaging Materials', amount: 1500.00, remarks: 'Cartons and safety bubble wrap' }
  ];

  const initialAuditLogs = [
    { id: 'LOG-001', timestamp: '2026-06-12 08:00 AM', user: 'Admin', action: 'System Init', details: 'Hospital ERP system portal initialized' },
    { id: 'LOG-002', timestamp: '2026-06-12 09:30 AM', user: 'Billing Staff', action: 'Invoice Generated', details: 'Printed BILL-10029 for Rohan Sharma' }
  ];

  const initialSupplierInvoices = [
    { id: 'INV-SUP-901', supplierId: 2, date: '2026-06-10 11:00 AM', invoiceNumber: 'AP-4491', amount: 4500.00, vehicleNumber: 'MH-12-PQ-9988', contactNumber: '+91 9988776655', deliveredBy: 'Ramesh Kumar', receivedBy: 'Karan Singh', remarks: 'Acquired 50 Novamox strips', status: 'Unpaid' },
    { id: 'INV-SUP-902', supplierId: 3, date: '2026-06-11 03:30 PM', invoiceNumber: 'UN-8822', amount: 12400.00, vehicleNumber: 'DL-3C-AS-1234', contactNumber: '+91 9876543210', deliveredBy: 'Sanjay Dutt', receivedBy: 'Karan Singh', remarks: 'Acquired 10 Lantus boxes', status: 'Unpaid' }
  ];

  const initialSupplierPayments = [
    { id: 'PAY-SUP-101', supplierId: 1, date: '2026-06-05 10:15 AM', referenceNumber: 'TXN-98442', amount: 6500.00, remarks: 'Clearing previous delivery invoice', method: 'Bank Transfer' }
  ];

  const initialSupplierLedger = [
    { id: 'LDG-001', date: '2026-06-05 10:15 AM', supplierId: 1, type: 'Payment', amount: 6500.00, remarks: 'Settled invoice TXN-98442' },
    { id: 'LDG-002', date: '2026-06-10 11:00 AM', supplierId: 2, type: 'Invoice', amount: 4500.00, remarks: 'Supplier invoice AP-4491 generated' },
    { id: 'LDG-003', date: '2026-06-11 03:30 PM', supplierId: 3, type: 'Invoice', amount: 12400.00, remarks: 'Supplier invoice UN-8822 generated' }
  ];

  const initialCashRegister = [
    { id: 'CR-001', date: '2026-06-12', openedBy: 'Billing Staff', openingBalance: 5000.00, closingBalance: null, status: 'Open', cashSales: 65.00, upiSales: 615.00, cardSales: 0.00, totalSales: 680.00, notes: 'Regular shift' }
  ];

  const initialPatientReturns = [
    { id: 'PRET-001', date: '2026-06-11 03:00 PM', billId: 'BILL-10028', patientName: 'Priya Singh', medicineName: 'Amoxicillin 500mg', returnQty: 2, refundAmount: 149.60, reason: 'Medicine not required after doctor review', processedBy: 'Billing Staff' }
  ];

  const initialSupplierReturns = [
    { id: 'SRET-001', date: '2026-06-09 10:00 AM', supplierId: 2, supplierName: 'Biocare Pharma Distributors', medicineId: 3, medicineName: 'Amoxicillin 500mg', returnQty: 20, reason: 'Near expiry batch', creditAmount: 1360.00, status: 'Accepted', processedBy: 'Purchase Manager' }
  ];

  const initialExpiryAlerts = [
    { id: 'EXP-ALERT-001', batchId: 1, batchNumber: 'B-CALP42', medicineId: 1, medicineName: 'Calpol 650mg', expiryDate: '2026-06-24', daysLeft: 8, alertTier: 'Critical', action: 'Active', createdAt: '2026-06-16' },
    { id: 'EXP-ALERT-002', batchId: 5, batchNumber: 'B-COV551', medicineId: 5, medicineName: 'Covishield Vaccine', expiryDate: '2026-07-01', daysLeft: 15, alertTier: 'Critical', action: 'Active', createdAt: '2026-06-16' }
  ];

  const initialDispensingLogs = [
    { id: 'DISP-001', date: '2026-06-11 02:00 PM', prescriptionId: 'RX-9842', patientName: 'David Miller', medicineId: 3, medicineName: 'Amoxicillin 500mg', batchId: 4, batchNumber: 'B-AMX99', qty: 15, dispensedBy: 'Pharmacist', fefoApplied: true }
  ];

  // ─────────────────────────────────────────────────────────────────────────
  // REACTIVE STATE — each persists to localStorage
  // ─────────────────────────────────────────────────────────────────────────

  // ── MULTI-OUTLET SEED DATA ───────────────────────────────────────────────
  const initialOutletStocks = [
    // Main Pharmacy Branch
    { outlet: 'Main Pharmacy Branch', medicineId: 1, stock: 150, rack: 'A1' },
    { outlet: 'Main Pharmacy Branch', medicineId: 2, stock: 15, rack: 'Cold-1' },
    { outlet: 'Main Pharmacy Branch', medicineId: 3, stock: 8, rack: 'A2' },
    { outlet: 'Main Pharmacy Branch', medicineId: 4, stock: 0, rack: 'B1' },
    { outlet: 'Main Pharmacy Branch', medicineId: 5, stock: 45, rack: 'Cold-2' },
    { outlet: 'Main Pharmacy Branch', medicineId: 6, stock: 200, rack: 'A3' },
    { outlet: 'Main Pharmacy Branch', medicineId: 7, stock: 120, rack: 'B2' },

    // Emergency Care Pharmacy
    { outlet: 'Emergency Care Pharmacy', medicineId: 1, stock: 40, rack: 'A1' },
    { outlet: 'Emergency Care Pharmacy', medicineId: 2, stock: 5, rack: 'Cold-1' },
    { outlet: 'Emergency Care Pharmacy', medicineId: 3, stock: 12, rack: 'A2' },
    { outlet: 'Emergency Care Pharmacy', medicineId: 4, stock: 0, rack: 'B1' },
    { outlet: 'Emergency Care Pharmacy', medicineId: 5, stock: 10, rack: 'Cold-2' },
    { outlet: 'Emergency Care Pharmacy', medicineId: 6, stock: 50, rack: 'A3' },
    { outlet: 'Emergency Care Pharmacy', medicineId: 7, stock: 30, rack: 'B2' },

    // Annex Ward Pharmacy
    { outlet: 'Annex Ward Pharmacy', medicineId: 1, stock: 15, rack: 'A1' },
    { outlet: 'Annex Ward Pharmacy', medicineId: 2, stock: 2, rack: 'Cold-1' },
    { outlet: 'Annex Ward Pharmacy', medicineId: 3, stock: 0, rack: 'A2' },
    { outlet: 'Annex Ward Pharmacy', medicineId: 4, stock: 0, rack: 'B1' },
    { outlet: 'Annex Ward Pharmacy', medicineId: 5, stock: 5, rack: 'Cold-2' },
    { outlet: 'Annex Ward Pharmacy', medicineId: 6, stock: 20, rack: 'A3' },
    { outlet: 'Annex Ward Pharmacy', medicineId: 7, stock: 15, rack: 'B2' }
  ];

  // ── TOPOLOGY & MULTI-TENANCY STATES ──────────────────────────────────────
  const [erpTopology, setErpTopology] = useState(() => localStorage.getItem('db_erp_topology') || 'MultiplePharmacies_OneWarehouse');
  const [selectedOutlet, setSelectedOutlet] = useState(() => localStorage.getItem('db_selected_outlet') || 'Main Pharmacy Branch');
  const [selectedWarehouse, setSelectedWarehouse] = useState(() => localStorage.getItem('db_selected_warehouse') || 'Central Warehouse A');

  const [outletStocks, setOutletStocks] = useState(() => {
    const saved = localStorage.getItem('db_outlet_stocks');
    if (saved) return JSON.parse(saved);
    
    // Backward compatibility: load from db_medicines if exists
    const savedMeds = localStorage.getItem('db_medicines');
    if (savedMeds) {
      const medsArray = JSON.parse(savedMeds);
      const compatibilityStocks = [];
      medsArray.forEach(m => {
        compatibilityStocks.push({ outlet: 'Main Pharmacy Branch', medicineId: m.id, stock: m.stock || 0, rack: m.rack || 'A1' });
        compatibilityStocks.push({ outlet: 'Emergency Care Pharmacy', medicineId: m.id, stock: Math.floor((m.stock || 0) * 0.3), rack: m.rack || 'A1' });
        compatibilityStocks.push({ outlet: 'Annex Ward Pharmacy', medicineId: m.id, stock: Math.floor((m.stock || 0) * 0.1), rack: m.rack || 'A1' });
      });
      return compatibilityStocks;
    }
    return initialOutletStocks;
  });

  const [medicinesList, setMedicinesList] = useState(() => {
    const saved = localStorage.getItem('db_medicines_list');
    let loaded = null;
    if (saved) {
      try {
        loaded = JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    if (!loaded) {
      const savedMeds = localStorage.getItem('db_medicines');
      if (savedMeds) {
        try {
          loaded = JSON.parse(savedMeds);
        } catch (e) {
          console.error(e);
        }
      }
    }
    
    if (loaded && loaded.length > 0) {
      return loaded.map(item => {
        const initial = initialMedicines.find(m => m.id === item.id);
        return {
          ...item,
          description: item.description || (initial ? initial.description : '')
        };
      });
    }
    return initialMedicines;
  });

  // Derived medicines state based on active outlet
  const medicines = React.useMemo(() => {
    return medicinesList.map(m => {
      const os = outletStocks.find(o => o.outlet === selectedOutlet && o.medicineId === m.id);
      return {
        ...m,
        stock: os ? os.stock : 0,
        rack: os ? os.rack : m.rack
      };
    });
  }, [medicinesList, outletStocks, selectedOutlet]);

  const setMedicines = (updater) => {
    let nextMeds;
    if (typeof updater === 'function') {
      nextMeds = updater(medicines);
    } else {
      nextMeds = updater;
    }

    // Update medicinesList metadata
    const newMedsList = nextMeds.map(m => {
      const { stock, rack, ...rest } = m;
      const original = medicinesList.find(o => o.id === m.id);
      return {
        ...rest,
        rack: original ? original.rack : rack
      };
    });
    setMedicinesList(newMedsList);

    // Update outlet-specific stocks for current active outlet
    setOutletStocks(prev => {
      let updated = [...prev];
      nextMeds.forEach(m => {
        const idx = updated.findIndex(o => o.outlet === selectedOutlet && o.medicineId === m.id);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            stock: m.stock,
            rack: m.rack
          };
        } else {
          updated.push({
            outlet: selectedOutlet,
            medicineId: m.id,
            stock: m.stock,
            rack: m.rack
          });
        }
      });

      // Ensure other outlets have records too
      const allOutlets = ['Main Pharmacy Branch', 'Emergency Care Pharmacy', 'Annex Ward Pharmacy'];
      allOutlets.forEach(outName => {
        nextMeds.forEach(m => {
          const exists = updated.some(o => o.outlet === outName && o.medicineId === m.id);
          if (!exists) {
            updated.push({
              outlet: outName,
              medicineId: m.id,
              stock: 0,
              rack: m.rack
            });
          }
        });
      });

      return updated;
    });
  };

  const warehouses = ['Central Warehouse A', 'Secondary Warehouse B'];

  const [medicineCategories, setMedicineCategories] = useState(() => JSON.parse(localStorage.getItem('db_med_categories')) || initialMedicineCategories);
  const [manufacturers, setManufacturers] = useState(() => JSON.parse(localStorage.getItem('db_manufacturers')) || initialManufacturers);
  const [batches, setBatches] = useState(() => JSON.parse(localStorage.getItem('db_batches')) || initialBatches);
  const [racks, setRacks] = useState(() => {
    const saved = localStorage.getItem('db_racks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          return parsed.map(item => {
            const initial = initialRacks.find(r => r.id === item.id);
            return {
              ...item,
              mainRack: item.mainRack || (initial ? initial.mainRack : item.id.substring(0, 1)),
              slot: item.slot || (initial ? initial.slot : item.id.substring(1)),
              targetSymptom: item.targetSymptom || (initial ? initial.targetSymptom : 'General')
            };
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
    return initialRacks;
  });
  const [medicineLocations, setMedicineLocations] = useState(() => JSON.parse(localStorage.getItem('db_med_locations')) || initialMedicineLocations);
  
  const [warehouseStock, setWarehouseStock] = useState(() => {
    const saved = localStorage.getItem('db_warehouse');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(item => ({
        ...item,
        warehouseName: item.warehouseName || 'Central Warehouse A'
      }));
    }
    return initialWarehouseStock;
  });

  const [stockTransfers, setStockTransfers] = useState(() => JSON.parse(localStorage.getItem('db_stock_transfers')) || initialStockTransfers);
  const [suppliers, setSuppliers] = useState(() => JSON.parse(localStorage.getItem('db_suppliers')) || initialSuppliers);
  const [purchaseRequests, setPurchaseRequests] = useState(() => JSON.parse(localStorage.getItem('db_purchase_requests')) || initialPurchaseRequests);
  const [purchaseOrders, setPurchaseOrders] = useState(() => JSON.parse(localStorage.getItem('db_po')) || initialPurchaseOrders);
  const [goodsReceipts, setGoodsReceipts] = useState(() => JSON.parse(localStorage.getItem('db_grn')) || initialGoodsReceipts);
  const [prescriptions, setPrescriptions] = useState(() => JSON.parse(localStorage.getItem('db_prescriptions')) || initialPrescriptions);
  const [salesHistory, setSalesHistory] = useState(() => JSON.parse(localStorage.getItem('db_sales')) || initialSalesHistory);
  const [inventoryLogs, setInventoryLogs] = useState(() => JSON.parse(localStorage.getItem('db_logs')) || initialInventoryLogs);
  const [notifications, setNotifications] = useState(() => JSON.parse(localStorage.getItem('db_notifications')) || initialNotifications);
  const [customers, setCustomers] = useState(() => JSON.parse(localStorage.getItem('db_customers')) || initialCustomers);
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem('db_expenses')) || initialExpenses);
  const [auditLogs, setAuditLogs] = useState(() => JSON.parse(localStorage.getItem('db_audit')) || initialAuditLogs);
  const [supplierInvoices, setSupplierInvoices] = useState(() => JSON.parse(localStorage.getItem('db_sup_invoices')) || initialSupplierInvoices);
  const [supplierPayments, setSupplierPayments] = useState(() => JSON.parse(localStorage.getItem('db_sup_payments')) || initialSupplierPayments);
  const [supplierLedger, setSupplierLedger] = useState(() => JSON.parse(localStorage.getItem('db_sup_ledger')) || initialSupplierLedger);
  const [cashRegister, setCashRegister] = useState(() => JSON.parse(localStorage.getItem('db_cash_register')) || initialCashRegister);
  const [patientReturns, setPatientReturns] = useState(() => JSON.parse(localStorage.getItem('db_patient_returns')) || initialPatientReturns);
  const [supplierReturns, setSupplierReturns] = useState(() => JSON.parse(localStorage.getItem('db_supplier_returns')) || initialSupplierReturns);
  const [expiryAlerts, setExpiryAlerts] = useState(() => JSON.parse(localStorage.getItem('db_expiry_alerts')) || initialExpiryAlerts);
  const [dispensingLogs, setDispensingLogs] = useState(() => JSON.parse(localStorage.getItem('db_dispensing_logs')) || initialDispensingLogs);

  const [currentTemp, setCurrentTemp] = useState(4.2);
  const [tempLogs, setTempLogs] = useState([
    { time: '10:00 AM', temp: 4.1, status: 'Normal' },
    { time: '09:00 AM', temp: 4.3, status: 'Normal' },
    { time: '08:00 AM', temp: 4.2, status: 'Normal' },
    { time: '07:00 AM', temp: 4.0, status: 'Normal' }
  ]);

  // ─────────────────────────────────────────────────────────────────────────
  // SYNC TO LOCALSTORAGE
  // ─────────────────────────────────────────────────────────────────────────

  useEffect(() => { localStorage.setItem('db_erp_topology', erpTopology); }, [erpTopology]);
  useEffect(() => { localStorage.setItem('db_selected_outlet', selectedOutlet); }, [selectedOutlet]);
  useEffect(() => { localStorage.setItem('db_selected_warehouse', selectedWarehouse); }, [selectedWarehouse]);
  useEffect(() => { localStorage.setItem('db_outlet_stocks', JSON.stringify(outletStocks)); }, [outletStocks]);

  useEffect(() => { localStorage.setItem('db_med_categories', JSON.stringify(medicineCategories)); }, [medicineCategories]);
  useEffect(() => { localStorage.setItem('db_manufacturers', JSON.stringify(manufacturers)); }, [manufacturers]);
  useEffect(() => { localStorage.setItem('db_medicines', JSON.stringify(medicines)); }, [medicines]);
  useEffect(() => { localStorage.setItem('db_batches', JSON.stringify(batches)); }, [batches]);
  useEffect(() => { localStorage.setItem('db_racks', JSON.stringify(racks)); }, [racks]);
  useEffect(() => { localStorage.setItem('db_med_locations', JSON.stringify(medicineLocations)); }, [medicineLocations]);
  useEffect(() => { localStorage.setItem('db_warehouse', JSON.stringify(warehouseStock)); }, [warehouseStock]);
  useEffect(() => { localStorage.setItem('db_stock_transfers', JSON.stringify(stockTransfers)); }, [stockTransfers]);
  useEffect(() => { localStorage.setItem('db_suppliers', JSON.stringify(suppliers)); }, [suppliers]);
  useEffect(() => { localStorage.setItem('db_purchase_requests', JSON.stringify(purchaseRequests)); }, [purchaseRequests]);
  useEffect(() => { localStorage.setItem('db_po', JSON.stringify(purchaseOrders)); }, [purchaseOrders]);
  useEffect(() => { localStorage.setItem('db_grn', JSON.stringify(goodsReceipts)); }, [goodsReceipts]);
  useEffect(() => { localStorage.setItem('db_prescriptions', JSON.stringify(prescriptions)); }, [prescriptions]);
  useEffect(() => { localStorage.setItem('db_sales', JSON.stringify(salesHistory)); }, [salesHistory]);
  useEffect(() => { localStorage.setItem('db_logs', JSON.stringify(inventoryLogs)); }, [inventoryLogs]);
  useEffect(() => { localStorage.setItem('db_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('db_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('db_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('db_audit', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('db_sup_invoices', JSON.stringify(supplierInvoices)); }, [supplierInvoices]);
  useEffect(() => { localStorage.setItem('db_sup_payments', JSON.stringify(supplierPayments)); }, [supplierPayments]);
  useEffect(() => { localStorage.setItem('db_sup_ledger', JSON.stringify(supplierLedger)); }, [supplierLedger]);
  useEffect(() => { localStorage.setItem('db_cash_register', JSON.stringify(cashRegister)); }, [cashRegister]);
  useEffect(() => { localStorage.setItem('db_patient_returns', JSON.stringify(patientReturns)); }, [patientReturns]);
  useEffect(() => { localStorage.setItem('db_supplier_returns', JSON.stringify(supplierReturns)); }, [supplierReturns]);
  useEffect(() => { localStorage.setItem('db_expiry_alerts', JSON.stringify(expiryAlerts)); }, [expiryAlerts]);
  useEffect(() => { localStorage.setItem('db_dispensing_logs', JSON.stringify(dispensingLogs)); }, [dispensingLogs]);

  return (
    <DBContext.Provider value={{
      // Topology Config
      erpTopology, setErpTopology,
      selectedOutlet, setSelectedOutlet,
      selectedWarehouse, setSelectedWarehouse,
      warehouses,
      outletStocks, setOutletStocks,
      // Master Data
      medicineCategories, setMedicineCategories,
      manufacturers, setManufacturers,
      medicines, setMedicines,
      batches, setBatches,
      racks, setRacks,
      medicineLocations, setMedicineLocations,
      // Warehouse
      warehouseStock, setWarehouseStock,
      stockTransfers, setStockTransfers,
      // Suppliers & Procurement
      suppliers, setSuppliers,
      purchaseRequests, setPurchaseRequests,
      purchaseOrders, setPurchaseOrders,
      goodsReceipts, setGoodsReceipts,
      // Clinical
      prescriptions, setPrescriptions,
      dispensingLogs, setDispensingLogs,
      // Billing & Payments
      salesHistory, setSalesHistory,
      cashRegister, setCashRegister,
      // Returns
      patientReturns, setPatientReturns,
      supplierReturns, setSupplierReturns,
      // Inventory & Alerts
      inventoryLogs, setInventoryLogs,
      expiryAlerts, setExpiryAlerts,
      notifications, setNotifications,
      // Customers & Finance
      customers, setCustomers,
      expenses, setExpenses,
      auditLogs, setAuditLogs,
      // Supplier Finance
      supplierInvoices, setSupplierInvoices,
      supplierPayments, setSupplierPayments,
      supplierLedger, setSupplierLedger,
      // Cold Storage
      currentTemp, setCurrentTemp,
      tempLogs, setTempLogs
    }}>
      {children}
    </DBContext.Provider>
  );
}

export function useDB() {
  const context = useContext(DBContext);
  if (!context) {
    throw new Error('useDB must be used within a DBProvider');
  }
  return context;
}
