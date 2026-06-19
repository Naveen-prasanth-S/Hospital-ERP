import { useState } from 'react';
import { useDB } from '../../db/DBContext';

/**
 * usePrescriptionController
 * MVC Controller hook for the Prescription Register module.
 * Encapsulates all logic for creating, listing and dispatching prescriptions.
 */
export function usePrescriptionController(role) {
  const { prescriptions, setPrescriptions, medicines, auditLogs, setAuditLogs } = useDB();

  const [activeLocalTab, setActiveLocalTab] = useState('list');

  const isDocOrMgmt = role === 'Doctor' || role === 'Admin' || role === 'Pharmacy Manager';

  // ── NEW PRESCRIPTION FORM STATE ──────────────────────────────────────────
  const emptyRx = { patient: '', doctor: '', department: '', items: [{ name: '', qty: 1, dosage: '1-0-1', note: '' }] };
  const [newRx, setNewRx] = useState(emptyRx);

  const addItem = () => setNewRx({ ...newRx, items: [...newRx.items, { name: '', qty: 1, dosage: '1-0-1', note: '' }] });
  const removeItem = (idx) => setNewRx({ ...newRx, items: newRx.items.filter((_, i) => i !== idx) });
  const updateItem = (idx, field, value) =>
    setNewRx({ ...newRx, items: newRx.items.map((item, i) => i === idx ? { ...item, [field]: value } : item) });

  const handleSubmitRx = (e) => {
    e.preventDefault();
    if (!newRx.patient.trim() || !newRx.doctor.trim()) {
      alert('Patient name and Doctor name are required.'); return;
    }
    if (newRx.items.some(item => !item.name.trim() || !item.qty)) {
      alert('Please fill all medicine items completely.'); return;
    }
    const rxId = `RX-${Date.now().toString().slice(-4)}`;
    const created = {
      id: rxId,
      patient: newRx.patient.trim(),
      doctor: newRx.doctor.trim(),
      department: newRx.department.trim() || 'General',
      date: new Date().toLocaleDateString('en-IN'),
      items: newRx.items.map(item => ({
        name: item.name.trim(), qty: parseInt(item.qty), dosage: item.dosage, note: item.note.trim()
      })),
      status: 'Pending',
      entryMode: 'Manual'
    };
    setPrescriptions([created, ...prescriptions]);
    setAuditLogs([{
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Pharmacist',
      action: 'Prescription Added',
      details: `Rx ${rxId} manually entered for ${created.patient}`
    }, ...(auditLogs || [])]);
    alert(`Prescription ${rxId} saved for ${created.patient}.`);
    setNewRx(emptyRx);
    setActiveLocalTab('list');
  };

  const loadPrescriptionForDispense = (rx, setDispenseRxId, setRxDispenseItems) => {
    setDispenseRxId(rx.id);
    setRxDispenseItems(rx.items.map(item => {
      const dbMed = medicines.find(m => m.name.toLowerCase().includes(item.name.toLowerCase()));
      const inStock = dbMed ? dbMed.stock : 0;
      return {
        ...item,
        availableStock: inStock,
        insufficient: inStock < item.qty,
        substituteSuggested: inStock < item.qty ? 'Checking substitutes...' : null,
        dispenseQty: item.qty
      };
    }));
  };

  return {
    prescriptions, medicines,
    activeLocalTab, setActiveLocalTab,
    isDocOrMgmt,
    newRx, setNewRx,
    addItem, removeItem, updateItem,
    handleSubmitRx,
    loadPrescriptionForDispense
  };
}
