import { useState } from 'react';
import { useDB } from '../../db/DBContext';
import { MedicineModel } from './MedicineModel';

export function useMedicineController(role) {
  const { medicines, setMedicines, inventoryLogs, setInventoryLogs } = useDB();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [newMedicine, setNewMedicine] = useState({
    name: '',
    generic: '',
    brand: '',
    sku: '',
    category: 'Analgesic',
    manufacturer: '',
    price: '',
    stock: '',
    minStock: '',
    rack: 'A1',
    tempRequirement: 'Normal',
    gstRate: '12',
    rxRequired: false
  });

  const handleAddMedicine = (e) => {
    e.preventDefault();
    const validation = MedicineModel.validate(newMedicine);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }

    const nextId = medicines.length > 0 ? Math.max(...medicines.map(m => m.id)) + 1 : 1;
    const newMedObj = MedicineModel.create(newMedicine, nextId);

    setMedicines([...medicines, newMedObj]);
    setInventoryLogs([
      {
        id: `TRX-${Date.now().toString().slice(-3)}`,
        date: new Date().toLocaleString(),
        medicineName: newMedObj.name,
        type: 'Stock In',
        qty: newMedObj.stock,
        user: role || 'Admin',
        remarks: 'New formulation registered in medicine_master'
      },
      ...inventoryLogs
    ]);

    alert('Medicine added to medicine_master catalog successfully.');
    // Reset form
    setNewMedicine({
      name: '',
      generic: '',
      brand: '',
      sku: '',
      category: 'Analgesic',
      manufacturer: '',
      price: '',
      stock: '',
      minStock: '',
      rack: 'A1',
      tempRequirement: 'Normal',
      gstRate: '12',
      rxRequired: false
    });
  };

  const filteredMedicines = medicines.filter(m => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = !query || 
      m.name.toLowerCase().includes(query) || 
      m.generic.toLowerCase().includes(query) || 
      m.sku.toLowerCase().includes(query);
    const matchesCat = categoryFilter === 'All' || m.category === categoryFilter;
    return matchesQuery && matchesCat;
  });

  // Extract unique categories for filter options
  const uniqueCategories = Array.from(new Set(medicines.map(m => m.category)));

  return {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    newMedicine,
    setNewMedicine,
    handleAddMedicine,
    filteredMedicines,
    uniqueCategories
  };
}
