import { useState, useEffect, useMemo } from 'react';
import { useDB } from '../../db/DBContext';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('pharmacy_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const initialRacks = [
  { id: 'RACK-A', name: 'Rack A', code: 'A', type: 'Dry Storage', category: 'Tablets', maxCapacity: 500, location: 'Front Counter A', description: 'Primary tablets shelf', status: 'Active' },
  { id: 'RACK-B', name: 'Rack B', code: 'B', type: 'Dry Storage', category: 'Syrups', maxCapacity: 400, location: 'Shelf Row B', description: 'Liquid bottles storage', status: 'Active' },
  { id: 'RACK-C', name: 'Rack C', code: 'C', type: 'Dry Storage', category: 'Injections', maxCapacity: 300, location: 'Dispenser Desk C', description: 'Controlled injections space', status: 'Active' },
  { id: 'RACK-D', name: 'Rack D', code: 'D', type: 'Dry Storage', category: 'Ointments', maxCapacity: 300, location: 'Rear Shelf D', description: 'Ointments and gels', status: 'Active' },
  { id: 'RACK-COLD', name: 'Cold Rack', code: 'COLD', type: 'Refrigerated', category: 'Insulins / Vaccines', maxCapacity: 200, location: 'Cold Chain Freezer', description: 'Insulins & vaccine storage', status: 'Active' },
  { id: 'RACK-WH', name: 'Warehouse Rack', code: 'WH', type: 'Bulk Storage', category: 'Warehouse Stock', maxCapacity: 1000, location: 'Back Warehouse', description: 'Excess inventory backup', status: 'Active' }
];

