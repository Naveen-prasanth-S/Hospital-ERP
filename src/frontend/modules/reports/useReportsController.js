import { useState } from 'react';
import { useDB } from '../../db/DBContext';

/**
 * useReportsController
 * MVC Controller hook for the Store History & Reports module.
 * Manages report tab state, financial calculations, expense logging, and audit log filtering.
 */
export function useReportsController() {
  const {
    salesHistory,
    purchaseOrders,
    medicines,
    expenses,
    setExpenses,
    auditLogs,
    setAuditLogs,
    customers
  } = useDB();

  const [activeReportTab, setActiveReportTab] = useState(() => {
    return localStorage.getItem('active_report_subtab') || 'sales';
  });

  const handleTabChange = (tab) => {
    setActiveReportTab(tab);
    localStorage.setItem('active_report_subtab', tab);
  };

  const [auditQuery, setAuditQuery] = useState('');

  // New Expense form state
  const [expenseCategory, setExpenseCategory] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseRemarks, setExpenseRemarks] = useState('');

  const handleAddExpense = (e) => {
    e.preventDefault();
    const amt = parseFloat(expenseAmount);
    if (!expenseCategory.trim()) { alert('Please specify a category.'); return; }
    if (isNaN(amt) || amt <= 0) { alert('Please enter a valid expense amount.'); return; }

    const nextId = `EXP-${Date.now().toString().slice(-3)}`;
    const newExpense = {
      id: nextId,
      date: new Date().toLocaleString(),
      category: expenseCategory.trim(),
      amount: amt,
      remarks: expenseRemarks.trim() || 'N/A'
    };
    setExpenses([newExpense, ...expenses]);
    setAuditLogs([{
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Expense Logged',
      details: `Logged expense of ₹ ${amt.toFixed(2)} under category "${newExpense.category}"`
    }, ...auditLogs]);

    alert('Expense recorded successfully.');
    setExpenseCategory(''); setExpenseAmount(''); setExpenseRemarks('');
  };

  // Financial statistics
  const totalSales = salesHistory.reduce((sum, item) => sum + item.total, 0);
  const totalGstTax = salesHistory.reduce((sum, item) => sum + item.gst, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const netEarnings = totalSales - totalExpenses;
  const totalCreditOwed = customers.reduce((sum, item) => sum + item.outstandingBalance, 0);

  // Filtered audit logs
  const filteredAuditLogs = auditLogs.filter(log =>
    log.user.toLowerCase().includes(auditQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(auditQuery.toLowerCase()) ||
    log.details.toLowerCase().includes(auditQuery.toLowerCase())
  );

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
      <html><head><title>Invoice - ${bill.id}</title>
        <style>
          body { font-family: -apple-system, sans-serif; color: #334155; margin: 0; padding: 40px; background: #fff; }
          .invoice-card { max-width: 800px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 24px; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #f1f5f9; padding-bottom: 24px; margin-bottom: 30px; }
          .logo-section h1 { font-size: 22px; font-weight: 900; color: #059669; margin: 0 0 4px 0; text-transform: uppercase; }
          .logo-section p { font-size: 11px; color: #64748b; margin: 0; text-transform: uppercase; font-weight: 700; }
          .invoice-details { text-align: right; }
          .invoice-details h2 { font-size: 18px; font-weight: 900; margin: 0 0 6px 0; color: #0f172a; }
          .invoice-details p { font-size: 12px; color: #475569; margin: 3px 0; }
          .bill-to { margin-bottom: 30px; background: #f8fafc; padding: 16px 20px; border-radius: 16px; border: 1px solid #f1f5f9; }
          .bill-to h3 { font-size: 10px; text-transform: uppercase; color: #94a3b8; margin: 0 0 6px 0; }
          .bill-to p { font-size: 14px; font-weight: 800; color: #1e293b; margin: 0; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .items-table th { background: #f8fafc; border-bottom: 2px solid #e2e8f0; padding: 12px 16px; font-size: 9px; font-weight: 800; text-transform: uppercase; color: #475569; text-align: left; }
          .items-table td { padding: 16px; font-size: 13px; border-bottom: 1px solid #f1f5f9; color: #334155; }
          .totals-container { display: flex; justify-content: flex-end; margin-bottom: 40px; }
          .totals-box { width: 320px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; color: #475569; }
          .total-row.grand { border-top: 2px solid #e2e8f0; padding-top: 12px; font-size: 17px; font-weight: 900; color: #0f172a; }
          .footer { text-align: center; border-top: 2px dashed #e2e8f0; padding-top: 24px; margin-top: 40px; }
          .footer p { font-size: 12px; color: #64748b; margin: 4px 0; }
          .footer strong { color: #059669; }
        </style>
      </head><body>
        <div class="invoice-card">
          <div class="header">
            <div class="logo-section">
              <h1>PulseNova Pharmacy</h1><p>Care Hospital ERP Network</p>
              <p style="font-size:9px;color:#94a3b8;font-weight:normal;margin-top:4px;">GSTIN: 29AAFCP4829K1Z4</p>
            </div>
            <div class="invoice-details">
              <h2>TAX INVOICE / RECEIPT</h2>
              <p><strong>Bill ID:</strong> ${bill.id}</p>
              <p><strong>Date:</strong> ${bill.date}</p>
              <p><strong>Payment:</strong> ${bill.paymentMethod}</p>
            </div>
          </div>
          <div class="bill-to"><h3>Billed Patient:</h3><p>${bill.patient}</p></div>
          <table class="items-table">
            <thead><tr><th>Medicine</th><th>Rate</th><th>Qty</th><th>GST</th><th style="text-align:right">Amount</th></tr></thead>
            <tbody>${items.map(item => `
              <tr>
                <td style="font-weight:700;color:#0f172a">${item.name}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>${item.qty} pcs</td>
                <td>${item.gstRate || 12}%</td>
                <td style="text-align:right;font-weight:800;color:#0f172a">₹${item.total.toFixed(2)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
          <div class="totals-container"><div class="totals-box">
            <div class="total-row"><span>Subtotal</span><span>₹${(bill.total - bill.gst).toFixed(2)}</span></div>
            <div class="total-row"><span>GST</span><span>₹${bill.gst.toFixed(2)}</span></div>
            <div class="total-row grand"><span>Grand Total</span><span>₹${bill.total.toFixed(2)}</span></div>
          </div></div>
          <div class="footer">
            <p>Thank you for choosing <strong>PulseNova Care</strong>. Get Well Soon!</p>
            <p style="font-size:10px;color:#94a3b8">* Computer-generated bill — no seal/signature required.</p>
          </div>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body></html>`;
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  };

  return {
    salesHistory, purchaseOrders, medicines, expenses, auditLogs, customers,
    activeReportTab, handleTabChange,
    auditQuery, setAuditQuery,
    expenseCategory, setExpenseCategory,
    expenseAmount, setExpenseAmount,
    expenseRemarks, setExpenseRemarks,
    handleAddExpense,
    totalSales, totalGstTax, totalExpenses, netEarnings, totalCreditOwed,
    filteredAuditLogs,
    downloadInvoicePDF
  };
}
