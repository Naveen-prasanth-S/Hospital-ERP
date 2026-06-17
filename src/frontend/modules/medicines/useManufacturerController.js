import { useState } from 'react';
import { useDB } from '../../db/DBContext';
import { ManufacturerModel } from './ManufacturerModel';

export function useManufacturerController() {
  const { manufacturers, setManufacturers, auditLogs, setAuditLogs } = useDB();

  const [newManufacturer, setNewManufacturer] = useState({ name: '', country: 'India', contactEmail: '', phone: '' });

  const handleAddManufacturer = (e) => {
    e.preventDefault();
    const validation = ManufacturerModel.validate(newManufacturer);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }
    const nextId = manufacturers.length > 0 ? Math.max(...manufacturers.map(m => m.id)) + 1 : 1;
    const created = ManufacturerModel.create(newManufacturer, nextId);
    setManufacturers([...manufacturers, created]);
    setAuditLogs([{ id: `LOG-${Date.now().toString().slice(-4)}`, timestamp: new Date().toLocaleString(), user: 'Admin', action: 'Manufacturer Added', details: `Manufacturer "${created.name}" registered` }, ...auditLogs]);
    alert(`Manufacturer "${created.name}" added successfully.`);
    setNewManufacturer({ name: '', country: 'India', contactEmail: '', phone: '' });
  };

  const handleDeleteManufacturer = (id) => {
    const mfr = manufacturers.find(m => m.id === id);
    if (!mfr) return;
    if (window.confirm(`Delete manufacturer "${mfr.name}"?`)) {
      setManufacturers(manufacturers.filter(m => m.id !== id));
    }
  };

  return {
    manufacturers,
    newManufacturer,
    setNewManufacturer,
    handleAddManufacturer,
    handleDeleteManufacturer
  };
}
