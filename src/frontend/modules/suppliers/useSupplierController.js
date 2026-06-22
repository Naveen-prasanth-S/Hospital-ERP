import { useState, useEffect } from 'react';
import { useDB } from '../../db/DBContext';
import { SupplierModel } from './SupplierModel';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('pharmacy_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export function useSupplierController() {
  const { 
    auditLogs, setAuditLogs
  } = useDB();

  const [supplierInvoices, setSupplierInvoices] = useState([]);
  const [supplierPayments, setSupplierPayments] = useState([]);
  const [supplierLedger, setSupplierLedger] = useState([]);
  const [suppliersList, setSuppliersList] = useState([]);
  const [loading, setLoading] = useState(false);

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

  // Helper to map and compute supplier fields
  const mapBackendSupplier = (s, currentInvoices = supplierInvoices, currentPayments = supplierPayments) => {
    // Compute balanceDue dynamically from database invoices and payments
    const sInvoices = currentInvoices.filter(inv => inv.supplierId === s.id);
    const sPayments = currentPayments.filter(pay => pay.supplierId === s.id);
    
    const totalInvoices = sInvoices.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
    const totalPayments = sPayments.reduce((sum, pay) => sum + parseFloat(pay.amount), 0);
    
    const balanceDue = Math.max(0, totalInvoices - totalPayments);
    const paymentStatus = balanceDue === 0 
      ? 'Paid' 
      : 'Credit';

    return {
      id: s.id,
      name: s.name,
      contact: s.contactPerson || 'N/A',
      phone: s.phone || 'N/A',
      email: s.email || 'N/A',
      code: s.code,
      balanceDue,
      paymentStatus,
      returnsCount: 0 // Mocked for visual UI compliance
    };
  };

  // Fetch all suppliers, invoices, payments and ledger statements in sync
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [invRes, payRes, ldgRes, supRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/suppliers/invoices`, { headers: getAuthHeader() }),
        axios.get(`${API_BASE_URL}/suppliers/payments`, { headers: getAuthHeader() }),
        axios.get(`${API_BASE_URL}/suppliers/ledger`, { headers: getAuthHeader() }),
        axios.get(`${API_BASE_URL}/suppliers`, { headers: getAuthHeader(), params: { limit: 1000 } })
      ]);

      let formattedInvoices = [];
      let formattedPayments = [];

      if (invRes.data && invRes.data.success) {
        formattedInvoices = invRes.data.data.map(inv => ({
          ...inv,
          amount: parseFloat(inv.amount),
          date: inv.date ? new Date(inv.date).toLocaleString() : ''
        }));
        setSupplierInvoices(formattedInvoices);
      }
      if (payRes.data && payRes.data.success) {
        formattedPayments = payRes.data.data.map(pay => ({
          ...pay,
          amount: parseFloat(pay.amount),
          date: pay.date ? new Date(pay.date).toLocaleString() : ''
        }));
        setSupplierPayments(formattedPayments);
      }
      if (ldgRes.data && ldgRes.data.success) {
        setSupplierLedger(ldgRes.data.data.map(ldg => ({
          ...ldg,
          amount: parseFloat(ldg.amount),
          date: ldg.date ? new Date(ldg.date).toLocaleString() : ''
        })));
      }
      if (supRes.data && supRes.data.success) {
        const list = supRes.data.data.suppliers || [];
        setSuppliersList(list.map(s => mapBackendSupplier(s, formattedInvoices, formattedPayments)));
      }
    } catch (err) {
      console.error('Failed to fetch supplier database data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    const validation = SupplierModel.validate(newSupplier);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }

    try {
      const payload = {
        name: newSupplier.name.trim(),
        contactPerson: newSupplier.contact.trim(),
        phone: newSupplier.phone.trim(),
        email: newSupplier.email.trim()
      };

      const response = await axios.post(`${API_BASE_URL}/suppliers`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        alert('Supplier profile logged successfully in supplier_master.');
        setNewSupplier({ name: '', contact: '', phone: '', email: '' });
        fetchAllData();
      } else {
        alert(response.data.message || 'Failed to add supplier.');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to connect to backend.');
    }
  };

  const handleAddInvoice = async (e) => {
    e.preventDefault();
    const supId = invoiceSupplierId;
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

    const targetSupplier = suppliersList.find(s => s.id === supId);
    if (!targetSupplier) return;

    try {
      const payload = {
        supplierId: supId,
        invoiceNumber: invoiceNumber.trim(),
        amount: amt,
        vehicleNumber: invoiceVehicleNumber.trim() || 'N/A',
        deliveredBy: invoiceDeliveredBy.trim() || 'N/A',
        receivedBy: invoiceReceivedBy.trim() || 'N/A',
        contactNumber: invoiceContactNumber.trim() || 'N/A',
        remarks: invoiceRemarks.trim() || 'N/A',
        status: 'Unpaid'
      };

      const response = await axios.post(`${API_BASE_URL}/suppliers/invoices`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        // Log to System Audits (kept locally on frontend/context)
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
        
        await fetchAllData();
      } else {
        alert(response.data.message || 'Failed to add supplier invoice.');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to record supplier invoice.');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const supId = paymentSupplierId;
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

    const targetSupplier = suppliersList.find(s => s.id === supId);
    if (!targetSupplier) return;

    if (amt > targetSupplier.balanceDue) {
      if (!window.confirm(`Warning: Payment amount (₹ ${amt.toFixed(2)}) is higher than current balance due (₹ ${targetSupplier.balanceDue.toFixed(2)}). Continue?`)) {
        return;
      }
    }

    try {
      const payload = {
        supplierId: supId,
        referenceNumber: paymentRefNumber.trim(),
        amount: amt,
        method: paymentMethod,
        remarks: paymentRemarks.trim() || 'N/A'
      };

      const response = await axios.post(`${API_BASE_URL}/suppliers/payments`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        // Log to System Audits (kept locally on frontend/context)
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
        
        await fetchAllData();
      } else {
        alert(response.data.message || 'Failed to record supplier payment.');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to record supplier payment.');
    }
  };

  return {
    suppliers: suppliersList,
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
    supplierLedger,
    loading
  };
}