export function useRackController(role) {
  const { notifications: dbNotifications, setNotifications: setDbNotifications } = useDB();

  // ──────────────────────────────────────────────────────────
  // VIEW STATE MANAGEMENT (Sub-pages)
  // ──────────────────────────────────────────────────────────
  const [viewState, setViewState] = useState('dashboard');
  const [selectedRackId, setSelectedRackId] = useState('RACK-A');
  const [selectedCompId, setSelectedCompId] = useState('COMP-A1');
  const [activeModal, setActiveModal] = useState(null);

  // ──────────────────────────────────────────────────────────
  // REACTIVE STATE (Synchronized with Backend)
  // ──────────────────────────────────────────────────────────
  const [racks, setRacks] = useState([]);
  const [compartments, setCompartments] = useState([]);
  const [storedMedicines, setStoredMedicines] = useState([]);
  const [transferHistory, setTransferHistory] = useState([]);
  const [medicinesCatalog, setMedicinesCatalog] = useState([]);
  const [loading, setLoading] = useState(false);

  const [localNotifications, setLocalNotifications] = useState([]);

  // ──────────────────────────────────────────────────────────
  // HELPER UTILITIES
  // ──────────────────────────────────────────────────────────
  const addNotification = (text) => {
    setLocalNotifications(prev => [{ id: Date.now(), text }, ...prev]);
  };

  const pushGlobalNotification = (message, type = 'warning') => {
    const newNotif = {
      id: `NOTIF-${Date.now()}`,
      type,
      message,
      time: new Date().toLocaleString(),
      resolved: false,
      source: 'rack-management'
    };
    setDbNotifications(prev => [newNotif, ...prev]);
  };

  const getCompartmentUsage = (compId) => {
    return storedMedicines
      .filter(m => m.compartmentId === compId)
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  const getRackUsage = (rackId) => {
    const associatedComps = compartments.filter(c => c.rackId === rackId);
    return associatedComps.reduce((sum, c) => sum + getCompartmentUsage(c.id), 0);
  };

  const getRackTotalCapacity = (rackId) => {
    const associatedComps = compartments.filter(c => c.rackId === rackId);
    return associatedComps.reduce((sum, c) => sum + c.maxCapacity, 0);
  };

  // Fetch all database records
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [racksRes, transfersRes, medicinesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/racks`, { headers: getAuthHeader() }),
        axios.get(`${API_BASE_URL}/racks/transfers`, { headers: getAuthHeader() }),
        axios.get(`${API_BASE_URL}/medicines`, { headers: getAuthHeader(), params: { limit: 1000 } })
      ]);

      let backendRacks = [];
      if (racksRes.data && racksRes.data.success) {
        backendRacks = racksRes.data.data || [];
      }

      // Automatically seed initial racks and compartments if the DB is empty
      if (backendRacks.length === 0) {
        console.log("Seeding default racks and compartments...");
        for (const r of initialRacks) {
          await axios.post(`${API_BASE_URL}/racks`, {
            id: r.id,
            name: r.name,
            code: r.code,
            type: r.type,
            category: r.category,
            capacity: r.maxCapacity,
            location: r.location,
            description: r.description,
            status: r.status,
            createdBy: 'Admin',
            createdDate: new Date().toISOString().substring(0, 10)
          }, { headers: getAuthHeader() });
          
          const compCount = r.id === 'RACK-WH' ? 2 : 5;
          const compCapacity = Math.floor(r.maxCapacity / compCount);
          for (let i = 1; i <= compCount; i++) {
            const compName = r.id === 'RACK-WH' ? `W-Bin${i}` : `${r.code}${i}`;
            const compId = r.id === 'RACK-WH' ? `COMP-WH${i}` : `COMP-${r.code.toUpperCase()}-${compName}`;
            await axios.post(`${API_BASE_URL}/racks/${r.id}/compartments`, {
              id: compId,
              name: compName,
              category: r.category,
              suitableType: r.id === 'RACK-WH' ? 'Bulk Boxes' : (r.id === 'RACK-COLD' ? 'Vials' : (r.id === 'RACK-B' ? 'Bottles' : (r.id === 'RACK-D' ? 'Tubes' : 'Boxes'))),
              maxCapacity: compCapacity,
              description: `Automated slot ${compName}`,
              status: 'Active',
              createdBy: 'Admin',
              createdDate: new Date().toISOString().substring(0, 10)
            }, { headers: getAuthHeader() });
          }
        }
        
        // Seed default medicine stock allocations if catalog has medicines
        const defaultMeds = [
          { name: 'Calpol 650mg', brandName: 'Calpol', skuCode: 'SKU-CAL-001', batchNumber: 'B-CALP42', qty: 100, compId: 'COMP-A1', price: 32.50 },
          { name: 'Amoxicillin 500mg', brandName: 'Novamox', skuCode: 'SKU-AMX-003', batchNumber: 'B-AMX99', qty: 30, compId: 'COMP-A2', price: 85.00 },
          { name: 'Lipitor 10mg', brandName: 'Lipitor', skuCode: 'SKU-LIP-004', batchNumber: 'B-LIP09', qty: 60, compId: 'COMP-B1', price: 115.00 },
          { name: 'Pantocid 40mg', brandName: 'Pantocid', skuCode: 'SKU-PAN-007', batchNumber: 'B-PAN88', qty: 100, compId: 'COMP-B2', price: 65.00 },
          { name: 'Insulin Glargine', brandName: 'Lantus', skuCode: 'SKU-INS-002', batchNumber: 'B-INS20', qty: 15, compId: 'COMP-COLD1', price: 420.00 },
          { name: 'Covishield Vaccine', brandName: 'Covishield', skuCode: 'SKU-COV-005', batchNumber: 'B-COV55', qty: 45, compId: 'COMP-COLD2', price: 780.00 }
        ];

        let dbMeds = medicinesRes.data?.data?.medicines || [];
        // If DB has no medicines at all, create calpol etc.
        if (dbMeds.length === 0) {
          for (const m of defaultMeds) {
            await axios.post(`${API_BASE_URL}/medicines`, {
              medicineName: m.name,
              brandName: m.brandName,
              genericName: m.name,
              pricePerPiece: m.price,
              stockQuantity: m.qty,
              skuCode: m.skuCode
            }, { headers: getAuthHeader() });
          }
          // Reload medicines
          const freshMedsRes = await axios.get(`${API_BASE_URL}/medicines`, { headers: getAuthHeader(), params: { limit: 1000 } });
          dbMeds = freshMedsRes.data?.data?.medicines || [];
        }

        // Allocate default medicines to compartments
        for (const m of defaultMeds) {
          const medRecord = dbMeds.find(d => d.medicineName.toLowerCase() === m.name.toLowerCase());
          if (medRecord) {
            await axios.post(`${API_BASE_URL}/racks/allocate`, {
              compartmentId: m.compId,
              medicineId: medRecord.id,
              qty: m.qty,
              batchNumber: m.batchNumber
            }, { headers: getAuthHeader() });
          }
        }

        // Recurse to load freshly seeded data
        return fetchAllData();
      }

      // 1. Map Racks
      const mappedRacks = backendRacks.map(r => ({
        id: r.id,
        name: r.name,
        code: r.code,
        type: r.type || 'Dry Storage',
        category: r.category || 'General',
        maxCapacity: r.capacity,
        location: r.location || 'Counter Area',
        description: r.description || '',
        status: r.status,
        createdBy: r.createdBy || 'Admin',
        createdDate: r.createdDate || r.createdAt?.substring(0, 10) || ''
      }));
      setRacks(mappedRacks);

      // 2. Map Compartments
      const allComps = [];
      backendRacks.forEach(r => {
        (r.compartments || []).forEach(c => {
          allComps.push({
            id: c.id,
            rackId: c.rackId,
            name: c.name,
            category: c.category || 'General',
            suitableType: c.suitableType || 'Boxes',
            maxCapacity: c.maxCapacity,
            description: c.description || '',
            status: c.status,
            createdBy: c.createdBy || 'Admin',
            createdDate: c.createdDate || c.createdAt?.substring(0, 10) || ''
          });
        });
      });
      setCompartments(allComps);

      // 3. Map Stored Medicines
      const allMeds = [];
      backendRacks.forEach(r => {
        (r.compartments || []).forEach(c => {
          (c.medicineLocations || []).forEach(ml => {
            allMeds.push({
              id: ml.medicineId,
              name: ml.medicine?.medicineName || 'Unknown Medicine',
              brandName: ml.medicine?.brandName || ml.medicine?.medicineName || 'N/A',
              batchNumber: ml.batchNumber || 'B-GENERIC',
              quantity: ml.qty,
              unit: r.id === 'RACK-COLD' ? 'Vials' : 'Boxes',
              supplier: ml.medicine?.supplierId || 'Generic Supplier',
              addedBy: 'Admin',
              addedDate: ml.createdAt?.substring(0, 10) || '',
              compartmentId: c.id
            });
          });
        });
      });
      setStoredMedicines(allMeds);

      // 4. Map Transfer history
      if (transfersRes.data && transfersRes.data.success) {
        const transfers = transfersRes.data.data || [];
        setTransferHistory(transfers.map(t => ({
          transactionId: t.id,
          transferType: t.transferType,
          source: t.fromLocation,
          destination: t.toRack,
          medicineName: t.medicineName || 'Unknown Medicine',
          batchNumber: t.batchNumber || 'N/A',
          quantity: t.qty,
          doneBy: t.transferredBy || 'Admin',
          dateTime: t.createdAt ? new Date(t.createdAt).toLocaleString() : '',
          status: t.status || 'Completed'
        })));
      }

      // Save medicines list to catalog lookup state
      if (medicinesRes.data && medicinesRes.data.success) {
        setMedicinesCatalog(medicinesRes.data.data.medicines || []);
      }

    } catch (err) {
      console.error('Failed to fetch backend racks database data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ──────────────────────────────────────────────────────────
  // DERIVED STATISTICS & ANALYTICS
  // ──────────────────────────────────────────────────────────
  const dashboardStats = useMemo(() => {
    const totalRacks = racks.length;
    const totalComps = compartments.length;
    const fullComps = compartments.filter(c => getCompartmentUsage(c.id) >= c.maxCapacity).length;
    const availComps = totalComps - fullComps;
    const whStock = storedMedicines
      .filter(m => m.compartmentId.startsWith('COMP-WH'))
      .reduce((sum, item) => sum + item.quantity, 0);
    const r2rTransfersCount = transferHistory.filter(t => t.transferType === 'Rack to Rack').length;
    const r2wTransfersCount = transferHistory.filter(t => t.transferType === 'Rack to Warehouse').length;
    return { totalRacks, totalComps, fullComps, availComps, whStock, r2rTransfersCount, r2wTransfersCount };
  }, [racks, compartments, storedMedicines, transferHistory]);

  const activeRack = useMemo(() => racks.find(r => r.id === selectedRackId), [racks, selectedRackId]);
  const activeCompartments = useMemo(() => compartments.filter(c => c.rackId === selectedRackId), [compartments, selectedRackId]);
  const activeCompartment = useMemo(() => compartments.find(c => c.id === selectedCompId), [compartments, selectedCompId]);
  const activeCompartmentUsage = useMemo(() => getCompartmentUsage(selectedCompId), [storedMedicines, selectedCompId]);
  const activeCompartmentMeds = useMemo(() => storedMedicines.filter(m => m.compartmentId === selectedCompId), [storedMedicines, selectedCompId]);

  // ──────────────────────────────────────────────────────────
  // ADD NEW RACK FORM STATE & HANDLER
  // ──────────────────────────────────────────────────────────
  const [rackNameInput, setRackNameInput] = useState('');
  const [rackCodeInput, setRackCodeInput] = useState('');
  const [rackTypeInput, setRackTypeInput] = useState('Dry Storage');
  const [rackCatInput, setRackCatInput] = useState('');
  const [rackCapInput, setRackCapInput] = useState('500');
  const [rackCompCountInput, setRackCompCountInput] = useState('5');
  const [rackLocationInput, setRackLocationInput] = useState('');
  const [rackDescInput, setRackDescInput] = useState('');
  const [rackStatusInput, setRackStatusInput] = useState('Active');

  const submitNewRack = async (e) => {
    e.preventDefault();
    if (!rackNameInput.trim() || !rackCodeInput.trim()) return;
    const targetId = `RACK-${rackCodeInput.trim().toUpperCase()}`;
    
    try {
      const payload = {
        id: targetId,
        name: rackNameInput.trim(),
        code: rackCodeInput.trim().toUpperCase(),
        type: rackTypeInput,
        category: rackCatInput || 'General',
        capacity: parseInt(rackCapInput) || 500,
        location: rackLocationInput || 'Counter Area',
        description: rackDescInput || '',
        status: rackStatusInput,
        createdBy: role || 'Admin',
        createdDate: new Date().toISOString().substring(0, 10)
      };

      const response = await axios.post(`${API_BASE_URL}/racks`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        const compCount = parseInt(rackCompCountInput) || 5;
        const compCapacity = Math.floor(payload.maxCapacity / compCount);
        
        for (let i = 1; i <= compCount; i++) {
          const compName = `${payload.code}${i}`;
          await axios.post(`${API_BASE_URL}/racks/${targetId}/compartments`, {
            id: `COMP-${payload.code.toUpperCase()}-${compName}`,
            name: compName,
            category: payload.category,
            suitableType: 'Boxes',
            maxCapacity: compCapacity,
            description: `Automated slot ${compName}`,
            status: 'Active',
            createdBy: role || 'Admin',
            createdDate: new Date().toISOString().substring(0, 10)
          }, { headers: getAuthHeader() });
        }

        addNotification(`Rack ${payload.name} created successfully`);
        addNotification('Capacity updated successfully');
        setActiveModal(null);
        setRackNameInput(''); setRackCodeInput(''); setRackCatInput('');
        setRackLocationInput(''); setRackDescInput(''); setRackCompCountInput('5');
        
        await fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to create new rack.');
    }
  };

  // ──────────────────────────────────────────────────────────
  // ADD NEW SUB-RACK (COMPARTMENT) FORM STATE & HANDLER
  // ──────────────────────────────────────────────────────────
  const [compNameInput, setCompNameInput] = useState('');
  const [compCatInput, setCompCatInput] = useState('');
  const [compTypeInput, setCompTypeInput] = useState('Boxes');
  const [compCapInput, setCompCapInput] = useState('100');
  const [compDescInput, setCompDescInput] = useState('');
  const [compStatusInput, setCompStatusInput] = useState('Active');

  const submitNewCompartment = async (e) => {
    e.preventDefault();
    if (!compNameInput.trim()) return;
    const genCompId = `COMP-${activeRack.code.toUpperCase()}-${compNameInput.trim().toUpperCase()}`;
    
    try {
      const payload = {
        id: genCompId,
        name: compNameInput.trim(),
        category: compCatInput || 'General',
        suitableType: compTypeInput,
        maxCapacity: parseInt(compCapInput) || 100,
        description: compDescInput || 'Shelf Partition Sub-Rack',
        status: compStatusInput,
        createdBy: role || 'Admin',
        createdDate: new Date().toISOString().substring(0, 10)
      };

      const response = await axios.post(`${API_BASE_URL}/racks/${selectedRackId}/compartments`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        addNotification(`${payload.name} sub-rack added successfully`);
        addNotification('Capacity updated successfully');
        setActiveModal(null);
        setCompNameInput(''); setCompCatInput(''); setCompDescInput('');
        
        await fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to create new compartment.');
    }
  };

  // ──────────────────────────────────────────────────────────
  // ADD MEDICINE FORM STATE & HANDLER
  // ──────────────────────────────────────────────────────────
  const [medNameInput, setMedNameInput] = useState('');
  const [medBrandInput, setMedBrandInput] = useState('');
  const [medBatchInput, setMedBatchInput] = useState('');
  const [medQtyInput, setMedQtyInput] = useState('50');
  const [medUnitInput, setMedUnitInput] = useState('Boxes');
  const [medSupplierInput, setMedSupplierInput] = useState('');

  const submitAddMedicine = async (e) => {
    e.preventDefault();
    if (!medNameInput.trim() || !medBatchInput.trim()) return;
    const qtyVal = parseInt(medQtyInput) || 10;
    if (activeCompartmentUsage + qtyVal > activeCompartment.maxCapacity) {
      alert(`Capacity exceeded! Maximum allowed space left: ${activeCompartment.maxCapacity - activeCompartmentUsage} units.`);
      return;
    }

    try {
      let targetMedId = null;
      const matchedMed = medicinesCatalog.find(
        m => m.medicineName.toLowerCase() === medNameInput.trim().toLowerCase() ||
             m.brandName?.toLowerCase() === medNameInput.trim().toLowerCase()
      );

      if (matchedMed) {
        targetMedId = matchedMed.id;
      } else {
        const newMedRes = await axios.post(`${API_BASE_URL}/medicines`, {
          medicineName: medNameInput.trim(),
          brandName: medBrandInput.trim() || medNameInput.trim(),
          genericName: medNameInput.trim(),
          pricePerPiece: 10.00,
          stockQuantity: qtyVal,
          skuCode: `SKU-${medNameInput.trim().slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`
        }, { headers: getAuthHeader() });
        
        if (newMedRes.data && newMedRes.data.success) {
          targetMedId = newMedRes.data.data.id;
        } else {
          alert('Failed to register medicine in catalog.');
          return;
        }
      }

      const response = await axios.post(`${API_BASE_URL}/racks/allocate`, {
        compartmentId: selectedCompId,
        medicineId: targetMedId,
        qty: qtyVal,
        batchNumber: medBatchInput.trim().toUpperCase()
      }, { headers: getAuthHeader() });

      if (response.data && response.data.success) {
        addNotification(`Medicine successfully allocated: ${medNameInput.trim()} to ${activeCompartment.name}`);
        addNotification('Capacity updated successfully');
        if (activeCompartmentUsage + qtyVal >= activeCompartment.maxCapacity) {
          addNotification(`Rack ${activeCompartment.name} is full`);
        }
        setActiveModal(null);
        setMedNameInput(''); setMedBrandInput(''); setMedBatchInput(''); setMedSupplierInput('');
        
        await fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to allocate medicine.');
    }
  };

  // ──────────────────────────────────────────────────────────
  // TRANSFER FORM STATES
  // ──────────────────────────────────────────────────────────
  const [xFromRack, setXFromRack] = useState('RACK-A');
  const [xFromComp, setXFromComp] = useState('COMP-A1');
  const [xToRack, setXToRack] = useState('RACK-B');
  const [xToComp, setXToComp] = useState('COMP-B1');
  const [xWHName, setXWHName] = useState('COMP-WH1');
  const [xMedName, setXMedName] = useState('');
  const [xBatch, setXBatch] = useState('');
  const [xQty, setXQty] = useState('25');
  const [xRemarks, setXRemarks] = useState('');
  const [xReason, setXReason] = useState('');

  const handleSourceCompChange = (compId) => {
    setXFromComp(compId);
    const availableMeds = storedMedicines.filter(m => m.compartmentId === compId);
    if (availableMeds.length > 0) { setXMedName(availableMeds[0].name); setXBatch(availableMeds[0].batchNumber); }
    else { setXMedName(''); setXBatch(''); }
  };

  const handleWHCompChange = (compId) => {
    setXWHName(compId);
    const availableMeds = storedMedicines.filter(m => m.compartmentId === compId);
    if (availableMeds.length > 0) { setXMedName(availableMeds[0].name); setXBatch(availableMeds[0].batchNumber); }
    else { setXMedName(''); setXBatch(''); }
  };

  const submitRackToRack = async (e) => {
    e.preventDefault();
    const qtyVal = parseInt(xQty);
    const sourceComp = compartments.find(c => c.id === xFromComp);
    const destComp = compartments.find(c => c.id === xToComp);
    if (!sourceComp || !destComp || !xMedName.trim() || isNaN(qtyVal) || qtyVal <= 0) return;
    
    const sourceMed = storedMedicines.find(m => m.compartmentId === xFromComp && m.name === xMedName);
    if (!sourceMed || sourceMed.quantity < qtyVal) {
      alert(`Insufficient stock. Available in ${sourceComp.name}: ${sourceMed ? sourceMed.quantity : 0} units.`); return;
    }
    const destUsage = getCompartmentUsage(xToComp);
    if (destUsage + qtyVal > destComp.maxCapacity) {
      alert(`Destination capacity exceeded. Space available: ${destComp.maxCapacity - destUsage} units.`); return;
    }

    try {
      const payload = {
        sourceCompId: xFromComp,
        destCompId: xToComp,
        medicineId: sourceMed.id,
        medicineName: xMedName,
        qty: qtyVal,
        transferredBy: role || 'Admin',
        batchNumber: sourceMed.batchNumber || 'B-GENERIC',
        remarks: xRemarks.trim() || 'N/A',
        transferType: 'Rack to Rack'
      };

      const response = await axios.post(`${API_BASE_URL}/racks/transfer`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        addNotification('Stock transferred successfully');
        addNotification(`Stock moved from ${sourceComp.name} to ${destComp.name}`);
        addNotification('Capacity updated successfully');
        setActiveModal(null);
        
        await fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to perform transfer.');
    }
  };

  const submitRackToWarehouse = async (e) => {
    e.preventDefault();
    const qtyVal = parseInt(xQty);
    const sourceComp = compartments.find(c => c.id === xFromComp);
    const whComp = compartments.find(c => c.id === xWHName);
    if (!sourceComp || !xMedName.trim() || isNaN(qtyVal) || qtyVal <= 0 || !whComp) return;
    
    const sourceMed = storedMedicines.find(m => m.compartmentId === xFromComp && m.name === xMedName);
    if (!sourceMed || sourceMed.quantity < qtyVal) {
      alert(`Insufficient stock. Available in ${sourceComp.name}: ${sourceMed ? sourceMed.quantity : 0} units.`); return;
    }

    try {
      const payload = {
        sourceCompId: xFromComp,
        destCompId: xWHName,
        medicineId: sourceMed.id,
        medicineName: xMedName,
        qty: qtyVal,
        transferredBy: role || 'Admin',
        batchNumber: sourceMed.batchNumber || 'B-GENERIC',
        remarks: xRemarks.trim() || 'N/A',
        transferType: 'Rack to Warehouse'
      };

      const response = await axios.post(`${API_BASE_URL}/racks/transfer`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        addNotification('Stock moved to warehouse successfully');
        addNotification(`Stock moved from ${sourceComp.name} to Warehouse`);
        addNotification('Capacity updated successfully');
        setActiveModal(null);
        
        await fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to perform transfer.');
    }
  };

  const submitWarehouseToRack = async (e) => {
    e.preventDefault();
    const qtyVal = parseInt(xQty);
    const destComp = compartments.find(c => c.id === xToComp);
    const whComp = compartments.find(c => c.id === xWHName);
    if (!destComp || !xMedName.trim() || isNaN(qtyVal) || qtyVal <= 0 || !whComp) return;
    
    const sourceMed = storedMedicines.find(m => m.compartmentId === xWHName && m.name === xMedName);
    if (!sourceMed || sourceMed.quantity < qtyVal) {
      alert(`Insufficient stock in warehouse sub-rack. Available: ${sourceMed ? sourceMed.quantity : 0} units.`); return;
    }
    const destUsage = getCompartmentUsage(xToComp);
    if (destUsage + qtyVal > destComp.maxCapacity) {
      alert(`Destination capacity exceeded. Space available: ${destComp.maxCapacity - destUsage} units.`); return;
    }

    try {
      const payload = {
        sourceCompId: xWHName,
        destCompId: xToComp,
        medicineId: sourceMed.id,
        medicineName: xMedName,
        qty: qtyVal,
        transferredBy: role || 'Admin',
        batchNumber: sourceMed.batchNumber || 'B-GENERIC',
        remarks: xRemarks.trim() || 'N/A',
        transferType: 'Warehouse to Rack'
      };

      const response = await axios.post(`${API_BASE_URL}/racks/transfer`, payload, {
        headers: getAuthHeader()
      });

      if (response.data && response.data.success) {
        addNotification('Stock moved from warehouse to rack successfully');
        addNotification(`Stock moved from Warehouse to ${destComp.name}`);
        addNotification('Capacity updated successfully');
        setActiveModal(null);
        
        await fetchAllData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to perform transfer.');
    }
  };

  // ──────────────────────────────────────────────────────────
  // STOCK REQUEST FROM WAREHOUSE (Cross-module notification)
  // ──────────────────────────────────────────────────────────
  const [reqMedName, setReqMedName] = useState('');
  const [reqQty, setReqQty] = useState('50');
  const [reqReason, setReqReason] = useState('');
  const [reqRackId, setReqRackId] = useState('COMP-A1');

  const submitStockRequest = (e) => {
    e.preventDefault();
    if (!reqMedName.trim() || !reqQty || parseInt(reqQty) <= 0) {
      alert('Please fill in medicine name and a valid quantity.'); return;
    }
    const qtyVal = parseInt(reqQty);
    const rackLabel = compartments.find(c => c.id === reqRackId)?.name || reqRackId;
    const message = `📦 Stock Request: Rack [${rackLabel}] requested ${qtyVal} units of "${reqMedName.trim()}" from Warehouse. Reason: ${reqReason.trim() || 'Low stock'}`;

    pushGlobalNotification(message, 'warning');
    addNotification(`Stock request sent: ${qtyVal} units of ${reqMedName.trim()}`);

    // Create a local entry to represent the pending request in history
    const newTxn = {
      transactionId: `TXN-REQ-${Date.now().toString().slice(-4)}`,
      transferType: 'Stock Request to Warehouse',
      source: `Rack [${rackLabel}]`,
      destination: 'Warehouse',
      medicineName: reqMedName.trim(),
      batchNumber: 'PENDING',
      quantity: qtyVal,
      doneBy: role || 'Admin',
      dateTime: new Date().toLocaleString(),
      status: 'Pending Approval'
    };
    setTransferHistory(prev => [newTxn, ...prev]);

    alert(`✅ Stock request for ${qtyVal} units of "${reqMedName.trim()}" has been submitted to Warehouse Management. The warehouse admin will be notified.`);
    setActiveModal(null);
    setReqMedName(''); setReqQty('50'); setReqReason('');
  };

  // ──────────────────────────────────────────────────────────
  // TRANSACTION LEDGER FILTERS
  // ──────────────────────────────────────────────────────────
  const [filterType, setFilterType] = useState('All');
  const [filterFromRack, setFilterFromRack] = useState('All');
  const [filterToRack, setFilterToRack] = useState('All');
  const [filterMedName, setFilterMedName] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredHistory = useMemo(() => {
    return transferHistory.filter(t => {
      const typeMatch = filterType === 'All' || t.transferType === filterType;
      const fromMatch = filterFromRack === 'All' || t.source.includes(filterFromRack);
      const toMatch = filterToRack === 'All' || t.destination.includes(filterToRack);
      const medMatch = !filterMedName.trim() || t.medicineName.toLowerCase().includes(filterMedName.toLowerCase());
      const dateMatch = !filterDate || t.dateTime.includes(filterDate);
      const statusMatch = filterStatus === 'All' || t.status === filterStatus;
      return typeMatch && fromMatch && toMatch && medMatch && dateMatch && statusMatch;
    });
  }, [transferHistory, filterType, filterFromRack, filterToRack, filterMedName, filterDate, filterStatus]);

  // ──────────────────────────────────────────────────────────
  // EXPOSED INTERFACE
  // ──────────────────────────────────────────────────────────
  return {
    viewState, setViewState, selectedRackId, setSelectedRackId,
    selectedCompId, setSelectedCompId, activeModal, setActiveModal,
    racks, compartments, storedMedicines, transferHistory, localNotifications,
    dashboardStats, activeRack, activeCompartments, activeCompartment,
    activeCompartmentUsage, activeCompartmentMeds, filteredHistory,
    getCompartmentUsage, getRackUsage, getRackTotalCapacity, addNotification,
    
    // New Rack form
    rackNameInput, setRackNameInput, rackCodeInput, setRackCodeInput,
    rackTypeInput, setRackTypeInput, rackCatInput, setRackCatInput,
    rackCapInput, setRackCapInput, rackCompCountInput, setRackCompCountInput,
    rackLocationInput, setRackLocationInput, rackDescInput, setRackDescInput,
    rackStatusInput, setRackStatusInput, submitNewRack,
    
    // New Compartment form
    compNameInput, setCompNameInput, compCatInput, setCompCatInput,
    compTypeInput, setCompTypeInput, compCapInput, setCompCapInput,
    compDescInput, setCompDescInput, compStatusInput, setCompStatusInput,
    submitNewCompartment,
    
    // Add Medicine form
    medNameInput, setMedNameInput, medBrandInput, setMedBrandInput,
    medBatchInput, setMedBatchInput, medQtyInput, setMedQtyInput,
    medUnitInput, setMedUnitInput, medSupplierInput, setMedSupplierInput,
    submitAddMedicine,
    
    // Transfer forms
    xFromRack, setXFromRack, xFromComp, setXFromComp,
    xToRack, setXToRack, xToComp, setXToComp,
    xWHName, setXWHName, xMedName, setXMedName,
    xBatch, setXBatch, xQty, setXQty, xRemarks, setXRemarks,
    xReason, setXReason,
    handleSourceCompChange, handleWHCompChange,
    submitRackToRack, submitRackToWarehouse, submitWarehouseToRack,
    
    // Stock Request from Warehouse
    reqMedName, setReqMedName, reqQty, setReqQty,
    reqReason, setReqReason, reqRackId, setReqRackId,
    submitStockRequest,
    
    // Ledger filters
    filterType, setFilterType, filterFromRack, setFilterFromRack,
    filterToRack, setFilterToRack, filterMedName, setFilterMedName,
    filterDate, setFilterDate, filterStatus, setFilterStatus,
    loading
  };
}
