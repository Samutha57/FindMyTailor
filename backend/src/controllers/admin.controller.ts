import { Request, Response } from 'express';
import adminService from '../services/admin.service';
import { signAdminToken } from '../config/jwt';

export class AdminController {
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin@findmytailor.com').toLowerCase();
      const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123!';

      if (email.toLowerCase().trim() !== adminEmail || password !== adminPassword) {
        res.status(401).json({
          success: false,
          message: 'Invalid handling team credentials',
        });
        return;
      }

      const token = signAdminToken(adminEmail);
      res.status(200).json({
        success: true,
        data: {
          email: adminEmail,
          token,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Admin login failed',
      });
    }
  }

  async getOverview(_req: Request, res: Response): Promise<void> {
    try {
      const overview = await adminService.getOverview();
      res.status(200).json({
        success: true,
        data: overview,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to load admin overview',
      });
    }
  }

  async createTailor(req: Request, res: Response): Promise<void> {
    try {
      const tailor = await adminService.createTailor(req.body);
      res.status(201).json({
        success: true,
        message: 'Tailor studio created successfully',
        data: tailor,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create tailor studio',
      });
    }
  }

  async updateTailor(req: Request, res: Response): Promise<void> {
    try {
      const updated = await adminService.updateTailor(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Tailor studio updated successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update tailor studio',
      });
    }
  }

  async deleteTailor(req: Request, res: Response): Promise<void> {
    try {
      const cascade = req.query.cascade === 'true';
      const result = await adminService.deleteTailor(req.params.id, cascade);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete tailor',
      });
    }
  }

  async deleteService(req: Request, res: Response): Promise<void> {
    try {
      const cascade = req.query.cascade === 'true';
      const result = await adminService.deleteService(req.params.id, cascade);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete service',
      });
    }
  }

  async deleteOrder(req: Request, res: Response): Promise<void> {
    try {
      const result = await adminService.deleteOrder(req.params.id);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete order',
      });
    }
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const cascade = req.query.cascade === 'true';
      const result = await adminService.deleteUser(req.params.id, cascade);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete user',
      });
    }
  }
}

export default new AdminController();
