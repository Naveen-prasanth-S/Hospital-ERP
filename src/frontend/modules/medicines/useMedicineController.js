import { useState } from 'react';
import { useDB } from '../../db/DBContext';
import { MedicineModel } from './MedicineModel';

export function useMedicineController(role) {
  const { medicines, setMedicines, inventoryLogs, setInventoryLogs, medicineCategories, manufacturers, auditLogs, setAuditLogs } = useDB();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Edit state
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'

  const emptyForm = {
    name: '', generic: '', brand: '', sku: '',
    category: medicineCategories[0]?.name || 'Analgesic',
    manufacturer: manufacturers[0]?.name || '',
    price: '', stock: '', minStock: '',
    rack: 'A1', tempRequirement: 'Normal', gstRate: '12', rxRequired: false
  };

  const [newMedicine, setNewMedicine] = useState(emptyForm);

  // ── ADD ───────────────────────────────────────────────────────────────────
  const handleAddMedicine = (e) => {
    e.preventDefault();
    const validation = MedicineModel.validate(newMedicine);
    if (!validation.isValid) { alert(validation.errors.join('\n')); return; }
    const nextId = medicines.length > 0 ? Math.max(...medicines.map(m => m.id)) + 1 : 1;
    const newMedObj = MedicineModel.create(newMedicine, nextId);
    setMedicines([...medicines, newMedObj]);
    setInventoryLogs([{
      id: `TRX-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      medicineName: newMedObj.name,
      type: 'Stock In',
      qty: newMedObj.stock,
      user: role || 'Admin',
      remarks: 'New formulation registered in medicine_master'
    }, ...inventoryLogs]);
    setAuditLogs([{ id: `LOG-${Date.now().toString().slice(-4)}`, timestamp: new Date().toLocaleString(), user: role || 'Admin', action: 'Medicine Added', details: `${newMedObj.name} (SKU: ${newMedObj.sku}) added to catalog` }, ...auditLogs]);
    alert('Medicine added to medicine_master catalog successfully.');
    setNewMedicine(emptyForm);
  };

  // ── OPEN EDIT FORM ────────────────────────────────────────────────────────
  const handleEditMedicine = (med) => {
    setEditingMedicine(med);
    setNewMedicine({
      name: med.name, generic: med.generic, brand: med.brand, sku: med.sku,
      category: med.category, manufacturer: med.manufacturer,
      price: med.price, stock: med.stock, minStock: med.minStock,
      rack: med.rack, tempRequirement: med.tempRequirement,
      gstRate: String(med.gstRate), rxRequired: med.rxRequired
    });
    setFormMode('edit');
  };

  // ── SAVE EDIT ─────────────────────────────────────────────────────────────
  const handleUpdateMedicine = (e) => {
    e.preventDefault();
    const validation = MedicineModel.validate(newMedicine);
    if (!validation.isValid) { alert(validation.errors.join('\n')); return; }
    const updated = {
      ...editingMedicine,
      name: newMedicine.name.trim(),
      generic: newMedicine.generic.trim() || newMedicine.name.trim(),
      brand: newMedicine.brand.trim() || newMedicine.name.trim(),
      sku: newMedicine.sku.trim(),
      category: newMedicine.category,
      manufacturer: newMedicine.manufacturer.trim(),
      price: parseFloat(newMedicine.price),
      stock: parseInt(newMedicine.stock),
      minStock: parseInt(newMedicine.minStock || 10),
      rack: newMedicine.rack || 'A1',
      tempRequirement: newMedicine.tempRequirement || 'Normal',
      gstRate: parseInt(newMedicine.gstRate || 12),
      rxRequired: !!newMedicine.rxRequired
    };
    setMedicines(medicines.map(m => m.id === editingMedicine.id ? updated : m));
    setAuditLogs([{ id: `LOG-${Date.now().toString().slice(-4)}`, timestamp: new Date().toLocaleString(), user: role || 'Admin', action: 'Medicine Updated', details: `${updated.name} (ID: ${updated.id}) updated` }, ...auditLogs]);
    alert(`${updated.name} updated successfully.`);
    setFormMode('add');
    setEditingMedicine(null);
    setNewMedicine(emptyForm);
  };

  // ── CANCEL EDIT ───────────────────────────────────────────────────────────
  const handleCancelEdit = () => {
    setFormMode('add');
    setEditingMedicine(null);
    setNewMedicine(emptyForm);
  };

  // ── DELETE ────────────────────────────────────────────────────────────────
  const handleDeleteMedicine = (id) => {
    const med = medicines.find(m => m.id === id);
    if (!med) return;
    if (window.confirm(`Permanently remove "${med.name}" from the catalog? This cannot be undone.`)) {
      setMedicines(medicines.filter(m => m.id !== id));
      setAuditLogs([{ id: `LOG-${Date.now().toString().slice(-4)}`, timestamp: new Date().toLocaleString(), user: role || 'Admin', action: 'Medicine Deleted', details: `${med.name} (SKU: ${med.sku}) removed from catalog` }, ...auditLogs]);
    }
  };

  // ── FILTER ────────────────────────────────────────────────────────────────
  const filteredMedicines = medicines.filter(m => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = !query || m.name.toLowerCase().includes(query) || m.generic.toLowerCase().includes(query) || m.sku.toLowerCase().includes(query);
    const matchesCat = categoryFilter === 'All' || m.category === categoryFilter;
    return matchesQuery && matchesCat;
  });

  const uniqueCategories = Array.from(new Set(medicines.map(m => m.category)));

  return {
    searchQuery, setSearchQuery,
    categoryFilter, setCategoryFilter,
    newMedicine, setNewMedicine,
    formMode,
    editingMedicine,
    handleAddMedicine,
    handleEditMedicine,
    handleUpdateMedicine,
    handleCancelEdit,
    handleDeleteMedicine,
    filteredMedicines,
    uniqueCategories,
    medicineCategories,
    manufacturers
  };
}
