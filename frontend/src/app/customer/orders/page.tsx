'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useGetMyOrdersQuery } from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDate, formatOrderLabel } from '@/lib/utils';
import {
  ShoppingBag,
  Store,
  Calendar,
  ArrowRight,
  PlusCircle,
  Scissors,
  Clock,
} from 'lucide-react';

export default function CustomerOrdersPage() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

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

  if (!isInitialized || !isAuthenticated) return null;

  const filteredOrders = orders.filter((order: any) => {
    if (activeTab === 'ACTIVE') {
      return !['COMPLETED', 'REJECTED'].includes(order.status);
    }
    if (activeTab === 'COMPLETED') {
      return ['COMPLETED', 'REJECTED'].includes(order.status);
    }
    return true;
  });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#373312] tracking-tight">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-[#766B38]">
            Check status updates and delivery dates for your orders
          </p>
        </div>

        <Link
          href="/customer/orders/new"
          className="px-4 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Order</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8DFC0] pb-3">
        {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border ${
              activeTab === tab
                ? 'bg-[#373312] text-white border-[#373312]'
                : 'bg-white text-[#564E29] border-[#E8DFC0] hover:bg-[#FDF5CE]'
            }`}
          >
            {tab === 'ALL'
              ? `All (${orders.length})`
              : tab === 'ACTIVE'
              ? `In Progress (${
                  orders.filter((o: any) => !['COMPLETED', 'REJECTED'].includes(o.status)).length
                })`
              : `Completed (${
                  orders.filter((o: any) => ['COMPLETED', 'REJECTED'].includes(o.status)).length
                })`}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#E8DFC0] rounded-xl p-5 h-24 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredOrders.length === 0 && (
        <div className="bg-white border border-[#E8DFC0] rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FDF5CE] flex items-center justify-center mx-auto text-[#373312]">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-[#373312]">No orders here</h3>
          <p className="text-sm text-[#766B38] max-w-sm mx-auto">
            {activeTab === 'ACTIVE'
              ? 'You have no orders in progress right now.'
              : 'You have not placed any orders in this section yet.'}
          </p>
          <Link
            href="/customer/orders/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white rounded-lg text-xs font-medium"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Place an Order</span>
          </Link>
        </div>
      )}

      {/* Orders List */}
      {!isLoading && filteredOrders.length > 0 && (
        <div className="space-y-3">
          {filteredOrders.map((order: any) => (
            <div
              key={order.id}
              className="bg-white border border-[#E8DFC0] rounded-xl p-5 hover:border-[#FFA33D] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#FDF5CE] border border-[#E8CE63]/70 flex items-center justify-center text-[#373312] shrink-0 mt-0.5">
                  <Scissors className="w-5 h-5" />
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#373312]">
                      {formatOrderLabel(order.orderNumber)}
                    </span>
                    <StatusBadge status={order.status} size="sm" />
                  </div>

                  <h3 className="text-base font-semibold text-[#373312]">
                    {order.service?.name}
                    <span className="text-xs font-normal text-[#766B38] ml-2">
                      Qty: {order.quantity}
                    </span>
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#766B38]">
                    <div className="flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#E96A00]" />
                      <span className="font-medium text-[#373312]">
                        {order.tailorProfile?.shopName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#E96A00]" />
                      <span>Due: {formatDate(order.requestedDeliveryDate)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#E96A00]" />
                      <span>Placed: {formatDate(order.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[#FDF5CE] shrink-0">
                <div className="text-left md:text-right">
                  <span className="text-[11px] text-[#766B38] block">Total</span>
                  <span className="text-base font-bold text-[#373312]">
                    {formatCurrency(order.totalPrice)}
                  </span>
                </div>

                <Link
                  href={`/customer/orders/${order.id}`}
                  className="py-2 px-4 bg-[#373312] hover:bg-[#29260D] text-white text-xs font-medium rounded-lg flex items-center gap-1.5"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
