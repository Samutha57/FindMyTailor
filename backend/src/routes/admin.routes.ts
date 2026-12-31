import { Router } from 'express';
import { z } from 'zod';
import adminController from '../controllers/admin.controller';
import { requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid admin email'),
  password: z.string().min(1, 'Password is required'),
});

const createTailorSchema = z.object({
  name: z.string().min(2, 'Owner name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  phone: z.string().optional(),
  shopName: z.string().min(2, 'Shop name must be at least 2 characters'),
  address: z.string().min(3, 'Address must be at least 3 characters'),
  contactPhone: z.string().min(5, 'Contact phone must be at least 5 characters'),
  workingHours: z.string().optional(),
  bio: z.string().optional(),
});

const updateTailorSchema = z.object({
  shopName: z.string().min(2, 'Shop name must be at least 2 characters').optional(),
  ownerName: z.string().min(2, 'Owner name must be at least 2 characters').optional(),
  address: z.string().min(3, 'Address must be at least 3 characters').optional(),
  contactPhone: z.string().min(5, 'Contact phone must be at least 5 characters').optional(),
  workingHours: z.string().optional(),
  bio: z.string().optional(),
});

router.post('/login', validate(adminLoginSchema), adminController.login);

// All management routes below require a valid Handling Team admin token
router.use(requireAdmin);
router.get('/overview', adminController.getOverview);
router.post('/tailors', validate(createTailorSchema), adminController.createTailor);
router.put('/tailors/:id', validate(updateTailorSchema), adminController.updateTailor);
router.delete('/tailors/:id', adminController.deleteTailor);
router.delete('/services/:id', adminController.deleteService);
router.delete('/orders/:id', adminController.deleteOrder);
router.delete('/users/:id', adminController.deleteUser);

export default router;
