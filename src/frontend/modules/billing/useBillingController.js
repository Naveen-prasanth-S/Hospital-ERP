import { useState } from 'react';
import { useDB } from '../../db/DBContext';

export function useBillingController(role) {
  const {
    medicines,
    setMedicines,
    salesHistory,
    setSalesHistory,
    customers,
    setCustomers,
    auditLogs,
    setAuditLogs
  } = useDB();

  const [billingCart, setBillingCart] = useState([]);
  const [billingMedId, setBillingMedId] = useState('');
  const [billingQty, setBillingQty] = useState('1');
  const [patientName, setPatientName] = useState('');
  const [billDiscount, setBillDiscount] = useState('0');
  const [billTax, setBillTax] = useState('12');

  // Checkout modal & payment states
  const [checkoutModal, setCheckoutModal] = useState(false);
  const [payCash, setPayCash] = useState('');
  const [payUPI, setPayUPI] = useState('');
  const [payCard, setPayCard] = useState('');
  const [insuranceAmount, setInsuranceAmount] = useState('');
  const [isCreditSale, setIsCreditSale] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState('');

  const handleBarcodeScan = (e) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    const med = medicines.find(m => m.sku.toLowerCase() === barcodeInput.trim().toLowerCase());
    if (!med) {
      alert(`No medicine matches SKU barcode "${barcodeInput}"`);
      return;
    }
    if (med.stock < 1) {
      alert(`Medicine ${med.name} is out of stock!`);
      return;
    }
    const cartIndex = billingCart.findIndex(item => item.medicineId === med.id);
    if (cartIndex > -1) {
      const newQty = billingCart[cartIndex].qty + 1;
      if (med.stock < newQty) {
        alert(`Not enough stock. Only ${med.stock} pieces are left on the shelf.`);
        return;
      }
      const updatedCart = [...billingCart];
      updatedCart[cartIndex].qty = newQty;
      updatedCart[cartIndex].total = newQty * med.price;
      setBillingCart(updatedCart);
    } else {
      setBillingCart([...billingCart, {
        medicineId: med.id,
        name: med.name,
        qty: 1,
        price: med.price,
        gstRate: med.gstRate,
        total: med.price
      }]);
    }
    setBarcodeInput('');
  };

  const addToCart = () => {
    if (!billingMedId) return;
    const med = medicines.find(m => m.id === parseInt(billingMedId));
    if (!med) return;
    const qty = parseInt(billingQty);
    if (!qty || qty <= 0 || isNaN(qty)) {
      alert('Please type in a valid number of pieces.');
      return;
    }
    if (med.stock < qty) {
      alert(`We only have ${med.stock} pieces of ${med.name} left on the shelf.`);
      return;
    }

    const cartIndex = billingCart.findIndex(item => item.medicineId === med.id);
    if (cartIndex > -1) {
      const newQty = billingCart[cartIndex].qty + qty;
      if (med.stock < newQty) {
        alert(`Not enough stock. Only ${med.stock} pieces are left on the shelf.`);
        return;
      }
      const updatedCart = [...billingCart];
      updatedCart[cartIndex].qty = newQty;
      updatedCart[cartIndex].total = newQty * med.price;
      setBillingCart(updatedCart);
    } else {
      setBillingCart([...billingCart, {
        medicineId: med.id,
        name: med.name,
        qty: qty,
        price: med.price,
        gstRate: med.gstRate,
        total: qty * med.price
      }]);
    }
    setBillingQty('1');
  };

  const removeFromCart = (index) => {
    setBillingCart(billingCart.filter((_, idx) => idx !== index));
  };

  const getSubtotal = () => billingCart.reduce((sum, item) => sum + item.total, 0);
  const getDiscountAmount = () => (getSubtotal() * parseFloat(billDiscount || 0)) / 100;
  const getTaxAmount = () => {
    return ((getSubtotal() - getDiscountAmount()) * parseFloat(billTax || 12)) / 100;
  };
  const getGrandTotal = () => getSubtotal() - getDiscountAmount() + getTaxAmount();

  // PDF Generation & Printing Tool
  const downloadInvoicePDF = (bill) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      alert('Your browser is blocking the new page. Please allow pop-ups so you can print the bill.');
      return;
    }

    const items = bill.items || [
      { name: 'General Medicines (Mock Ledger Item)', qty: 1, price: bill.total - bill.gst, gstRate: 12, total: bill.total - bill.gst }
    ];

    const receiptHtml = `
      <html>
        <head>
          <title>Invoice - ${bill.id}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #334155;
              margin: 0;
              padding: 40px;
              background-color: #fff;
            }
            .invoice-card {
              max-width: 800px;
              margin: 0 auto;
              border: 1px solid #e2e8f0;
              border-radius: 24px;
              padding: 40px;
              box-shadow: 0 10px 15px -3px rgba(0,0,0,0.02);
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #f1f5f9;
              padding-bottom: 24px;
              margin-bottom: 30px;
            }
            .logo-section h1 {
              font-size: 22px;
              font-weight: 900;
              color: #059669;
              margin: 0 0 4px 0;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .logo-section p {
              font-size: 11px;
              color: #64748b;
              margin: 0;
              text-transform: uppercase;
              font-weight: 700;
              letter-spacing: 0.3px;
            }
            .invoice-details {
              text-align: right;
            }
            .invoice-details h2 {
              font-size: 18px;
              font-weight: 900;
              margin: 0 0 6px 0;
              color: #0f172a;
            }
            .invoice-details p {
              font-size: 12px;
              color: #475569;
              margin: 3px 0;
            }
            .bill-to {
              margin-bottom: 30px;
              background-color: #f8fafc;
              padding: 16px 20px;
              border-radius: 16px;
              border: 1px solid #f1f5f9;
            }
            .bill-to h3 {
              font-size: 10px;
              text-transform: uppercase;
              color: #94a3b8;
              margin: 0 0 6px 0;
              letter-spacing: 0.5px;
            }
            .bill-to p {
              font-size: 14px;
              font-weight: 800;
              color: #1e293b;
              margin: 0;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .items-table th {
              background-color: #f8fafc;
              border-bottom: 2px solid #e2e8f0;
              padding: 12px 16px;
              font-size: 9px;
              font-weight: 800;
              text-transform: uppercase;
              color: #475569;
              text-align: left;
            }
            .items-table td {
              padding: 16px;
              font-size: 13px;
              border-bottom: 1px solid #f1f5f9;
              color: #334155;
            }
            .items-table .text-right {
              text-align: right;
            }
            .items-table .text-center {
              text-align: center;
            }
            .totals-container {
              display: flex;
              justify-content: flex-end;
              margin-bottom: 40px;
            }
            .totals-box {
              width: 320px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              font-size: 13px;
              color: #475569;
            }
            .total-row.grand {
              border-top: 2px solid #e2e8f0;
              padding-top: 12px;
              font-size: 17px;
              font-weight: 900;
              color: #0f172a;
            }
            .footer {
              text-align: center;
              border-top: 2px dashed #e2e8f0;
              padding-top: 24px;
              margin-top: 40px;
            }
            .footer p {
              font-size: 12px;
              color: #64748b;
              margin: 4px 0;
            }
            .footer strong {
              color: #059669;
            }
            @media print {
              body {
                padding: 0;
              }
              .invoice-card {
                border: none;
                box-shadow: none;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-card">
            <div class="header">
              <div class="logo-section">
                <h1>PulseNova Pharmacy</h1>
                <p>Care Hospital ERP Network</p>
                <p style="font-size: 9px; color: #94a3b8; font-weight: normal; margin-top: 4px; text-transform: none;">GSTIN: 29AAFCP4829K1Z4</p>
              </div>
              <div class="invoice-details">
                <h2>TAX INVOICE / RECEIPT</h2>
                <p><strong>Bill ID:</strong> ${bill.id}</p>
                <p><strong>Date Stamp:</strong> ${bill.date}</p>
                <p><strong>Settlement Mode:</strong> ${bill.paymentMethod}</p>
              </div>
            </div>

            <div class="bill-to">
              <h3>Billed Patient:</h3>
              <p>${bill.patient}</p>
            </div>

            <table class="items-table">
              <thead>
                <tr>
                  <th>Medicine Details</th>
                  <th class="text-center">Rate</th>
                  <th class="text-center">Qty</th>
                  <th class="text-center">GST</th>
                  <th class="text-right">Settled Amount</th>
                </tr>
              </thead>
              <tbody>
                ${items.map(item => `
                  <tr>
                    <td style="font-weight: 700; color: #0f172a;">${item.name}</td>
                    <td class="text-center">₹${item.price.toFixed(2)}</td>
                    <td class="text-center">${item.qty} pcs</td>
                    <td class="text-center">${item.gstRate || 12}%</td>
                    <td class="text-right" style="font-weight: 800; color: #0f172a;">₹${item.total.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="totals-container">
              <div class="totals-box">
                <div class="total-row">
                  <span>Subtotal (Excl. Taxes)</span>
                  <span>₹${(bill.total - bill.gst).toFixed(2)}</span>
                </div>
                <div class="total-row">
                  <span>CGST & SGST Taxes</span>
                  <span>₹${bill.gst.toFixed(2)}</span>
                </div>
                <div class="total-row grand">
                  <span>Grand Total</span>
                  <span>₹${bill.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div class="footer">
              <p>Thank you for choosing <strong>PulseNova Care</strong>. Get Well Soon!</p>
              <p style="font-size: 10px; margin-top: 8px; color: #94a3b8;">* This is a secure computer-generated bill and requires no physical seal or signature.</p>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    const grandTotal = getGrandTotal();
    const cash = parseFloat(payCash || 0);
    const upi = parseFloat(payUPI || 0);
    const card = parseFloat(payCard || 0);
    const ins = parseFloat(insuranceAmount || 0);

    const paidSum = cash + upi + card + ins;
    
    if (!isCreditSale && Math.abs(paidSum - grandTotal) > 0.05) {
      alert(`The entered money (₹${paidSum.toFixed(2)}) must match the bill total (₹${grandTotal.toFixed(2)}) exactly.`);
      return;
    }

    const newBillId = `BILL-${Date.now().toString().slice(-5)}`;
    const newSale = {
      id: newBillId,
      date: new Date().toLocaleString(),
      patient: patientName || 'Walk-in Patient',
      total: grandTotal,
      gst: getTaxAmount(),
      paymentMethod: isCreditSale ? 'Credit Sale' : cash > 0 && upi > 0 ? 'Mixed (Cash/UPI)' : cash > 0 ? 'Cash' : upi > 0 ? 'UPI' : 'Card',
      status: 'Paid',
      items: [...billingCart]
    };

    // Deduct stock from Shelf
    const updatedMedicines = medicines.map(med => {
      const cartItem = billingCart.find(c => c.medicineId === med.id);
      if (cartItem) {
        return { ...med, stock: Math.max(0, med.stock - cartItem.qty) };
      }
      return med;
    });

    setMedicines(updatedMedicines);
    setSalesHistory([newSale, ...salesHistory]);

    // Update Customer loyalty & outstanding credit
    const customerNameMatch = patientName ? patientName.trim().toLowerCase() : '';
    const matchedCustomer = customers.find(c => c.name.toLowerCase() === customerNameMatch);
    if (matchedCustomer) {
      const pointsEarned = Math.round(getSubtotal() * 0.05);
      const balanceIncrease = isCreditSale ? grandTotal : 0;
      setCustomers(customers.map(c => 
        c.id === matchedCustomer.id 
          ? { 
              ...c, 
              loyaltyPoints: c.loyaltyPoints + pointsEarned,
              outstandingBalance: c.outstandingBalance + balanceIncrease
            } 
          : c
      ));
    }

    // Save Security Audit Log
    setAuditLogs([
      {
        id: `LOG-${Date.now().toString().slice(-3)}`,
        timestamp: new Date().toLocaleString(),
        user: role || 'Billing Staff',
        action: 'Invoice Generated',
        details: `Printed ${newBillId} for ${patientName || 'Walk-in'} (Total: ₹${grandTotal.toFixed(2)})`
      },
      ...auditLogs
    ]);
    
    // Reset Cart & Form Fields
    setBillingCart([]);
    setPatientName('');
    setBillDiscount('0');
    setCheckoutModal(false);
    setPayCash('');
    setPayUPI('');
    setPayCard('');
    setInsuranceAmount('');
    setIsCreditSale(false);
    
    alert(`Bill ${newBillId} saved successfully!`);

    // Auto-prompt to download or print PDF receipt
    if (window.confirm(`Bill ${newBillId} paid. Would you like to print or download the bill copy now?`)) {
      downloadInvoicePDF(newSale);
    }
  };

  return {
    medicines,
    billingCart,
    billingMedId,
    setBillingMedId,
    billingQty,
    setBillingQty,
    patientName,
    setPatientName,
    billDiscount,
    setBillDiscount,
    billTax,
    setBillTax,
    checkoutModal,
    setCheckoutModal,
    payCash,
    setPayCash,
    payUPI,
    setPayUPI,
    payCard,
    setPayCard,
    insuranceAmount,
    setInsuranceAmount,
    isCreditSale,
    setIsCreditSale,
    addToCart,
    removeFromCart,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getGrandTotal,
    handleCheckoutSubmit,
    downloadInvoicePDF,
    barcodeInput,
    setBarcodeInput,
    handleBarcodeScan
  };
}
