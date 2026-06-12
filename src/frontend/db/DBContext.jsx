import React, { createContext, useContext, useState, useEffect } from 'react';

const DBContext = createContext(null);

export function DBProvider({ children }) {
  // Initial Mock Database State
  const initialMedicines = [
    { id: 1, name: 'Calpol 650mg', generic: 'Paracetamol 650mg', brand: 'Calpol', sku: 'SKU-CAL-001', category: 'SETUP & STORAGE', manufacturer: 'GlaxoSmithKline', price: 32.50, stock: 150, minStock: 20, rack: 'A1', tempRequirement: 'Normal', activeBatches: 2, gstRate: 12, rxRequired: false },
    { id: 2, name: 'Insulin Glargine 100 IU/ml', generic: 'Insulin Glargine', brand: 'Lantus', sku: 'SKU-INS-002', category: 'SETUP & STORAGE', manufacturer: 'Sanofi', price: 420.00, stock: 15, minStock: 10, rack: 'Cold-1', tempRequirement: 'Cold', activeBatches: 1, gstRate: 5, rxRequired: true },
    { id: 3, name: 'Amoxicillin 500mg', generic: 'Amoxicillin Trihydrate', brand: 'Novamox', sku: 'SKU-AMX-003', category: 'SETUP & STORAGE', manufacturer: 'Alkem Labs', price: 85.00, stock: 8, minStock: 15, rack: 'A2', tempRequirement: 'Normal', activeBatches: 1, gstRate: 12, rxRequired: true },
    { id: 4, name: 'Lipitor 10mg', generic: 'Atorvastatin Calcium', brand: 'Lipitor', sku: 'SKU-LIP-004', category: 'SETUP & STORAGE', manufacturer: 'Pfizer', price: 115.00, stock: 0, minStock: 12, rack: 'B1', tempRequirement: 'Normal', activeBatches: 0, gstRate: 12, rxRequired: true },
    { id: 5, name: 'Covishield Vaccine', generic: 'ChAdOx1-S Recombinant', brand: 'Covishield', sku: 'SKU-COV-005', category: 'SETUP & STORAGE', manufacturer: 'Serum Institute', price: 780.00, stock: 45, minStock: 15, rack: 'Cold-2', tempRequirement: 'Cold', activeBatches: 2, gstRate: 5, rxRequired: true },
    { id: 6, name: 'Metformin 500mg', generic: 'Metformin Hydrochloride', brand: 'Glycomet', sku: 'SKU-MET-006', category: 'SETUP & STORAGE', manufacturer: 'USV Pharma', price: 18.00, stock: 200, minStock: 30, rack: 'A3', tempRequirement: 'Normal', activeBatches: 1, gstRate: 12, rxRequired: false },
    { id: 7, name: 'Pantocid 40mg', generic: 'Pantoprazole Sodium', brand: 'Pantocid', sku: 'SKU-PAN-007', category: 'SETUP & STORAGE', manufacturer: 'Sun Pharma', price: 65.00, stock: 120, minStock: 25, rack: 'B2', tempRequirement: 'Normal', activeBatches: 2, gstRate: 12, rxRequired: false }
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
    { id: 'A1', category: 'Analgesics', capacity: 150, currentUsage: 150, status: 'Full' },
    { id: 'A2', category: 'Antibiotics', capacity: 100, currentUsage: 8, status: 'Active' },
    { id: 'A3', category: 'Anti-diabetic', capacity: 250, currentUsage: 200, status: 'Active' },
    { id: 'B1', category: 'Cardiovascular', capacity: 120, currentUsage: 0, status: 'Active' },
    { id: 'B2', category: 'Antacids', capacity: 150, currentUsage: 120, status: 'Active' },
    { id: 'Cold-1', category: 'Insulins (Freezer)', capacity: 50, currentUsage: 15, status: 'Active' },
    { id: 'Cold-2', category: 'Vaccines (Freezer)', capacity: 50, currentUsage: 45, status: 'Active' }
  ];

  const initialWarehouseStock = [
    { medicineId: 1, name: 'Calpol 650mg', qty: 250, location: 'W-Row-4-Bin-A' },
    { medicineId: 2, name: 'Insulin Glargine', qty: 50, location: 'W-Cold-Freezer-B' },
    { medicineId: 3, name: 'Amoxicillin 500mg', qty: 100, location: 'W-Row-2-Bin-C' },
    { medicineId: 6, name: 'Metformin 500mg', qty: 400, location: 'W-Row-3-Bin-B' }
  ];

  const initialSuppliers = [
    { id: 1, name: 'Apex Medical Supplies', contact: 'John Carter', phone: '+91 98765 43210', email: 'orders@apexmed.com', paymentStatus: 'Paid', returnsCount: 2, balanceDue: 0.00 },
    { id: 2, name: 'Biocare Pharma Distributors', contact: 'Sarah Jenkins', phone: '+91 99887 76655', email: 'billing@biocare.com', paymentStatus: 'Credit', returnsCount: 5, balanceDue: 4500.00 },
    { id: 3, name: 'Universal Healthcare Ltd', contact: 'Robert Downey', phone: '+91 88776 65544', email: 'sales@universalhealth.com', paymentStatus: 'Pending', returnsCount: 0, balanceDue: 12400.00 }
  ];

  const initialPurchaseOrders = [
    { id: 'PO-2026-001', supplier: 'Apex Medical Supplies', date: '2026-06-01', total: 12450.00, status: 'Approved' },
    { id: 'PO-2026-002', supplier: 'Biocare Pharma Distributors', date: '2026-06-05', total: 8500.00, status: 'Goods Received' },
    { id: 'PO-2026-003', supplier: 'Universal Healthcare Ltd', date: '2026-06-11', total: 19800.00, status: 'Pending Approval' }
  ];

  const initialPrescriptions = [
    { id: 'RX-9844', patient: 'Anand Kumar', doctor: 'Dr. S. Sharma (Cardiology)', date: '2026-06-12', items: [{ name: 'Lipitor 10mg', qty: 10, note: 'Daily 1 after dinner' }, { name: 'Calpol 650mg', qty: 5, note: 'SOS' }], status: 'Pending' },
    { id: 'RX-9845', patient: 'Meera Nair', doctor: 'Dr. V. Menon (Endocrinology)', date: '2026-06-12', items: [{ name: 'Metformin 500mg', qty: 30, note: 'Twice daily with meals' }, { name: 'Insulin Glargine', qty: 1, note: '10 units daily before breakfast' }], status: 'Pending' },
    { id: 'RX-9842', patient: 'David Miller', doctor: 'Dr. G. Roy (General)', date: '2026-06-11', items: [{ name: 'Amoxicillin 500mg', qty: 15, note: 'Thrice daily for 5 days' }], status: 'Dispensed' }
  ];

  const initialSalesHistory = [
    { 
      id: 'BILL-10029', 
      date: '2026-06-12 09:30 AM', 
      patient: 'Rohan Sharma', 
      total: 420.00, 
      gst: 45.00, 
      paymentMethod: 'UPI', 
      status: 'Paid',
      items: [{ name: 'Insulin Glargine 100 IU/ml', qty: 1, price: 420.00, gstRate: 5, total: 420.00 }]
    },
    { 
      id: 'BILL-10030', 
      date: '2026-06-12 10:15 AM', 
      patient: 'Grace Taylor', 
      total: 65.00, 
      gst: 7.20, 
      paymentMethod: 'Cash', 
      status: 'Paid',
      items: [{ name: 'Pantocid 40mg', qty: 1, price: 65.00, gstRate: 12, total: 65.00 }]
    },
    { 
      id: 'BILL-10031', 
      date: '2026-06-12 10:30 AM', 
      patient: 'Aarav Patel', 
      total: 195.00, 
      gst: 21.00, 
      paymentMethod: 'Mixed (Cash/UPI)', 
      status: 'Paid',
      items: [{ name: 'Calpol 650mg', qty: 6, price: 32.50, gstRate: 12, total: 195.00 }]
    }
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
    { id: 'INV-SUP-901', supplierId: 2, date: '2026-06-10 11:00 AM', invoiceNumber: 'AP-4491', amount: 4500.00, remarks: 'Acquired 50 Novamox strips', status: 'Unpaid' },
    { id: 'INV-SUP-902', supplierId: 3, date: '2026-06-11 03:30 PM', invoiceNumber: 'UN-8822', amount: 12400.00, remarks: 'Acquired 10 Lantus boxes', status: 'Unpaid' }
  ];

  const initialSupplierPayments = [
    { id: 'PAY-SUP-101', supplierId: 1, date: '2026-06-05 10:15 AM', referenceNumber: 'TXN-98442', amount: 6500.00, remarks: 'Clearing previous delivery invoice', method: 'Bank Transfer' }
  ];

  const initialSupplierLedger = [
    { id: 'LDG-001', date: '2026-06-05 10:15 AM', supplierId: 1, type: 'Payment', amount: 6500.00, remarks: 'Settled invoice TXN-98442' },
    { id: 'LDG-002', date: '2026-06-10 11:00 AM', supplierId: 2, type: 'Invoice', amount: 4500.00, remarks: 'Supplier invoice AP-4491 generated' },
    { id: 'LDG-003', date: '2026-06-11 03:30 PM', supplierId: 3, type: 'Invoice', amount: 12400.00, remarks: 'Supplier invoice UN-8822 generated' }
  ];

  const initialManufacturers = [
    { id: 1, name: 'GlaxoSmithKline', contact: 'GSK India Ltd', email: 'gsk@gsk.com', status: 'Active' },
    { id: 2, name: 'Sanofi', contact: 'Sanofi Aventis', email: 'sanofi@sanofi.com', status: 'Active' },
    { id: 3, name: 'Alkem Labs', contact: 'Alkem Laboratories', email: 'alkem@alkem.com', status: 'Active' },
    { id: 4, name: 'Pfizer', contact: 'Pfizer India', email: 'pfizer@pfizer.com', status: 'Active' },
    { id: 5, name: 'Serum Institute', contact: 'SII Pune', email: 'serum@serum.com', status: 'Active' }
  ];

  const initialCategories = [
    { id: 1, name: 'Analgesic', desc: 'Pain relief and anti-inflammatory', status: 'Active' },
    { id: 2, name: 'Anti-diabetic', desc: 'Insulins and blood glucose regulators', status: 'Active' },
    { id: 3, name: 'Antibiotic', desc: 'Fights bacterial infections', status: 'Active' },
    { id: 4, name: 'Cardiovascular', desc: 'Heart and blood pressure control', status: 'Active' },
    { id: 5, name: 'Vaccine', desc: 'Immunization and biologicals', status: 'Active' },
    { id: 6, name: 'Antacid', desc: 'Stomach and acidity regulators', status: 'Active' }
  ];

  // States
  const [medicines, setMedicines] = useState(() => JSON.parse(localStorage.getItem('db_medicines')) || initialMedicines);
  const [batches, setBatches] = useState(() => JSON.parse(localStorage.getItem('db_batches')) || initialBatches);
  const [racks, setRacks] = useState(() => JSON.parse(localStorage.getItem('db_racks')) || initialRacks);
  const [warehouseStock, setWarehouseStock] = useState(() => JSON.parse(localStorage.getItem('db_warehouse')) || initialWarehouseStock);
  const [suppliers, setSuppliers] = useState(() => JSON.parse(localStorage.getItem('db_suppliers')) || initialSuppliers);
  const [purchaseOrders, setPurchaseOrders] = useState(() => JSON.parse(localStorage.getItem('db_po')) || initialPurchaseOrders);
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

  const [manufacturers, setManufacturers] = useState(() => JSON.parse(localStorage.getItem('db_manufacturers')) || initialManufacturers);
  const [medicineCategories, setMedicineCategories] = useState(() => JSON.parse(localStorage.getItem('db_med_categories')) || initialCategories);

  const [currentTemp, setCurrentTemp] = useState(4.2);
  const [tempLogs, setTempLogs] = useState([
    { time: '10:00 AM', temp: 4.1, status: 'Normal' },
    { time: '09:00 AM', temp: 4.3, status: 'Normal' },
    { time: '08:00 AM', temp: 4.2, status: 'Normal' },
    { time: '07:00 AM', temp: 4.0, status: 'Normal' }
  ]);

  // Sync to localStorage
  useEffect(() => { localStorage.setItem('db_medicines', JSON.stringify(medicines)); }, [medicines]);
  useEffect(() => { localStorage.setItem('db_batches', JSON.stringify(batches)); }, [batches]);
  useEffect(() => { localStorage.setItem('db_racks', JSON.stringify(racks)); }, [racks]);
  useEffect(() => { localStorage.setItem('db_warehouse', JSON.stringify(warehouseStock)); }, [warehouseStock]);
  useEffect(() => { localStorage.setItem('db_suppliers', JSON.stringify(suppliers)); }, [suppliers]);
  useEffect(() => { localStorage.setItem('db_po', JSON.stringify(purchaseOrders)); }, [purchaseOrders]);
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

  useEffect(() => { localStorage.setItem('db_manufacturers', JSON.stringify(manufacturers)); }, [manufacturers]);
  useEffect(() => { localStorage.setItem('db_med_categories', JSON.stringify(medicineCategories)); }, [medicineCategories]);

  return (
    <DBContext.Provider value={{
      medicines, setMedicines,
      batches, setBatches,
      racks, setRacks,
      warehouseStock, setWarehouseStock,
      suppliers, setSuppliers,
      purchaseOrders, setPurchaseOrders,
      prescriptions, setPrescriptions,
      salesHistory, setSalesHistory,
      inventoryLogs, setInventoryLogs,
      currentTemp, setCurrentTemp,
      tempLogs, setTempLogs,
      notifications, setNotifications,
      customers, setCustomers,
      expenses, setExpenses,
      auditLogs, setAuditLogs,
      supplierInvoices, setSupplierInvoices,
      supplierPayments, setSupplierPayments,
      supplierLedger, setSupplierLedger,
      manufacturers, setManufacturers,
      medicineCategories, setMedicineCategories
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
