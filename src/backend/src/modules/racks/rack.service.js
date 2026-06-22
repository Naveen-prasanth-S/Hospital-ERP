import { rackRepository } from './rack.repository.js';
import { AppError } from '../../shared/errors/AppError.js';

export const rackService = {
  create: async (data) => rackRepository.create(data),
  getAll: async () => rackRepository.findAll(),
  getById: async (id) => {
    const r = await rackRepository.findById(id);
    if (!r) throw new AppError('Rack not found', 404, 'NOT_FOUND');
    return r;
  },
  update: async (id, data) => {
    const r = await rackRepository.findById(id);
    if (!r) throw new AppError('Rack not found', 404, 'NOT_FOUND');
    return rackRepository.update(id, data);
  },
  delete: async (id) => {
    const r = await rackRepository.findById(id);
    if (!r) throw new AppError('Rack not found', 404, 'NOT_FOUND');
    return rackRepository.update(id, { isDeleted: true });
  },
  createCompartment: async (rackId, data) => {
    const r = await rackRepository.findById(rackId);
    if (!r) throw new AppError('Rack not found', 404, 'NOT_FOUND');
    return rackRepository.createCompartment({ ...data, rackId });
  },
  getTransfers: async () => {
    return rackRepository.findAllTransfers();
  },
  allocateMedicine: async (data) => {
    const { compartmentId, medicineId, qty, batchNumber } = data;
    const comp = await rackRepository.findCompartmentById(compartmentId);
    if (!comp) throw new AppError('Compartment not found', 404, 'NOT_FOUND');
    
    return rackRepository.executeTransaction(async (tx) => {
      return rackRepository.updateMedicineLocation(tx, compartmentId, medicineId, qty, batchNumber);
    });
  },
  transferStock: async (data) => {
    // Stock transfer logic (supports Rack to Rack, Rack to Warehouse, Warehouse to Rack)
    const { sourceCompId, destCompId, medicineId, medicineName, qty, transferredBy, batchNumber, remarks, transferType } = data;
    
    return rackRepository.executeTransaction(async (tx) => {
      // 1. Deduct from source
      await rackRepository.updateMedicineLocation(tx, sourceCompId, medicineId, -qty, batchNumber);
      // 2. Add to dest
      await rackRepository.updateMedicineLocation(tx, destCompId, medicineId, qty, batchNumber);
      
      // 3. Log Transfer
      return tx.stockTransfer.create({
        data: {
          transferType: transferType || 'Rack to Rack',
          medicineId,
          medicineName,
          fromLocation: sourceCompId,
          toRack: destCompId,
          qty,
          transferredBy,
          remarks,
          status: 'Completed'
        }
      });
    });
  }
};
