'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useGetMyOrdersQuery } from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatOrderLabel } from '@/lib/utils';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  PlusCircle,
  Compass,
  ArrowRight,
  Scissors,
  Store,
} from 'lucide-react';

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);
  const { data: response, isLoading } = useGetMyOrdersQuery(undefined, {
    skip: !isAuthenticated,
  });

  const orders: any[] = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : [];

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.push('/login');
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized || (!isAuthenticated && isLoading)) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-12 text-center text-[#766B38] text-sm">
        Loading dashboard...
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const activeOrders = orders.filter(
    (o: any) => !['COMPLETED', 'REJECTED'].includes(o.status)
  );
  const completedOrders = orders.filter((o: any) => o.status === 'COMPLETED');

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      {/* Welcome Banner */}
      <div className="bg-[#373312] rounded-2xl p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-medium text-[#F8DC62]">
            Customer Dashboard
          </span>
          <h1 className="text-2xl font-bold mt-0.5">Hello, {user?.name || 'Customer'}</h1>
          <p className="text-sm text-[#E8DFC0] mt-1">
            Track your orders, check progress, or place a new tailoring request.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/customer/orders/new"
            className="px-4 py-2 bg-[#F8DC62] text-[#373312] hover:bg-[#F1D045] font-semibold text-sm rounded-lg flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Order</span>
          </Link>
          <Link
            href="/tailors"
            className="px-4 py-2 bg-transparent hover:bg-[#29260D] text-white font-medium text-sm rounded-lg border border-[#FFA33D] flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4" />
            <span>Find Tailors</span>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-[#FDF5CE] flex items-center justify-center text-[#373312] shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">Total Orders</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">{orders.length}</p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-[#FDF5CE] border border-[#E8CE63]/60 flex items-center justify-center text-[#8A4E00] shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">In Progress</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">
              {activeOrders.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-[#FBF0BC] flex items-center justify-center text-[#373312] shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">Completed</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">
              {completedOrders.length}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#373312]">Recent Orders</h2>
          <Link
            href="/customer/orders"
            className="text-xs font-semibold text-[#373312] hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-xl p-6 border border-[#E8DFC0] animate-pulse">
            <div className="h-4 bg-[#FDF5CE] rounded w-1/3 mx-auto" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-[#E8DFC0] rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FDF5CE] flex items-center justify-center mx-auto text-[#373312]">
              <Scissors className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-[#373312]">No orders yet</h3>
            <p className="text-sm text-[#766B38] max-w-sm mx-auto">
              Find a local tailor, choose a service, and track every step of your order here.
            </p>
            <Link
              href="/customer/orders/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Place First Order</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.slice(0, 5).map((order: any) => (
              <div
                key={order.id}
                className="bg-white border border-[#E8DFC0] rounded-xl p-4 hover:border-[#FFA33D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#FDF5CE] flex items-center justify-center text-[#373312] shrink-0 mt-0.5">
                    <Scissors className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#373312]">
                        {formatOrderLabel(order.orderNumber)}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                    </div>
                    <h4 className="font-semibold text-[#373312] text-sm mt-0.5 truncate">
                      {order.service?.name} (Qty: {order.quantity})
                    </h4>
                    <p className="text-xs text-[#766B38] flex items-center gap-1.5 mt-0.5">
                      <Store className="w-3.5 h-3.5 text-[#E96A00]" />
                      <span className="truncate">{order.tailorProfile?.shopName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[#FDF5CE] shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-[#766B38] block">Total</span>
                    <span className="text-sm font-bold text-[#373312]">
                      {formatCurrency(order.totalPrice)}
                    </span>
                  </div>

                  <Link
                    href={`/customer/orders/${order.id}`}
                    className="py-2 px-3.5 bg-[#FDF5CE] hover:bg-[#373312] hover:text-white text-[#373312] font-medium text-xs rounded-lg flex items-center gap-1.5"
                  >
                    <span>Track</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
