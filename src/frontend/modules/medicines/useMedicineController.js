import { useState, useEffect } from 'react';
import { useDB } from '../../db/DBContext';
import { MedicineModel } from './MedicineModel';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('pharmacy_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export function useMedicineController(role) {
  const { 
    setMedicines,
    inventoryLogs, setInventoryLogs, 
    medicineCategories, manufacturers, 
    auditLogs, setAuditLogs 
  } = useDB();

  const [medicinesList, setMedicinesList] = useState([]);
  const [loading, setLoading] = useState(false);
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
    rack: 'A1', tempRequirement: 'Normal', gstRate: '12', rxRequired: false,
    medicineType: 'Tablet'
  };

  const [newMedicine, setNewMedicine] = useState(emptyForm);

  // Helper to map backend fields to frontend fields
  const mapBackendToFrontend = (med) => ({
    id: med.id,
    name: med.medicineName,
    generic: med.genericName || '',
    brand: med.brandName || '',
    sku: med.skuCode,
    category: med.category?.name || 'Analgesic',
    manufacturer: med.manufacturer?.name || '',
    price: parseFloat(med.pricePerPiece),
    stock: med.stockQuantity,
    minStock: med.reorderLevel,
    rack: med.shelfLocation || 'A1',
    tempRequirement: med.storageType || 'Normal',
    gstRate: med.taxPercentage ? parseFloat(med.taxPercentage) : 12,
    rxRequired: !!med.requiresDoctorSlip,
    medicineType: med.companyName || 'Tablet',
    createdBy: med.createdBy || 'Admin Operator',
    description: med.description || 'Used for general healthcare and clinical management.'
  });

  // ── FETCH MEDICINES ────────────────────────────────────────────────────────
  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/medicines`, {
        headers: getAuthHeader(),
        params: { limit: 1000 }
      });
      if (response.data && response.data.success) {
        const mapped = (response.data.data.medicines || []).map(mapBackendToFrontend);
        setMedicinesList(mapped);
        setMedicines(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch medicines from backend:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch medicines on load
  useEffect(() => {
    fetchMedicines();
  }, []);

  // ── ADD ───────────────────────────────────────────────────────────────────
  const handleAddMedicine = async (e) => {
    e.preventDefault();
    const validation = MedicineModel.validate(newMedicine);
    if (!validation.isValid) { alert(validation.errors.join('\n')); return; }

    try {
      const payload = {
        medicineName: newMedicine.name.trim(),
        genericName: newMedicine.generic.trim() || newMedicine.name.trim(),
        brandName: newMedicine.brand.trim() || newMedicine.name.trim(),
        skuCode: newMedicine.sku.trim(),
        pricePerPiece: parseFloat(newMedicine.price),
        stockQuantity: parseInt(newMedicine.stock),
        reorderLevel: parseInt(newMedicine.minStock || 10),
        shelfLocation: newMedicine.rack || 'A1',
        storageType: newMedicine.tempRequirement || 'Normal',
        taxPercentage: parseFloat(newMedicine.gstRate || 12),
        requiresDoctorSlip: !!newMedicine.rxRequired,
        categoryName: newMedicine.category,
        manufacturerName: newMedicine.manufacturer,
        companyName: newMedicine.medicineType || 'Tablet'
      };

      const response = await axios.post(`${API_BASE_URL}/medicines`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        // Log to local context for activity feeds
        setInventoryLogs([{
          id: `TRX-${Date.now().toString().slice(-3)}`,
          date: new Date().toLocaleString(),
          medicineName: newMedicine.name,
          type: 'Stock In',
          qty: parseInt(newMedicine.stock),
          user: role || 'Admin',
          remarks: 'New formulation registered via backend api'
        }, ...inventoryLogs]);

        setAuditLogs([{
          id: `LOG-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toLocaleString(),
          user: role || 'Admin',
          action: 'Medicine Added',
          details: `${newMedicine.name} (SKU: ${newMedicine.sku}) added to catalog`
        }, ...auditLogs]);

        alert('Medicine added to medicine_master catalog successfully.');
        setNewMedicine(emptyForm);
        fetchMedicines();
      } else {
        alert(response.data.message || 'Failed to add medicine.');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to connect to backend.');
    }
  };

  // ── OPEN EDIT FORM ────────────────────────────────────────────────────────
  const handleEditMedicine = (med) => {
    setEditingMedicine(med);
    setNewMedicine({
      name: med.name, generic: med.generic, brand: med.brand, sku: med.sku,
      category: med.category, manufacturer: med.manufacturer,
      price: med.price, stock: med.stock, minStock: med.minStock,
      rack: med.rack, tempRequirement: med.tempRequirement,
      gstRate: String(med.gstRate), rxRequired: med.rxRequired,
      medicineType: med.medicineType || 'Tablet'
    });
    setFormMode('edit');
  };

  // ── SAVE EDIT ─────────────────────────────────────────────────────────────
  const handleUpdateMedicine = async (e) => {
    e.preventDefault();
    const validation = MedicineModel.validate(newMedicine);
    if (!validation.isValid) { alert(validation.errors.join('\n')); return; }

    try {
      const payload = {
        medicineName: newMedicine.name.trim(),
        genericName: newMedicine.generic.trim() || newMedicine.name.trim(),
        brandName: newMedicine.brand.trim() || newMedicine.name.trim(),
        skuCode: newMedicine.sku.trim(),
        pricePerPiece: parseFloat(newMedicine.price),
        stockQuantity: parseInt(newMedicine.stock),
        reorderLevel: parseInt(newMedicine.minStock || 10),
        shelfLocation: newMedicine.rack || 'A1',
        storageType: newMedicine.tempRequirement || 'Normal',
        taxPercentage: parseFloat(newMedicine.gstRate || 12),
        requiresDoctorSlip: !!newMedicine.rxRequired,
        categoryName: newMedicine.category,
        manufacturerName: newMedicine.manufacturer,
        companyName: newMedicine.medicineType || 'Tablet'
      };

      const response = await axios.put(`${API_BASE_URL}/medicines/${editingMedicine.id}`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        setAuditLogs([{
          id: `LOG-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toLocaleString(),
          user: role || 'Admin',
          action: 'Medicine Updated',
          details: `${newMedicine.name} (ID: ${editingMedicine.id}) updated`
        }, ...auditLogs]);

        alert(`${newMedicine.name} updated successfully.`);
        setFormMode('add');
        setEditingMedicine(null);
        setNewMedicine(emptyForm);
        fetchMedicines();
      } else {
        alert(response.data.message || 'Failed to update medicine.');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update medicine.');
    }
  };

  // ── CANCEL EDIT ───────────────────────────────────────────────────────────
  const handleCancelEdit = () => {
    setFormMode('add');
    setEditingMedicine(null);
    setNewMedicine(emptyForm);
  };

  // ── DELETE ────────────────────────────────────────────────────────────────
  const handleDeleteMedicine = async (id) => {
    const med = medicinesList.find(m => m.id === id);
    if (!med) return;
    if (window.confirm(`Permanently remove "${med.name}" from the catalog? This cannot be undone.`)) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/medicines/${id}`, {
          headers: getAuthHeader()
        });

        if (response.data && response.data.success) {
          setAuditLogs([{
            id: `LOG-${Date.now().toString().slice(-4)}`,
            timestamp: new Date().toLocaleString(),
            user: role || 'Admin',
            action: 'Medicine Deleted',
            details: `${med.name} (SKU: ${med.sku}) removed from catalog`
          }, ...auditLogs]);

          alert('Medicine removed successfully.');
          fetchMedicines();
        } else {
          alert(response.data.message || 'Failed to delete medicine.');
        }
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete medicine.');
      }
    }
  };

  // ── FILTER ────────────────────────────────────────────────────────────────
  const filteredMedicines = medicinesList.filter(m => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = !query || m.name.toLowerCase().includes(query) || m.generic.toLowerCase().includes(query) || m.sku.toLowerCase().includes(query);
    const matchesCat = categoryFilter === 'All' || m.category === categoryFilter;
    return matchesQuery && matchesCat;
  });

  const uniqueCategories = Array.from(new Set(medicinesList.map(m => m.category)));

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
    manufacturers,
    loading
  };
}
