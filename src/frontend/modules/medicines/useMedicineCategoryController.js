import { useState } from 'react';
import { useDB } from '../../db/DBContext';
import { MedicineCategoryModel } from './MedicineCategoryModel';

export function useMedicineCategoryController() {
  const { medicineCategories, setMedicineCategories, auditLogs, setAuditLogs } = useDB();

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  const handleAddCategory = (e) => {
    e.preventDefault();
    const validation = MedicineCategoryModel.validate(newCategory);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }
    const nextId = medicineCategories.length > 0 ? Math.max(...medicineCategories.map(c => c.id)) + 1 : 1;
    const created = MedicineCategoryModel.create(newCategory, nextId);
    setMedicineCategories([...medicineCategories, created]);
    setAuditLogs([{ id: `LOG-${Date.now().toString().slice(-4)}`, timestamp: new Date().toLocaleString(), user: 'Admin', action: 'Category Added', details: `Medicine category "${created.name}" registered` }, ...auditLogs]);
    alert(`Category "${created.name}" added successfully.`);
    setNewCategory({ name: '', description: '' });
  };

  const handleDeleteCategory = (id) => {
    const cat = medicineCategories.find(c => c.id === id);
    if (!cat) return;
    if (window.confirm(`Delete category "${cat.name}"? This cannot be undone.`)) {
      setMedicineCategories(medicineCategories.filter(c => c.id !== id));
    }
  };

  return {
    medicineCategories,
    newCategory,
    setNewCategory,
    handleAddCategory,
    handleDeleteCategory
  };
}
