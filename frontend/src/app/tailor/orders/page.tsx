'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetTailorOrdersQuery,
  useUpdateOrderStatusMutation,
} from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDate, formatOrderLabel } from '@/lib/utils';
import {
  ShoppingBag,
  CheckCircle2,
  XCircle,
  ArrowRight,
  User,
  Phone,
  FileText,
  Calendar,
} from 'lucide-react';

function TailorOrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterParam = searchParams.get('filter') || 'all';

  const { user, isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);
  const [activeFilter, setActiveFilter] = useState<string>(filterParam);
  const [rejectModalOrder, setRejectModalOrder] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    setActiveFilter(filterParam);
  }, [filterParam]);

  const { data: response, isLoading, refetch } = useGetTailorOrdersQuery(
    activeFilter === 'all' ? undefined : { filter: activeFilter },
    {
      skip: !isAuthenticated || user?.role !== 'TAILOR',
    }
  );

  const orders: any[] = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : [];

  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  useEffect(() => {
    if (isInitialized) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'TAILOR') {
        router.push('/customer/dashboard');
      }
    }
  }, [isInitialized, isAuthenticated, user, router]);

  if (!isInitialized) return null;

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await updateOrderStatus({
        orderId,
        status: 'ACCEPTED',
        note: 'Order confirmed and accepted into schedule',
      }).unwrap();
      refetch();
    } catch (err: any) {
      alert(err?.data?.message || 'Could not accept order');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectModalOrder) return;
    try {
      await updateOrderStatus({
        orderId: rejectModalOrder.id,
        status: 'REJECTED',
        note: rejectReason.trim() || 'Order declined due to schedule capacity',
      }).unwrap();
      setRejectModalOrder(null);
      setRejectReason('');
      refetch();
    } catch (err: any) {
      alert(err?.data?.message || 'Could not decline order');
    }
  };

  if (!isAuthenticated || user?.role !== 'TAILOR') return null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#373312] tracking-tight">Orders</h1>
        <p className="mt-1 text-sm text-[#766B38]">
          Review new requests and update progress on active orders
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8DFC0] pb-3">
        {[
          { key: 'all', label: 'All Orders' },
          { key: 'incoming', label: 'New Requests' },
          { key: 'active', label: 'In Progress' },
          { key: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border ${
              activeFilter === tab.key
                ? 'bg-[#373312] text-white border-[#373312]'
                : 'bg-white text-[#564E29] border-[#E8DFC0] hover:bg-[#FDF5CE]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#E8DFC0] rounded-xl p-5 h-32 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && orders.length === 0 && (
        <div className="bg-white border border-[#E8DFC0] rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FDF5CE] flex items-center justify-center mx-auto text-[#373312]">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-[#373312]">No orders found</h3>
          <p className="text-sm text-[#766B38] max-w-sm mx-auto">
            {activeFilter === 'incoming'
              ? 'No new order requests are waiting right now.'
              : 'No orders match this filter.'}
          </p>
        </div>
      )}

      {/* Orders List */}
      {!isLoading && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((order: any) => {
            const isPendingAcceptance = order.status === 'ORDER_PLACED';

            return (
              <div
                key={order.id}
                className={`bg-white border rounded-xl p-5 ${
                  isPendingAcceptance
                    ? 'border-[#E8CE63] bg-[#FDF5CE]/40'
                    : 'border-[#E8DFC0] hover:border-[#FFA33D]'
                }`}
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#373312]">
                        {formatOrderLabel(order.orderNumber)}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                      {isPendingAcceptance && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F8DC62] text-[#766B38]">
                          Needs Reply
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-[#373312]">
                        {order.service?.name} (Qty: {order.quantity})
                      </h3>
                      {order.service?.description && (
                        <p className="text-xs text-[#766B38] mt-0.5">{order.service.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#564E29] pt-2 border-t border-[#FDF5CE]">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#E96A00]" />
                        <span className="font-medium text-[#373312]">{order.customer?.name}</span>
                      </div>

                      {order.customer?.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#E96A00]" />
                          <span>{order.customer?.phone}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#E96A00]" />
                        <span>Due: {formatDate(order.requestedDeliveryDate)}</span>
                      </div>

                      <div className="font-semibold text-[#373312]">
                        {formatCurrency(order.totalPrice)}
                      </div>
                    </div>

                    {order.instructions && (
                      <div className="bg-[#FAF6E8] border border-[#E8DFC0] p-2.5 rounded-lg text-xs text-[#373312] flex items-start gap-2">
                        <FileText className="w-3.5 h-3.5 text-[#E96A00] shrink-0 mt-0.5" />
                        <p className="line-clamp-2">
                          <strong className="font-medium">Notes:</strong> {order.instructions}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#FDF5CE]">
                    {isPendingAcceptance && (
                      <>
                        <button
                          onClick={() => handleAcceptOrder(order.id)}
                          disabled={isUpdating}
                          className="flex-1 sm:flex-none px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept</span>
                        </button>
                        <button
                          onClick={() => setRejectModalOrder(order)}
                          disabled={isUpdating}
                          className="flex-1 sm:flex-none px-3.5 py-2 bg-[#FDF2F2] hover:bg-[#F9E1E1] text-[#8B3232] font-medium text-xs rounded-lg border border-[#EBCACA] flex items-center justify-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </>
                    )}

                    <Link
                      href={`/tailor/orders/${order.id}`}
                      className="flex-1 sm:flex-none px-4 py-2 bg-[#FDF5CE] hover:bg-[#E8DFC0] text-[#373312] font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Decline Order Modal */}
      {rejectModalOrder && (
        <div className="fixed inset-0 z-50 bg-[#1B1908]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DFC0] rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center gap-3 text-[#8B3232]">
              <div className="w-9 h-9 rounded-full bg-[#FDF2F2] border border-[#EBCACA] flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#373312]">
                  Decline {formatOrderLabel(rejectModalOrder.orderNumber)}?
                </h3>
                <p className="text-xs text-[#766B38]">
                  Customer: {rejectModalOrder.customer?.name}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Reason for customer
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Shop fully booked this week, delivery date too soon..."
                className="w-full px-3.5 py-2 text-xs bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRejectModalOrder(null)}
                className="px-4 py-2 text-xs font-medium text-[#564E29] hover:bg-[#FDF5CE] rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={isUpdating}
                className="px-4 py-2 text-xs font-medium bg-[#8B3232] hover:bg-[#702626] text-white rounded-lg"
              >
                Decline Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TailorOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-12 text-center text-[#766B38] text-sm">
          Loading orders...
        </div>
      }
    >
      <TailorOrdersContent />
    </Suspense>
  );
}
