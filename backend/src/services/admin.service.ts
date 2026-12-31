import bcrypt from 'bcryptjs';
import prisma from '../config/db';
import { Role } from '@prisma/client';

export interface AdminCreateTailorDTO {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  shopName: string;
  address: string;
  contactPhone: string;
  workingHours?: string;
  bio?: string;
}

export interface AdminUpdateTailorDTO {
  shopName?: string;
  ownerName?: string;
  address?: string;
  contactPhone?: string;
  workingHours?: string;
  bio?: string;
}

export class AdminService {
  async getOverview() {
    const [users, tailors, services, orders] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
          tailorProfile: {
            select: {
              id: true,
              shopName: true,
            },
          },
          _count: {
            select: {
              customerOrders: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.tailorProfile.findMany({
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              phone: true,
            },
          },
          services: {
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: {
              orders: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.service.findMany({
        include: {
          tailorProfile: {
            select: {
              id: true,
              shopName: true,
              ownerName: true,
            },
          },
          _count: {
            select: {
              orders: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.findMany({
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          tailorProfile: {
            select: {
              id: true,
              shopName: true,
              ownerName: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const completedRevenue = orders
      .filter((o) => o.status === 'COMPLETED')
      .reduce((sum, o) => sum + o.totalPrice, 0);

    return {
      stats: {
        totalUsers: users.length,
        totalCustomers: users.filter((u) => u.role === 'CUSTOMER').length,
        totalTailors: tailors.length,
        totalServices: services.length,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'ORDER_PLACED').length,
        completedRevenue,
      },
      users,
      tailors,
      services,
      orders,
    };
  }

  async createTailor(data: AdminCreateTailorDTO) {
    const email = data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error('An account with this email address already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password?.trim() || 'Password123!', 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: data.name.trim(),
        phone: data.phone?.trim() || data.contactPhone.trim(),
        role: Role.TAILOR,
        tailorProfile: {
          create: {
            shopName: data.shopName.trim(),
            ownerName: data.name.trim(),
            address: data.address.trim(),
            contactPhone: data.contactPhone.trim(),
            workingHours: data.workingHours?.trim() || 'Mon - Sat: 9:30 AM - 8:30 PM',
            bio: data.bio?.trim() || 'Professional custom tailoring & alterations',
          },
        },
      },
      include: {
        tailorProfile: {
          include: {
            services: true,
          },
        },
      },
    });

    return user.tailorProfile;
  }

  async updateTailor(tailorProfileId: string, data: AdminUpdateTailorDTO) {
    const existing = await prisma.tailorProfile.findUnique({
      where: { id: tailorProfileId },
    });

    if (!existing) {
      throw new Error('Tailor profile not found');
    }

    return await prisma.tailorProfile.update({
      where: { id: tailorProfileId },
      data: {
        ...(data.shopName !== undefined && { shopName: data.shopName.trim() }),
        ...(data.ownerName !== undefined && { ownerName: data.ownerName.trim() }),
        ...(data.address !== undefined && { address: data.address.trim() }),
        ...(data.contactPhone !== undefined && { contactPhone: data.contactPhone.trim() }),
        ...(data.workingHours !== undefined && { workingHours: data.workingHours.trim() }),
        ...(data.bio !== undefined && { bio: data.bio.trim() }),
      },
      include: {
        services: true,
      },
    });
  }

  async deleteTailor(tailorProfileId: string, cascade = false) {
    const tailor = await prisma.tailorProfile.findUnique({
      where: { id: tailorProfileId },
      include: {
        _count: {
          select: { orders: true },
        },
      },
    });

    if (!tailor) {
      throw new Error('Tailor profile not found');
    }

    if (tailor._count.orders > 0 && !cascade) {
      throw new Error(
        `This tailor has ${tailor._count.orders} linked order(s). Delete those orders first or confirm cascade delete.`
      );
    }

    await prisma.$transaction(async (tx) => {
      if (cascade) {
        await tx.order.deleteMany({ where: { tailorProfileId } });
      }
      await tx.tailorProfile.delete({ where: { id: tailorProfileId } });

      // Remove linked user if they have no customer orders or status history changes
      const [custOrders, statusHistory] = await Promise.all([
        tx.order.count({ where: { customerId: tailor.userId } }),
        tx.orderStatusHistory.count({ where: { changedById: tailor.userId } }),
      ]);
      if (custOrders === 0 && statusHistory === 0) {
        await tx.user.delete({ where: { id: tailor.userId } });
      }
    });

    return { message: 'Tailor deleted successfully' };
  }

  async deleteService(serviceId: string, cascade = false) {
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: {
        _count: {
          select: { orders: true },
        },
      },
    });

    if (!service) {
      throw new Error('Service not found');
    }

    if (service._count.orders > 0 && !cascade) {
      throw new Error(
        `This service is linked to ${service._count.orders} order(s). Delete those orders first or confirm cascade delete.`
      );
    }

    await prisma.$transaction(async (tx) => {
      if (cascade) {
        await tx.order.deleteMany({ where: { serviceId } });
      }
      await tx.service.delete({ where: { id: serviceId } });
    });

    return { message: 'Service deleted successfully' };
  }

  async deleteOrder(orderId: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new Error('Order not found');
    }

    await prisma.order.delete({ where: { id: orderId } });
    return { message: 'Order deleted successfully' };
  }

  async deleteUser(userId: string, cascade = false) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tailorProfile: {
          select: { id: true },
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const [customerOrderCount, tailorOrderCount, historyCount] = await Promise.all([
      prisma.order.count({ where: { customerId: userId } }),
      user.tailorProfile
        ? prisma.order.count({ where: { tailorProfileId: user.tailorProfile.id } })
        : Promise.resolve(0),
      prisma.orderStatusHistory.count({ where: { changedById: userId } }),
    ]);

    const totalLinked = customerOrderCount + tailorOrderCount + historyCount;
    if (totalLinked > 0 && !cascade) {
      throw new Error(
        `User is linked to existing orders/history (${customerOrderCount + tailorOrderCount} order(s)). Delete linked orders first or confirm cascade delete.`
      );
    }

    await prisma.$transaction(async (tx) => {
      if (cascade) {
        await tx.orderStatusHistory.deleteMany({ where: { changedById: userId } });
        if (user.tailorProfile) {
          await tx.order.deleteMany({ where: { tailorProfileId: user.tailorProfile.id } });
        }
        await tx.order.deleteMany({ where: { customerId: userId } });
      }
      await tx.user.delete({ where: { id: userId } });
    });

    return { message: 'User deleted successfully' };
  }
}

export default new AdminService();
