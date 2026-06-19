import { useState } from 'react';
import { useDB } from '../../db/DBContext';
import { SupplierModel } from './SupplierModel';

export function useSupplierController() {
  const { 
    suppliers, setSuppliers,
    supplierInvoices, setSupplierInvoices,
    supplierPayments, setSupplierPayments,
    supplierLedger, setSupplierLedger,
    auditLogs, setAuditLogs
  } = useDB();

  // New Supplier form state
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    contact: '',
    phone: '',
    email: ''
  });

  // New Supplier Invoice form state
  const [invoiceSupplierId, setInvoiceSupplierId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceVehicleNumber, setInvoiceVehicleNumber] = useState('');
  const [invoiceDeliveredBy, setInvoiceDeliveredBy] = useState('');
  const [invoiceReceivedBy, setInvoiceReceivedBy] = useState('');
  const [invoiceContactNumber, setInvoiceContactNumber] = useState('');
  const [invoiceRemarks, setInvoiceRemarks] = useState('');

  // New Supplier Payment form state
  const [paymentSupplierId, setPaymentSupplierId] = useState('');
  const [paymentRefNumber, setPaymentRefNumber] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentRemarks, setPaymentRemarks] = useState('');

  const handleAddSupplier = (e) => {
    e.preventDefault();
    const validation = SupplierModel.validate(newSupplier);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }

    const nextId = suppliers.length > 0 ? Math.max(...suppliers.map(s => s.id)) + 1 : 1;
    const supplierObj = SupplierModel.create(newSupplier, nextId);

    setSuppliers([...suppliers, supplierObj]);
    alert('Supplier profile logged successfully in supplier_master.');
    setNewSupplier({ name: '', contact: '', phone: '', email: '' });
  };

  const handleAddInvoice = (e) => {
    e.preventDefault();
    const supId = parseInt(invoiceSupplierId);
    const amt = parseFloat(invoiceAmount);
    if (!invoiceSupplierId) {
      alert('Please select a supplier.');
      return;
    }
    if (!invoiceNumber.trim()) {
      alert('Please enter an invoice number.');
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    const targetSupplier = suppliers.find(s => s.id === supId);
    if (!targetSupplier) return;

    const nextId = `INV-SUP-${Date.now().toString().slice(-3)}`;
    const newInvoiceObj = {
      id: nextId,
      supplierId: supId,
      date: new Date().toLocaleString(),
      invoiceNumber: invoiceNumber.trim(),
      amount: amt,
      vehicleNumber: invoiceVehicleNumber.trim() || 'N/A',
      deliveredBy: invoiceDeliveredBy.trim() || 'N/A',
      receivedBy: invoiceReceivedBy.trim() || 'N/A',
      contactNumber: invoiceContactNumber.trim() || 'N/A',
      remarks: invoiceRemarks.trim() || 'N/A',
      status: 'Unpaid'
    };

    // Update invoices
    setSupplierInvoices([newInvoiceObj, ...supplierInvoices]);

    // Update supplier's balanceDue
    const updatedSuppliers = suppliers.map(s => 
      s.id === supId 
        ? { ...s, balanceDue: s.balanceDue + amt, paymentStatus: 'Credit' } 
        : s
    );
    setSuppliers(updatedSuppliers);

    // Log to Supplier Ledger
    const ledgerEntry = {
      id: `LDG-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      supplierId: supId,
      type: 'Invoice',
      amount: amt,
      remarks: `Logged invoice ${invoiceNumber.trim()} (Veh: ${invoiceVehicleNumber.trim() || 'N/A'}): ${invoiceRemarks.trim() || 'N/A'}`
    };
    setSupplierLedger([ledgerEntry, ...supplierLedger]);

    // Log to System Audits
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Supplier Invoice Logged',
      details: `Registered invoice ${invoiceNumber.trim()} (₹ ${amt.toFixed(2)}) for supplier ${targetSupplier.name}`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    alert('Supplier invoice recorded. Balance due updated.');
    setInvoiceSupplierId('');
    setInvoiceNumber('');
    setInvoiceAmount('');
    setInvoiceVehicleNumber('');
    setInvoiceDeliveredBy('');
    setInvoiceReceivedBy('');
    setInvoiceContactNumber('');
    setInvoiceRemarks('');
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    const supId = parseInt(paymentSupplierId);
    const amt = parseFloat(paymentAmount);
    if (!paymentSupplierId) {
      alert('Please select a supplier.');
      return;
    }
    if (!paymentRefNumber.trim()) {
      alert('Please enter a payment reference number.');
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    const targetSupplier = suppliers.find(s => s.id === supId);
    if (!targetSupplier) return;

    if (amt > targetSupplier.balanceDue) {
      if (!window.confirm(`Warning: Payment amount (₹ ${amt.toFixed(2)}) is higher than current balance due (₹ ${targetSupplier.balanceDue.toFixed(2)}). Continue?`)) {
        return;
      }
    }

    const nextId = `PAY-SUP-${Date.now().toString().slice(-3)}`;
    const newPaymentObj = {
      id: nextId,
      supplierId: supId,
      date: new Date().toLocaleString(),
      referenceNumber: paymentRefNumber.trim(),
      amount: amt,
      method: paymentMethod,
      remarks: paymentRemarks.trim() || 'N/A'
    };

    // Update payments
    setSupplierPayments([newPaymentObj, ...supplierPayments]);

    // Update supplier's balanceDue
    const updatedSuppliers = suppliers.map(s => {
      if (s.id === supId) {
        const nextBalance = Math.max(0, s.balanceDue - amt);
        return { 
          ...s, 
          balanceDue: nextBalance, 
          paymentStatus: nextBalance === 0 ? 'Paid' : 'Credit' 
        };
      }
      return s;
    });
    setSuppliers(updatedSuppliers);

    // Log to Supplier Ledger
    const ledgerEntry = {
      id: `LDG-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      supplierId: supId,
      type: 'Payment',
      amount: amt,
      remarks: `Recorded payment via ${paymentMethod} (Ref: ${paymentRefNumber.trim()}): ${paymentRemarks.trim() || 'N/A'}`
    };
    setSupplierLedger([ledgerEntry, ...supplierLedger]);

    // Log to System Audits
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Supplier Payment Recorded',
      details: `Paid ₹ ${amt.toFixed(2)} to supplier ${targetSupplier.name} (Ref: ${paymentRefNumber.trim()})`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    alert('Supplier payment recorded. Balance due updated.');
    setPaymentSupplierId('');
    setPaymentRefNumber('');
    setPaymentAmount('');
    setPaymentRemarks('');
  };

  return {
    suppliers,
    newSupplier,
    setNewSupplier,
    handleAddSupplier,

    // Invoice
    supplierInvoices,
    invoiceSupplierId,
    setInvoiceSupplierId,
    invoiceNumber,
    setInvoiceNumber,
    invoiceAmount,
    setInvoiceAmount,
    invoiceVehicleNumber,
    setInvoiceVehicleNumber,
    invoiceDeliveredBy,
    setInvoiceDeliveredBy,
    invoiceReceivedBy,
    setInvoiceReceivedBy,
    invoiceContactNumber,
    setInvoiceContactNumber,
    invoiceRemarks,
    setInvoiceRemarks,
    handleAddInvoice,

    // Payment
    supplierPayments,
    paymentSupplierId,
    setPaymentSupplierId,
    paymentRefNumber,
    setPaymentRefNumber,
    paymentAmount,
    setPaymentAmount,
    paymentMethod,
    setPaymentMethod,
    paymentRemarks,
    setPaymentRemarks,
    handleRecordPayment,

    // Ledger
    supplierLedger
  };
}
