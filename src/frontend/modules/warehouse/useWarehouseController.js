import { useState } from 'react';
import { useDB } from '../../db/DBContext';

export function useWarehouseController(role) {
  const {
    medicines,
    setMedicines,
    warehouseStock,
    setWarehouseStock,
    inventoryLogs,
    setInventoryLogs
  } = useDB();

  const [transferMedId, setTransferMedId] = useState(medicines[0]?.id || 1);
  const [transferQty, setTransferQty] = useState('');
  const [transferDirection, setTransferDirection] = useState('RackToWH');

  const handleWarehouseTransfer = (e) => {
    e.preventDefault();
    const qty = parseInt(transferQty);
    if (!qty || isNaN(qty) || qty <= 0) {
      alert('Enter a valid transfer quantity.');
      return;
    }

    const med = medicines.find(m => m.id === parseInt(transferMedId));
    if (!med) {
      alert('Selected medicine not found.');
      return;
    }

    if (transferDirection === 'RackToWH') {
      if (med.stock < qty) {
        alert(`Insufficient stock on Racks (Current Shelf Stock: ${med.stock} units).`);
        return;
      }

      setMedicines(medicines.map(m => 
        m.id === med.id ? { ...m, stock: m.stock - qty } : m
      ));

      const whItem = warehouseStock.find(w => w.medicineId === med.id);
      if (whItem) {
        setWarehouseStock(warehouseStock.map(w => 
          w.medicineId === med.id ? { ...w, qty: w.qty + qty } : w
        ));
      } else {
        setWarehouseStock([...warehouseStock, { 
          medicineId: med.id, 
          name: med.name, 
          qty: qty, 
          location: 'W-Overflow-Sect' 
        }]);
      }

      setInventoryLogs([
        {
          id: `TRX-${Date.now().toString().slice(-3)}`,
          date: new Date().toLocaleString(),
          medicineName: med.name,
          type: 'Stock Out',
          qty: qty,
          user: role || 'Admin',
          remarks: 'Pallet moved to warehouse_inventory'
        },
        ...inventoryLogs
      ]);

      alert(`Transferred ${qty} units of ${med.name} from Racks to Warehouse.`);
    } else {
      // WHToRack
      const whItem = warehouseStock.find(w => w.medicineId === med.id);
      if (!whItem || whItem.qty < qty) {
        alert(`Insufficient stock in Warehouse (Current Warehouse Stock: ${whItem ? whItem.qty : 0} units).`);
        return;
      }

      setWarehouseStock(warehouseStock.map(w => 
        w.medicineId === med.id ? { ...w, qty: w.qty - qty } : w
      ));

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
          remarks: 'Warehouse to active rack transfer'
        },
        ...inventoryLogs
      ]);

      alert(`Transferred ${qty} units of ${med.name} from Warehouse to Racks.`);
    }
    setTransferQty('');
  };

  return {
    medicines,
    warehouseStock,
    transferMedId,
    setTransferMedId,
    transferQty,
    setTransferQty,
    transferDirection,
    setTransferDirection,
    handleWarehouseTransfer
  };
}
