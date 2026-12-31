'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useGetOrderByIdQuery } from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import StatusTimeline from '@/components/StatusTimeline';
import { formatCurrency, formatDate, formatDateTime, formatOrderLabel } from '@/lib/utils';
import {
  ArrowLeft,
  Scissors,
  Store,
  Clock,
  Phone,
  MapPin,
  FileText,
  RefreshCw,
} from 'lucide-react';

export default function OrderTrackingDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const { isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);

  const { data: response, isLoading, isError, refetch } = useGetOrderByIdQuery(orderId, {
    skip: !isAuthenticated || !orderId,
  });

  const order = response?.data || response;

  if (!isInitialized) {
    return (
      <div className="max-w-md mx-auto py-16 text-center text-sm text-[#766B38]">
        Loading order tracking...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-3">
        <p className="text-sm text-[#766B38]">Please sign in to view this order.</p>
        <Link
          href="/login"
          className="inline-block px-4 py-2 bg-[#373312] text-white rounded-lg text-sm font-medium"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-5 animate-pulse">
        <div className="h-5 bg-[#FDF5CE] rounded w-32" />
        <div className="h-36 bg-white rounded-2xl border border-[#E8DFC0]" />
        <div className="h-56 bg-white rounded-2xl border border-[#E8DFC0]" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-3">
        <h2 className="text-xl font-bold text-[#373312]">Order not found</h2>
        <p className="text-sm text-[#766B38]">
          We could not find this order or you do not have access to view it.
        </p>
        <Link
          href="/customer/orders"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#373312] text-white rounded-lg text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Orders</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/customer/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#766B38] hover:text-[#373312] mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#373312] tracking-tight">
              {formatOrderLabel(order.orderNumber)}
            </h1>
            <StatusBadge status={order.status} size="md" />
          </div>
          <p className="text-xs text-[#766B38] mt-1">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="px-3.5 py-2 bg-white hover:bg-[#FDF5CE] border border-[#E8DFC0] text-[#373312] text-xs font-medium rounded-lg flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#373312]" />
          <span>Refresh</span>
        </button>
      </div>

      <StatusTimeline currentStatus={order.status} history={order.statusHistory || []} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 bg-white border border-[#E8DFC0] rounded-xl p-5 space-y-5">
          <h3 className="text-base font-bold text-[#373312] flex items-center gap-2 border-b border-[#FDF5CE] pb-2.5">
            <Scissors className="w-4 h-4 text-[#373312]" />
            <span>Order Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-[#FAF6E8] border border-[#FDF5CE] p-3.5 rounded-lg">
              <span className="text-[#766B38] block">Service</span>
              <span className="text-sm font-semibold text-[#373312] block mt-0.5">
                {order.service?.name}
              </span>
              {order.service?.description && (
                <p className="text-[#766B38] text-[11px] mt-1">{order.service.description}</p>
              )}
            </div>

            <div className="bg-[#FAF6E8] border border-[#FDF5CE] p-3.5 rounded-lg">
              <span className="text-[#766B38] block">Quantity</span>
              <span className="text-sm font-semibold text-[#373312] block mt-0.5">
                {order.quantity} item(s)
              </span>
              <span className="text-[#766B38] text-[11px] block mt-1">
                {formatCurrency(order.service?.price || 0)} each
              </span>
            </div>

            <div className="bg-[#FAF6E8] border border-[#FDF5CE] p-3.5 rounded-lg">
              <span className="text-[#766B38] block">Requested Delivery</span>
              <span className="text-sm font-semibold text-[#373312] block mt-0.5">
                {formatDate(order.requestedDeliveryDate)}
              </span>
            </div>

            <div className="bg-[#FDF5CE] p-3.5 rounded-lg border border-[#E8CE63]">
              <span className="text-[#766B38] block font-medium">Total Price</span>
              <span className="text-lg font-bold text-[#373312] block mt-0.5">
                {formatCurrency(order.totalPrice)}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#373312] mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#373312]" />
              <span>Notes & Instructions</span>
            </h4>
            <div className="p-3.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-xs text-[#373312] leading-relaxed">
              {order.instructions ? (
                order.instructions
              ) : (
                <span className="text-[#8F8452]">No special notes added.</span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-[#373312] flex items-center gap-2 border-b border-[#FDF5CE] pb-2.5">
            <Store className="w-4 h-4 text-[#373312]" />
            <span>Tailor Shop</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[#766B38] block">Shop Name</span>
              <span className="font-semibold text-[#373312] text-sm block mt-0.5">
                {order.tailorProfile?.shopName}
              </span>
            </div>

            <div>
              <span className="text-[#766B38] block">Tailor</span>
              <span className="font-medium text-[#373312] block mt-0.5">
                {order.tailorProfile?.ownerName}
              </span>
            </div>

            <div className="pt-2 border-t border-[#FDF5CE]">
              <span className="text-[#766B38] block mb-1">Address</span>
              <p className="text-[#373312] flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#E96A00] shrink-0 mt-0.5" />
                <span>{order.tailorProfile?.address}</span>
              </p>
            </div>

            <div>
              <span className="text-[#766B38] block mb-1">Hours</span>
              <p className="text-[#373312] flex items-start gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#E96A00] shrink-0 mt-0.5" />
                <span>{order.tailorProfile?.workingHours}</span>
              </p>
            </div>

            <div>
              <span className="text-[#766B38] block mb-1">Phone</span>
              <p className="text-[#373312] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                <span>{order.tailorProfile?.contactPhone}</span>
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#FDF5CE]">
            <Link
              href={`/tailors/${order.tailorProfileId}`}
              className="w-full py-2 px-3 bg-[#FDF5CE] hover:bg-[#E8DFC0] text-[#373312] rounded-lg text-xs font-semibold text-center block"
            >
              View Shop Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
