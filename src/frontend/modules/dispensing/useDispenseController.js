import { useState, useEffect } from 'react';
import { useDB } from '../../db/DBContext';

export function useDispenseController(
  role,
  fefoMedId,
  setFefoMedId,
  fefoPrescriptionId,
  setFefoPrescriptionId
) {
  const {
    medicines,
    setMedicines,
    batches,
    setBatches,
    inventoryLogs,
    setInventoryLogs
  } = useDB();

  const [fefoSelectedBatch, setFefoSelectedBatch] = useState('');
  const [fefoDispenseQty, setFefoDispenseQty] = useState('5');

  const getFefoBatches = (medId) => {
    return batches
      .filter(b => b.medicineId === parseInt(medId) && b.status === 'Active')
      .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
  };

  // Auto-select the earliest expiring batch when fefoMedId changes
  useEffect(() => {
    const activeB = getFefoBatches(fefoMedId);
    if (activeB.length > 0) {
      setFefoSelectedBatch(activeB[0].id);
    } else {
      setFefoSelectedBatch('');
    }
  }, [fefoMedId, batches]);

  const handleFefoDispenseSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(fefoDispenseQty);
    const targetBatch = batches.find(b => b.id === parseInt(fefoSelectedBatch));
    if (!targetBatch || qty <= 0 || isNaN(qty)) {
      alert('Please select a valid medicine and quantity.');
      return;
    }

    if (targetBatch.stock < qty) {
      alert(`Not enough stock in this box. We only have ${targetBatch.stock} pieces left.`);
      return;
    }

    const medFefoBatches = getFefoBatches(fefoMedId);
    const oldestBatch = medFefoBatches[0];

    // Warning validation if they skip FEFO recommendation
    if (oldestBatch && oldestBatch.id !== targetBatch.id) {
      const confirmOverride = window.confirm(
        `⚠️ Warning: Box ${targetBatch.batchNumber} is not the one expiring soonest. Box ${oldestBatch.batchNumber} will expire earlier on ${oldestBatch.expiryDate}. Are you sure you want to sell the later one instead?`
      );
      if (!confirmOverride) return;
    }

    // Process Dispense
    const med = medicines.find(m => m.id === parseInt(fefoMedId));
    setBatches(batches.map(b => 
      b.id === targetBatch.id ? { ...b, stock: b.stock - qty } : b
    ));
    setMedicines(medicines.map(m => 
      m.id === med.id ? { ...m, stock: Math.max(0, m.stock - qty) } : m
    ));
    
    setInventoryLogs([
      {
        id: `TRX-${Date.now().toString().slice(-3)}`,
        date: new Date().toLocaleString(),
        medicineName: med.name,
        type: 'Stock Out',
        qty: qty,
        user: role || 'Admin',
        remarks: `Sold stock from box batch: ${targetBatch.batchNumber}`
      },
      ...inventoryLogs
    ]);
    
    alert(`Successfully sold ${qty} pieces of ${med.name} from box ${targetBatch.batchNumber}.`);
    setFefoDispenseQty('');
    setFefoPrescriptionId('');
  };

  return {
    medicines,
    batches,
    fefoSelectedBatch,
    setFefoSelectedBatch,
    fefoDispenseQty,
    setFefoDispenseQty,
    getFefoBatches,
    handleFefoDispenseSubmit
  };
}
