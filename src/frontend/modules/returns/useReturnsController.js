import { useState, useEffect } from 'react';
import { useDB } from '../../db/DBContext';

export function useReturnsController(role) {
  const {
    medicines,
    setMedicines,
    inventoryLogs,
    setInventoryLogs
  } = useDB();

  const [returnBillId, setReturnBillId] = useState('');
  const [returnMedId, setReturnMedId] = useState(medicines[0]?.id || 1);
  const [returnQty, setReturnQty] = useState('');
  const [refundAmount, setRefundAmount] = useState(0);

  const calculateRefund = () => {
    const qty = parseInt(returnQty);
    if (!qty || isNaN(qty) || qty <= 0) {
      setRefundAmount(0);
      return;
    }
    const med = medicines.find(m => m.id === parseInt(returnMedId));
    if (med) {
      const rawRefund = med.price * qty;
      setRefundAmount(rawRefund - (rawRefund * 0.12)); // 12% deduction penalty
    }
  };

  useEffect(() => {
    calculateRefund();
  }, [returnMedId, returnQty, medicines]);

  const handleProcessReturn = (e) => {
    e.preventDefault();
    const qty = parseInt(returnQty);
    if (!returnBillId.trim() || !qty || isNaN(qty) || qty <= 0) {
      alert('Please enter a valid bill number and the number of pieces returned.');
      return;
    }

    const med = medicines.find(m => m.id === parseInt(returnMedId));
    if (!med) return;

    // Add back to catalog shelf stock
    setMedicines(medicines.map(m => 
      m.id === med.id ? { ...m, stock: m.stock + qty } : m
    ));

    setInventoryLogs([
      {
        id: `TRX-${Date.now().toString().slice(-3)}`,
        date: new Date().toLocaleString(),
        medicineName: med.name,
        type: 'Stock In',
        qty: qty,
        user: role || 'Admin',
        remarks: `Returned by customer (Bill Ref: ${returnBillId.trim()})`
      },
      ...inventoryLogs
    ]);

    alert(`Return complete. Please pay back ₹${refundAmount.toFixed(2)} to the customer. Stock added back to shelves.`);
    setReturnBillId('');
    setReturnQty('');
    setRefundAmount(0);
  };

  return {
    medicines,
    returnBillId,
    setReturnBillId,
    returnMedId,
    setReturnMedId,
    returnQty,
    setReturnQty,
    refundAmount,
    handleProcessReturn
  };
}
