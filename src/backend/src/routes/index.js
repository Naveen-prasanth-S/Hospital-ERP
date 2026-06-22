import express from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import medicineRoutes from '../modules/medicine/medicine.routes.js';
import supplierRoutes from '../modules/suppliers/index.js';
import rackRoutes from '../modules/racks/index.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/medicines', medicineRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/racks', rackRoutes);

export default router;
