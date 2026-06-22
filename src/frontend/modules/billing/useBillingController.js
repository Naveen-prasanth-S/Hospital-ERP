import { useState, useEffect } from 'react';
import { useDB } from '../../db/DBContext';
import axios from 'axios';

export function useBillingController(role) {
  const {
    medicines,
    setMedicines,
    salesHistory,
    setSalesHistory,
    customers,
    setCustomers,
    auditLogs,
    setAuditLogs,
    patientReturns,
    setPatientReturns,
    inventoryLogs,
    setInventoryLogs,
    batches
  } = useDB();

  // POS views: 'new-bill' | 'queue' | 'paid-bills' | 'cancelled-bills'
  const [viewState, setViewState] = useState('new-bill');

  // Form Fields
  const [billId, setBillId] = useState('');
  const [billDate, setBillDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [customerType, setCustomerType] = useState('Walk-in'); // Walk-in / Normal / VIP / Staff / Insurance
  const [doctorName, setDoctorName] = useState('');
  const [prescriptionNumber, setPrescriptionNumber] = useState('');
  const [billType, setBillType] = useState('Normal'); // Normal / Emergency / OP / IP
  const [paymentStatus, setPaymentStatus] = useState('Pending'); // Pending / Paid / Partially Paid / Cancelled

  // Billing Visual Workflow Phase (Stepper)
  const [currentStep, setCurrentStep] = useState(1);

  // Cart and Search
  const [billingCart, setBillingCart] = useState([]);
  const [billingMedId, setBillingMedId] = useState('');
  const [billingQty, setBillingQty] = useState('1');
  const [billingUnit, setBillingUnit] = useState('Tablet'); // Default selling unit
  
  // UOM Specs for conversion
  const [piecesPerBox, setPiecesPerBox] = useState(100);
  const [piecesPerStrip, setPiecesPerStrip] = useState(10);

  // Intermediate search state
  const [medSearch, setMedSearch] = useState('');

  // Split Payment fields
  const [payCash, setPayCash] = useState('');
  const [payUPI, setPayUPI] = useState('');
  const [payGPay, setPayGPay] = useState('');
  const [payCard, setPayCard] = useState('');
  const [payPhonePe, setPayPhonePe] = useState('');
  const [payDebitCard, setPayDebitCard] = useState('');
  const [payInsurance, setPayInsurance] = useState('');
  
  // Modals & inputs
  const [checkoutModal, setCheckoutModal] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReasonInput, setCancelReasonInput] = useState('');
  const [targetCancelQueueId, setTargetCancelQueueId] = useState(null);
  
  // Active bill for invoice printer
  const [printBillObj, setPrintBillObj] = useState(null);

  // Queues & Cancelled ledger saved in LocalStorage for persistency
  const [savedQueue, setSavedQueue] = useState(() => {
    const saved = localStorage.getItem('billing_saved_queue');
    return saved ? JSON.parse(saved) : [];
  });

  const [cancelledBills, setCancelledBills] = useState(() => {
    const saved = localStorage.getItem('billing_cancelled_bills');
    return saved ? JSON.parse(saved) : [];
  });

  // Keep LocalStorage in sync
  useEffect(() => {
    localStorage.setItem('billing_saved_queue', JSON.stringify(savedQueue));
  }, [savedQueue]);

  useEffect(() => {
    localStorage.setItem('billing_cancelled_bills', JSON.stringify(cancelledBills));
  }, [cancelledBills]);

  // Generate new Bill ID and Date
  const generateNewBill = (type = 'Normal') => {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    
    // Clear local storage draft so we start clean
    localStorage.removeItem('billing_active_draft');
    
    setBillId(`BILL-${randomNum}`);
    setBillDate(new Date().toLocaleString());
    setCustomerName('');
    setMobileNumber('');
    setCustomerType('Walk-in');
    setDoctorName('');
    setPrescriptionNumber('');
    setBillType(type);
    setPaymentStatus('Pending');
    setBillingCart([]);
    setBillingMedId('');
    setBillingQty('1');
    setBillingUnit('Tablet');
    setMedSearch('');
    setPiecesPerBox(100);
    setPiecesPerStrip(10);
    setPayCash('');
    setPayUPI('');
    setPayGPay('');
    setPayCard('');
    setPayPhonePe('');
    setPayDebitCard('');
    setPayInsurance('');
    setCurrentStep(1);
  };

  // Run on first load - retrieve active draft if exists
  useEffect(() => {
    const savedDraft = localStorage.getItem('billing_active_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setBillId(draft.billId || '');
        setBillDate(draft.billDate || '');
        setCustomerName(draft.customerName || '');
        setMobileNumber(draft.mobileNumber || '');
        setCustomerType(draft.customerType || 'Walk-in');
        setDoctorName(draft.doctorName || '');
        setPrescriptionNumber(draft.prescriptionNumber || '');
        setBillType(draft.billType || 'Normal');
        setPaymentStatus(draft.paymentStatus || 'Pending');
        setBillingCart(draft.billingCart || []);
        setBillingUnit(draft.billingUnit || 'Tablet');
        setBillingMedId(draft.billingMedId || '');
        setBillingQty(draft.billingQty || '1');
        setMedSearch(draft.medSearch || '');
        setPiecesPerBox(draft.piecesPerBox || 100);
        setPiecesPerStrip(draft.piecesPerStrip || 10);
        setCurrentStep(draft.currentStep || 1);
      } catch (e) {
        console.error('Failed to parse active draft:', e);
        generateNewBill();
      }
    } else {
      generateNewBill();
    }
  }, []);

  // Save active draft to LocalStorage whenever key fields change
  useEffect(() => {
    if (billId) {
      const draft = {
        billId,
        billDate,
        customerName,
        mobileNumber,
        customerType,
        doctorName,
        prescriptionNumber,
        billType,
        paymentStatus,
        billingCart,
        billingUnit,
        billingMedId,
        billingQty,
        medSearch,
        piecesPerBox,
        piecesPerStrip,
        currentStep
      };
      localStorage.setItem('billing_active_draft', JSON.stringify(draft));
    }
  }, [
    billId, billDate, customerName, mobileNumber, customerType, doctorName,
    prescriptionNumber, billType, paymentStatus, billingCart, billingUnit,
    billingMedId, billingQty, medSearch, piecesPerBox, piecesPerStrip, currentStep
  ]);

  // Compute reserved stock for a specific medicine ID across the saved queue
  const getReservedStock = (medicineId) => {
    return savedQueue.reduce((sum, qBill) => {
      const item = qBill.items.find(i => i.medicineId === medicineId);
      return sum + (item ? item.totalPieces : 0);
    }, 0);
  };

  // Autocomplete choosing set fields
  useEffect(() => {
    if (billingMedId) {
      const med = medicines.find(m => String(m.id) === String(billingMedId));
      if (med) {
        // Preset suitable default selling unit and specs
        if (med.category === 'Vaccine' || med.category === 'Anti-diabetic') {
          setBillingUnit('Vial');
        } else if (med.category === 'Analgesic' || med.category === 'Antibiotic' || med.category === 'Cardiovascular' || med.category === 'Antacid') {
          setBillingUnit('Strip');
        } else {
          setBillingUnit('Tablet');
        }
        setPiecesPerBox(100);
        setPiecesPerStrip(15);
      }
    }
  }, [billingMedId, medicines]);

  // Barcode / SKU scan
  const handleBarcodeScan = (e) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    const med = medicines.find(m => m.sku.toLowerCase() === barcodeInput.trim().toLowerCase());
    if (!med) {
      alert(`No medicine matches SKU barcode "${barcodeInput}"`);
      return;
    }

    const reserved = getReservedStock(med.id);
    const available = med.stock - reserved;
    if (available < 1) {
      alert(`Medicine ${med.name} is out of stock (Available: 0, Reserved in Queue: ${reserved})`);
      return;
    }

    // Default barcode scan adds 1 Piece/Tablet
    const cartIndex = billingCart.findIndex(item => item.medicineId === med.id && item.sellingUnit === 'Tablet');
    if (cartIndex > -1) {
      const currentCartQty = billingCart[cartIndex].qty;
      if (available < currentCartQty + 1) {
        alert(`Insufficient stock! Total physical stock: ${med.stock}. Reserved: ${reserved}. Cart has: ${currentCartQty}`);
        return;
      }
      const updatedCart = [...billingCart];
      updatedCart[cartIndex].qty += 1;
      updatedCart[cartIndex].totalPieces += 1;
      updatedCart[cartIndex].total = updatedCart[cartIndex].qty * med.price;
      setBillingCart(updatedCart);
    } else {
      setBillingCart([...billingCart, {
        medicineId: med.id,
        name: med.name,
        generic: med.generic || 'N/A',
        batchNumber: 'B-SCAN',
        expiryDate: '2028-08-12',
        rack: med.rack || 'A1',
        stock: med.stock,
        unitType: 'Tablet',
        piecesPerBox: 100,
        piecesPerStrip: 10,
        sellingUnit: 'Tablet',
        qty: 1,
        totalPieces: 1,
        price: med.price, // price per tablet
        gstRate: med.gstRate || 12,
        discount: 0,
        total: med.price
      }]);
    }
    setBarcodeInput('');
    alert(`Scanned & added 1 Tablet of ${med.name}`);
  };

  // Add to cart with unit conversions
  const addToCart = () => {
    if (!billingMedId) return;
    const med = medicines.find(m => String(m.id) === String(billingMedId));
    if (!med) return;
    
    const qty = parseInt(billingQty);
    if (!qty || qty <= 0 || isNaN(qty)) {
      alert('Please type in a valid quantity.');
      return;
    }

    // Calculate total pieces to deduct
    let pieces = qty;
    if (billingUnit === 'Box') {
      pieces = qty * piecesPerBox;
    } else if (billingUnit === 'Strip') {
      pieces = qty * piecesPerStrip;
    }

    const reserved = getReservedStock(med.id);
    const available = med.stock - reserved;

    // Check if cart already has this item
    const existingIndex = billingCart.findIndex(
      item => item.medicineId === med.id && item.sellingUnit === billingUnit
    );

    let alreadyInCartPieces = 0;
    if (existingIndex > -1) {
      alreadyInCartPieces = billingCart[existingIndex].totalPieces;
    }

    if (available < pieces + alreadyInCartPieces) {
      alert(`Insufficient stock! Available: ${available} units. Reserved: ${reserved}. Cart has: ${alreadyInCartPieces} pieces.`);
      return;
    }

    // Determine unit price: if database price is base piece price
    let itemPrice = med.price;
    if (billingUnit === 'Box') {
      itemPrice = med.price * piecesPerBox;
    } else if (billingUnit === 'Strip') {
      itemPrice = med.price * piecesPerStrip;
    }

    const itemTotal = itemPrice * qty;

    if (existingIndex > -1) {
      const updatedCart = [...billingCart];
      updatedCart[existingIndex].qty += qty;
      updatedCart[existingIndex].totalPieces += pieces;
      updatedCart[existingIndex].total += itemTotal;
      setBillingCart(updatedCart);
    } else {
      // Find matching batch
      const medBatches = (batches || []).filter(b => String(b.medicineId) === String(med.id) && b.status === 'Active');
      const activeBatchObj = medBatches.length > 0 ? medBatches[0] : null;
      const defaultBatch = activeBatchObj ? activeBatchObj.batchNumber : 'B-GENERIC';
      const defaultExpiry = activeBatchObj ? activeBatchObj.expiryDate : '2028-09-01';

      setBillingCart([...billingCart, {
        medicineId: med.id,
        name: med.name,
        generic: med.generic || 'N/A',
        batchNumber: defaultBatch,
        expiryDate: defaultExpiry,
        rack: med.rack || 'A1',
        stock: med.stock,
        unitType: billingUnit,
        piecesPerBox,
        piecesPerStrip,
        sellingUnit: billingUnit,
        qty,
        totalPieces: pieces,
        price: itemPrice,
        gstRate: med.gstRate || 12,
        discount: 0,
        total: itemTotal
      }]);
    }

    setBillingQty('1');
    setBillingMedId('');
  };

  const removeFromCart = (index) => {
    setBillingCart(billingCart.filter((_, idx) => idx !== index));
  };

  // Cart Calculations
  const getSubtotal = () => billingCart.reduce((sum, item) => sum + item.total, 0);
  const getTaxAmount = () => {
    return billingCart.reduce((sum, item) => {
      const itemNet = item.total - (item.total * (item.discount || 0) / 100);
      return sum + (itemNet * (item.gstRate || 12) / 100);
    }, 0);
  };
  const getDiscountAmount = () => {
    return billingCart.reduce((sum, item) => {
      return sum + (item.total * (item.discount || 0) / 100);
    }, 0);
  };
  const getGrandTotal = () => getSubtotal() - getDiscountAmount() + getTaxAmount();

  // Split Payment Calculations
  const cashVal = parseFloat(payCash || 0);
  const upiVal = parseFloat(payUPI || 0);
  const gpayVal = parseFloat(payGPay || 0);
  const cardVal = parseFloat(payCard || 0);
  const phonepeVal = parseFloat(payPhonePe || 0);
  const debitVal = parseFloat(payDebitCard || 0);
  const insVal = parseFloat(payInsurance || 0);
  const paidSum = cashVal + upiVal + gpayVal + cardVal + phonepeVal + debitVal + insVal;
  const balance = Math.max(0, getGrandTotal() - paidSum);
  const change = paidSum > getGrandTotal() ? paidSum - getGrandTotal() : 0;

  // Hold current bill
  const holdCurrentBill = () => {
    if (billingCart.length === 0) {
      alert('Cart is empty. Nothing to hold.');
      return;
    }

    const queueId = `Q-${Date.now().toString().slice(-4)}`;
    const heldBill = {
      queueId,
      billId,
      customerName: customerName || 'Anonymous Customer',
      mobileNumber,
      doctorName,
      prescriptionNumber,
      billType,
      items: [...billingCart],
      draftTotalAmount: getGrandTotal(),
      createdTime: new Date().toLocaleString(),
      status: 'On Hold'
    };

    setSavedQueue([heldBill, ...savedQueue]);
    
    // Reset new bill
    generateNewBill();
    alert(`Bill successfully paused and saved to queue! Queue ID: ${queueId}`);
  };

  // Resume paused bill
  const resumeBill = (queueId) => {
    const bill = savedQueue.find(b => b.queueId === queueId);
    if (!bill) return;

    // Load back into form
    setBillId(bill.billId);
    setCustomerName(bill.customerName);
    setMobileNumber(bill.mobileNumber);
    setDoctorName(bill.doctorName);
    setPrescriptionNumber(bill.prescriptionNumber);
    setBillType(bill.billType);
    setBillingCart(bill.items);

    // Remove from queue
    setSavedQueue(savedQueue.filter(b => b.queueId !== queueId));
    setViewState('new-bill');
    alert(`Bill ${bill.billId} resumed successfully!`);
  };

  // Cancel bill inside queue
  const cancelQueueBill = (queueId, reason) => {
    const bill = savedQueue.find(b => b.queueId === queueId);
    if (!bill) return;

    const cancelledBillObj = {
      billId: bill.billId,
      customerName: bill.customerName,
      medicines: bill.items.map(i => `${i.name} (${i.qty} ${i.sellingUnit})`).join(', '),
      amount: bill.draftTotalAmount,
      cancelReason: reason || 'Patient walked away',
      cancelledBy: 'Admin',
      cancelledDateTime: new Date().toLocaleString()
    };

    setCancelledBills([cancelledBillObj, ...cancelledBills]);
    setSavedQueue(savedQueue.filter(b => b.queueId !== queueId));
    
    // Log in audit log
    setAuditLogs([
      {
        id: `LOG-CNC-${Date.now().toString().slice(-3)}`,
        timestamp: new Date().toLocaleString(),
        user: 'Admin',
        action: 'Bill Cancelled',
        details: `Cancelled queued draft bill ${bill.billId} for ${bill.customerName}. Reason: ${reason}`
      },
      ...auditLogs
    ]);

    alert(`Bill ${bill.billId} has been cancelled.`);
  };

  const deleteDraftBill = (queueId) => {
    if (window.confirm('Are you sure you want to permanently delete this draft bill?')) {
      setSavedQueue(savedQueue.filter(b => b.queueId !== queueId));
      alert('Draft deleted.');
    }
  };

  // Emergency Billing Trigger
  const startEmergencyBilling = () => {
    // If there are current items, auto-hold them
    if (billingCart.length > 0) {
      const queueId = `Q-AUTO-${Date.now().toString().slice(-3)}`;
      const heldBill = {
        queueId,
        billId,
        customerName: customerName || 'Auto-held Patient',
        mobileNumber,
        doctorName,
        prescriptionNumber,
        billType,
        items: [...billingCart],
        draftTotalAmount: getGrandTotal(),
        createdTime: new Date().toLocaleString(),
        status: 'On Hold'
      };
      setSavedQueue(prev => [heldBill, ...prev]);
      alert(`Active normal bill was automatically saved to the queue (Queue ID: ${queueId}) to handle emergency.`);
    }

    generateNewBill('Emergency');
    setViewState('new-bill');
    alert('🚨 Emergency Billing Mode Activated! Fast checkout enabled.');
  };

  // Checkout submission
  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    const total = getGrandTotal();
    
    if (paidSum <= 0) {
      alert('Please enter a payment amount.');
      return;
    }

    let status = 'Paid';
    if (paidSum < total) {
      status = 'Partially Paid';
    }

    // Deduct stock from medicines database list (Since payment completed/partially completed)
    const updatedMedicines = medicines.map(med => {
      // Find total pieces of this medicine in the cart
      const cartItems = billingCart.filter(c => c.medicineId === med.id);
      if (cartItems.length > 0) {
        const totalDeduction = cartItems.reduce((sum, item) => sum + item.totalPieces, 0);
        return { ...med, stock: Math.max(0, med.stock - totalDeduction) };
      }
      return med;
    });

    setMedicines(updatedMedicines);

    // Sync checkout stock deductions back to the database API
    const getAuthHeader = () => {
      const token = localStorage.getItem('pharmacy_token');
      return token ? { Authorization: `Bearer ${token}` } : {};
    };
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    billingCart.forEach(async (item) => {
      try {
        const med = medicines.find(m => m.id === item.medicineId);
        if (med) {
          const newStock = Math.max(0, med.stock - item.totalPieces);
          const payload = {
            medicineName: med.name,
            genericName: med.generic || med.name,
            brandName: med.brand || med.name,
            skuCode: med.sku,
            pricePerPiece: med.price,
            stockQuantity: newStock,
            reorderLevel: med.minStock || 10,
            shelfLocation: med.rack || 'A1',
            storageType: med.tempRequirement || 'Normal',
            taxPercentage: med.gstRate || 12,
            requiresDoctorSlip: !!med.rxRequired,
            categoryName: med.category,
            manufacturerName: med.manufacturer,
            companyName: med.medicineType || 'Tablet'
          };
          await axios.put(`${API_BASE_URL}/medicines/${med.id}`, payload, {
            headers: getAuthHeader()
          });
        }
      } catch (err) {
        console.error('Failed to sync stock with backend database on checkout:', err);
      }
    });

    const paymentModes = [];
    if (cashVal > 0) paymentModes.push(`Cash (₹${cashVal})`);
    if (upiVal > 0) paymentModes.push(`UPI (₹${upiVal})`);
    if (gpayVal > 0) paymentModes.push(`GPay (₹${gpayVal})`);
    if (cardVal > 0) paymentModes.push(`Credit Card (₹${cardVal})`);
    if (phonepeVal > 0) paymentModes.push(`PhonePe (₹${phonepeVal})`);
    if (debitVal > 0) paymentModes.push(`Debit Card (₹${debitVal})`);
    if (insVal > 0) paymentModes.push(`Insurance (₹${insVal})`);

    const newSale = {
      id: billId,
      date: new Date().toLocaleString(),
      patient: customerName || 'Walk-in Patient',
      mobile: mobileNumber || 'N/A',
      doctor: doctorName || 'N/A',
      prescription: prescriptionNumber || 'N/A',
      type: billType,
      total,
      gst: getTaxAmount(),
      discount: getDiscountAmount(),
      paymentMethod: paymentModes.join(' + '),
      status,
      paidAmount: paidSum,
      balanceAmount: balance,
      changeReturned: change,
      items: [...billingCart],
      createdBy: 'Admin',
      printedStatus: 'Printed'
    };

    setSalesHistory([newSale, ...salesHistory]);

    // Update customer ledger
    if (customerName.trim()) {
      const match = customerName.trim().toLowerCase();
      const existingCust = customers.find(c => c.name.toLowerCase() === match);
      if (existingCust) {
        const earnedPoints = Math.round(getSubtotal() * 0.05);
        setCustomers(customers.map(c => 
          c.id === existingCust.id 
            ? { 
                ...c, 
                loyaltyPoints: c.loyaltyPoints + earnedPoints,
                outstandingBalance: c.outstandingBalance + balance
              }
            : c
        ));
      }
    }

    // Add security audit log
    setAuditLogs([
      {
        id: `LOG-SL-${Date.now().toString().slice(-3)}`,
        timestamp: new Date().toLocaleString(),
        user: 'Admin',
        action: 'Invoice Created & Paid',
        details: `Saved ${billId} for ${customerName || 'Walk-in'}. Settled ₹${paidSum}. Balance: ₹${balance}. Created by Admin.`
      },
      ...auditLogs
    ]);

    setCheckoutModal(false);
    
    // Clear and prompt print
    setPrintBillObj(newSale);
    alert(`🎉 Invoice ${billId} saved and printed successfully!`);

    // Reset current bill
    generateNewBill();
  };

  // Print Invoice Builder
  const triggerPrintWindow = (billObj) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print this invoice.');
      return;
    }

    const items = billObj.items || [];
    const receiptHtml = `
      <html>
        <head>
          <title>Invoice - ${billObj.id}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #334155;
              margin: 0;
              padding: 20px;
              font-size: 11px;
            }
            .invoice-card {
              max-width: 580px;
              margin: 0 auto;
              border: 1px solid #cbd5e1;
              padding: 25px;
              border-radius: 8px;
              box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
            }
            .header {
              text-align: center;
              border-bottom: 2px dashed #cbd5e1;
              padding-bottom: 12px;
              margin-bottom: 15px;
            }
            .header h1 {
              font-size: 18px;
              font-weight: 800;
              color: #065f46;
              margin: 0 0 5px 0;
              text-transform: uppercase;
            }
            .header p {
              margin: 2px 0;
              color: #64748b;
            }
            .patient-meta {
              display: grid;
              grid-cols: 2;
              grid-template-columns: 1fr 1fr;
              gap: 8px;
              margin-bottom: 15px;
              font-size: 10px;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 10px;
            }
            .meta-column p {
              margin: 2px 0;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 15px;
            }
            .items-table th {
              border-bottom: 2px solid #94a3b8;
              padding: 6px 4px;
              font-size: 8px;
              font-weight: 700;
              text-transform: uppercase;
              color: #475569;
              text-align: left;
            }
            .items-table td {
              padding: 8px 4px;
              border-bottom: 1px solid #f1f5f9;
            }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .total-calc {
              float: right;
              width: 220px;
              margin-bottom: 20px;
              border-top: 1px solid #94a3b8;
              padding-top: 6px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              padding: 3px 0;
            }
            .total-row.grand {
              font-weight: 850;
              font-size: 13px;
              color: #065f46;
              border-top: 1px dashed #cbd5e1;
              padding-top: 6px;
              margin-top: 4px;
            }
            .footer {
              clear: both;
              text-align: center;
              border-top: 2px dashed #cbd5e1;
              padding-top: 12px;
              margin-top: 20px;
              color: #64748b;
            }
            .footer p { margin: 3px 0; }
            .signature {
              margin-top: 30px;
              display: flex;
              justify-content: space-between;
              font-size: 9px;
              font-weight: bold;
              color: #475569;
            }
            @media print {
              body { padding: 0; }
              .invoice-card { border: none; box-shadow: none; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-card">
            <div class="header">
              <h1>PulseNova Care Pharmacy</h1>
              <p>12/4 Medical Center Layout, Metro Station Road</p>
              <p>Phone: +91 98877 66554 | Email: pharmacy@pulsenova.com</p>
              <p><b>GSTIN:</b> 29AAFCP4829K1Z4 | <b>Drug License No:</b> KA-BLR-29452-DR</p>
            </div>

            <div class="patient-meta">
              <div class="meta-column">
                <p><b>Invoice No:</b> ${billObj.id}</p>
                <p><b>Date & Time:</b> ${billObj.date}</p>
                <p><b>Patient Name:</b> ${billObj.patient}</p>
                <p><b>Mobile Number:</b> ${billObj.mobile || 'N/A'}</p>
              </div>
              <div class="meta-column text-right">
                <p><b>Doctor Prescriber:</b> ${billObj.doctor || 'N/A'}</p>
                <p><b>Prescription No:</b> ${billObj.prescription || 'N/A'}</p>
                <p><b>Bill Type:</b> ${billObj.type || 'Normal'}</p>
                <p><b>Operator:</b> Admin</p>
              </div>
            </div>

            <table class="items-table">
              <thead>
                <tr>
                  <th style="width: 25px;">S.No</th>
                  <th>Medicine Name</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                  <th class="text-center">Qty</th>
                  <th class="text-center">Unit</th>
                  <th class="text-right">Price</th>
                  <th class="text-center">GST</th>
                  <th class="text-right">Amt</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((item, idx) => `
                  <tr>
                    <td class="text-center">${idx + 1}</td>
                    <td style="font-weight: bold; color: #1e293b;">${item.name}<br/><small style="font-weight: normal; color: #64748b;">${item.generic}</small></td>
                    <td>${item.batchNumber || 'N/A'}</td>
                    <td>${item.expiryDate || 'N/A'}</td>
                    <td class="text-center">${item.qty}</td>
                    <td class="text-center">${item.sellingUnit}</td>
                    <td class="text-right">₹${item.price.toFixed(2)}</td>
                    <td class="text-center">${item.gstRate}%</td>
                    <td class="text-right" style="font-weight: bold;">₹${item.total.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="total-calc">
              <div class="total-row">
                <span>Subtotal (Excl. GST):</span>
                <span>₹${(billObj.total - (billObj.gst || 0)).toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span>Total GST:</span>
                <span>₹${(billObj.gst || 0).toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span>Total Discount:</span>
                <span>- ₹${(billObj.discount || 0).toFixed(2)}</span>
              </div>
              <div class="total-row grand">
                <span>Net Payable:</span>
                <span>₹${billObj.total.toFixed(2)}</span>
              </div>
              <div class="total-row" style="margin-top: 6px; font-size: 9px; font-weight: bold; color: #475569;">
                <span>Modes:</span>
                <span>${billObj.paymentMethod}</span>
              </div>
              <div class="total-row" style="font-size: 9px;">
                <span>Paid Amount:</span>
                <span>₹${(billObj.paidAmount || billObj.total).toFixed(2)}</span>
              </div>
              <div class="total-row" style="font-size: 9px;">
                <span>Balance Due:</span>
                <span style="color: ${billObj.balanceAmount > 0 ? '#b91c1c' : '#475569'}; font-weight: bold;">₹${(billObj.balanceAmount || 0).toFixed(2)}</span>
              </div>
            </div>

            <div class="footer">
              <p><b>Thank you for choosing PulseNova Care Pharmacy!</b></p>
              <p>Return Policy: Defective or sealed medicine packages can be returned within 7 days with this bill.</p>
              <div class="signature">
                <span>Customer Signature</span>
                <span>Authorized Pharmacist (Admin)</span>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  };

  return {
    medSearch,
    setMedSearch,
    medicines,
    viewState,
    setViewState,
    billId,
    setBillId,
    billDate,
    customerName,
    setCustomerName,
    mobileNumber,
    setMobileNumber,
    doctorName,
    setDoctorName,
    prescriptionNumber,
    setPrescriptionNumber,
    billType,
    setBillType,
    paymentStatus,
    setPaymentStatus,
    billingCart,
    setBillingCart,
    billingMedId,
    setBillingMedId,
    billingQty,
    setBillingQty,
    billingUnit,
    setBillingUnit,
    piecesPerBox,
    setPiecesPerBox,
    piecesPerStrip,
    setPiecesPerStrip,
    payCash,
    setPayCash,
    payUPI,
    setPayUPI,
    payGPay,
    setPayGPay,
    payCard,
    setPayCard,
    checkoutModal,
    setCheckoutModal,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeScan,
    addToCart,
    removeFromCart,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getGrandTotal,
    holdCurrentBill,
    resumeBill,
    cancelQueueBill,
    deleteDraftBill,
    startEmergencyBilling,
    handleCheckoutSubmit,
    triggerPrintWindow,
    savedQueue,
    cancelledBills,
    salesHistory,
    paidSum,
    balance,
    change,
    printBillObj,
    setPrintBillObj,
    getReservedStock,
    cancelModalOpen,
    setCancelModalOpen,
    cancelReasonInput,
    setCancelReasonInput,
    targetCancelQueueId,
    setTargetCancelQueueId,
    customerType,
    setCustomerType,
    currentStep,
    setCurrentStep,
    payPhonePe,
    setPayPhonePe,
    payDebitCard,
    setPayDebitCard,
    payInsurance,
    setPayInsurance,
    patientReturns,
    setPatientReturns,
    handlePOSReturn: (billId, medId, qty, reason) => {
      const bill = salesHistory.find(s => s.id === billId);
      if (!bill) {
        alert("Selected bill not found!");
        return false;
      }
      const medicineItem = bill.items.find(i => String(i.medicineId) === String(medId) || i.name === medId);
      if (!medicineItem) {
        alert("Selected medicine not found in this bill!");
        return false;
      }
      if (qty <= 0 || qty > medicineItem.qty) {
        alert(`Invalid quantity! Max returnable is ${medicineItem.qty}`);
        return false;
      }

      const medPrice = medicineItem.price;
      const rawCost = medPrice * qty;
      const computedRefund = rawCost * 0.88; // 12% deduction

      const masterMed = medicines.find(m => String(m.id) === String(medicineItem.medicineId) || m.name === medicineItem.name);
      if (masterMed) {
        const piecesReturned = qty * (medicineItem.totalPieces / medicineItem.qty);
        const newStock = masterMed.stock + piecesReturned;
        setMedicines(medicines.map(m => m.id === masterMed.id ? { ...m, stock: newStock } : m));

        // Sync stock return back to the database API
        const getAuthHeader = () => {
          const token = localStorage.getItem('pharmacy_token');
          return token ? { Authorization: `Bearer ${token}` } : {};
        };
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

        try {
          const payload = {
            medicineName: masterMed.name,
            genericName: masterMed.generic || masterMed.name,
            brandName: masterMed.brand || masterMed.name,
            skuCode: masterMed.sku,
            pricePerPiece: masterMed.price,
            stockQuantity: newStock,
            reorderLevel: masterMed.minStock || 10,
            shelfLocation: masterMed.rack || 'A1',
            storageType: masterMed.tempRequirement || 'Normal',
            taxPercentage: masterMed.gstRate || 12,
            requiresDoctorSlip: !!masterMed.rxRequired,
            categoryName: masterMed.category,
            manufacturerName: masterMed.manufacturer,
            companyName: masterMed.medicineType || 'Tablet'
          };
          axios.put(`${API_BASE_URL}/medicines/${masterMed.id}`, payload, {
            headers: getAuthHeader()
          }).catch(err => console.error('Failed to sync stock return with backend database:', err));
        } catch (err) {
          console.error('Failed to sync stock return with backend database:', err);
        }
      }

      const returnId = `PRET-${Date.now().toString().slice(-4)}`;
      const newReturnObj = {
        id: returnId,
        date: new Date().toLocaleString(),
        billId: bill.id,
        patientName: bill.patient || 'Customer',
        medicineName: medicineItem.name,
        returnQty: qty,
        refundAmount: parseFloat(computedRefund.toFixed(2)),
        reason: reason || 'Patient Return',
        processedBy: 'Admin'
      };
      setPatientReturns([newReturnObj, ...patientReturns]);

      setInventoryLogs([
        {
          id: `TRX-${Date.now().toString().slice(-3)}`,
          date: new Date().toLocaleString(),
          medicineName: medicineItem.name,
          type: 'Stock In',
          qty: qty * (medicineItem.totalPieces / medicineItem.qty),
          user: 'Admin',
          remarks: `Patient Return processed (POS Bill: ${bill.id})`
        },
        ...inventoryLogs
      ]);

      setAuditLogs([
        {
          id: `LOG-RET-${Date.now().toString().slice(-3)}`,
          timestamp: new Date().toLocaleString(),
          user: 'Admin',
          action: 'Patient Return Processed',
          details: `Returned ${qty} units of ${medicineItem.name} for bill ${bill.id}. Refunded ₹${computedRefund.toFixed(2)}.`
        },
        ...auditLogs
      ]);

      alert(`Successfully processed return of ${qty} ${medicineItem.sellingUnit}(s) of ${medicineItem.name}. Refund amount ₹${computedRefund.toFixed(2)} issued.`);
      return true;
    }
  };
}
