'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useGetOrderByIdQuery, useUpdateOrderStatusMutation } from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import StatusTimeline, { WORKFLOW_STAGES } from '@/components/StatusTimeline';
import { formatCurrency, formatDate, formatDateTime, formatOrderLabel } from '@/lib/utils';
import {
  ArrowLeft,
  Scissors,
  CheckCircle2,
  XCircle,
  RefreshCw,
  User,
  Phone,
  Mail,
  FileText,
  AlertCircle,
  Send,
  Layers,
} from 'lucide-react';

export default function TailorOrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const { user, isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);

  const [selectedNextStatus, setSelectedNextStatus] = useState<string>('');
  const [updateNote, setUpdateNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data: response, isLoading, isError, refetch } = useGetOrderByIdQuery(orderId, {
    skip: !isAuthenticated || user?.role !== 'TAILOR' || !orderId,
  });

  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  const order = response?.data || response;

  if (!isInitialized) {
    return (
      <div className="max-w-md mx-auto py-16 text-center text-sm text-[#766B38]">
        Loading order workbench...
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'TAILOR') {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-3">
        <p className="text-sm text-[#766B38]">Please sign in with a tailor account.</p>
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
          We could not find this order or it is not assigned to your shop.
        </p>
        <Link
          href="/tailor/orders"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#373312] text-white rounded-lg text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Orders</span>
        </Link>
      </div>
    );
  }

  const currentStageIndex = WORKFLOW_STAGES.findIndex((s) => s.id === order.status);
  const isTerminal = order.status === 'COMPLETED' || order.status === 'REJECTED';
  const nextStage =
    currentStageIndex >= 0 && currentStageIndex < WORKFLOW_STAGES.length - 1
      ? WORKFLOW_STAGES[currentStageIndex + 1]
      : null;
  const forwardStages =
    currentStageIndex >= 0 ? WORKFLOW_STAGES.slice(currentStageIndex + 1) : [];

  const handleUpdate = async (targetStatus: string, defaultNote?: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await updateOrderStatus({
        orderId,
        status: targetStatus,
        note:
          updateNote.trim() ||
          defaultNote ||
          `Order moved to ${targetStatus.replace(/_/g, ' ').toLowerCase()}`,
      }).unwrap();
      setUpdateNote('');
      setSelectedNextStatus('');
      setSuccessMsg(`Order updated to ${targetStatus.replace(/_/g, ' ')}.`);
      refetch();
    } catch (err: any) {
      setErrorMsg(err?.data?.message || err?.message || 'Could not update order status.');
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/tailor/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#766B38] hover:text-[#373312] mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#373312] tracking-tight">
              {formatOrderLabel(order.orderNumber)}
            </h1>
            <StatusBadge status={order.status} size="md" />
          </div>
          <p className="text-xs text-[#766B38] mt-1">
            Due: <strong className="text-[#373312]">{formatDate(order.requestedDeliveryDate)}</strong>{' '}
            · Placed on {formatDateTime(order.createdAt)}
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

      {/* Feedback */}
      {errorMsg && (
        <div className="bg-[#FDF2F2] border border-[#EBCACA] text-[#8B3232] text-sm p-3.5 rounded-xl flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-[#FDF5CE] border border-[#FFA33D] text-[#29260D] text-sm p-3.5 rounded-xl flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#373312]" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Update Status Panel */}
      {!isTerminal ? (
        <div className="bg-[#373312] text-white rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FFA33D]/30 pb-3.5">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#F8DC62]">
                Update Progress
              </span>
              <h2 className="text-lg font-bold mt-0.5">Move Order to Next Stage</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#E8DFC0]">Current:</span>
              <StatusBadge status={order.status} size="sm" />
            </div>
          </div>

          {order.status === 'ORDER_PLACED' ? (
            <div className="space-y-4">
              <p className="text-sm text-[#FDF5CE]">
                Review the customer request below. Accept to begin work or decline if unavailable.
              </p>

              <div>
                <label className="block text-xs font-medium text-[#F8DC62] mb-1.5">
                  Note for customer (optional)
                </label>
                <input
                  type="text"
                  value={updateNote}
                  onChange={(e) => setUpdateNote(e.target.value)}
                  placeholder="e.g. Measurements received, starting cutting tomorrow"
                  className="w-full px-3.5 py-2.5 text-sm bg-white/10 border border-[#FFA33D]/40 rounded-lg text-white placeholder:text-[#E8DFC0]/70 focus:outline-none focus:ring-2 focus:ring-[#F8DC62]"
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => handleUpdate('ACCEPTED', 'Order accepted by tailor')}
                  disabled={isUpdating}
                  className="px-5 py-2.5 bg-[#F8DC62] hover:bg-[#F1D045] text-[#373312] text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Accept Order</span>
                </button>

                <button
                  onClick={() => handleUpdate('REJECTED', 'Order declined by tailor')}
                  disabled={isUpdating}
                  className="px-4 py-2.5 bg-[#8B3232] hover:bg-[#702626] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Decline Order</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {nextStage && (
                  <div className="bg-white/10 border border-[#FFA33D]/30 rounded-xl p-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#F8DC62] font-medium block">
                        Next Step
                      </span>
                      <h3 className="text-base font-bold text-white mt-0.5">{nextStage.label}</h3>
                      <p className="text-xs text-[#E8DFC0] mt-0.5">
                        Move this order forward by one step.
                      </p>
                    </div>

                    <button
                      onClick={() => handleUpdate(nextStage.id)}
                      disabled={isUpdating}
                      className="mt-4 w-full py-2 px-4 bg-[#F8DC62] hover:bg-[#F1D045] text-[#373312] font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Mark as {nextStage.label}</span>
                    </button>
                  </div>
                )}

                <div className="bg-white/10 border border-[#FFA33D]/30 rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#F8DC62] font-medium block">
                      Choose a Later Stage
                    </span>
                    <select
                      value={selectedNextStatus}
                      onChange={(e) => setSelectedNextStatus(e.target.value)}
                      className="mt-2 w-full px-3 py-2 bg-[#29260D] border border-[#FFA33D]/40 rounded-lg text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#F8DC62]"
                    >
                      <option value="">Select stage...</option>
                      {forwardStages.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => {
                      if (selectedNextStatus) {
                        handleUpdate(selectedNextStatus);
                      }
                    }}
                    disabled={isUpdating || !selectedNextStatus}
                    className="mt-4 w-full py-2 px-4 bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white font-medium text-xs rounded-lg border border-white/20 flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Update Stage</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#F8DC62] mb-1.5">
                  Note for customer (optional)
                </label>
                <input
                  type="text"
                  value={updateNote}
                  onChange={(e) => setUpdateNote(e.target.value)}
                  placeholder="e.g. Stitching complete, ready for final check"
                  className="w-full px-3.5 py-2 text-xs bg-white/10 border border-[#FFA33D]/40 rounded-lg text-white placeholder:text-[#E8DFC0]/70 focus:outline-none focus:ring-2 focus:ring-[#F8DC62]"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5 flex items-center gap-4">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              order.status === 'COMPLETED'
                ? 'bg-[#373312] text-white'
                : 'bg-[#FDF2F2] text-[#8B3232] border border-[#EBCACA]'
            }`}
          >
            {order.status === 'COMPLETED' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-[#373312] text-base">
              Order {order.status === 'COMPLETED' ? 'Completed' : 'Declined'}
            </h3>
            <p className="text-xs text-[#766B38]">
              This order is closed and cannot be updated further.
            </p>
          </div>
        </div>
      )}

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
              <span>Customer Notes</span>
            </h4>
            <div className="p-3.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-xs text-[#373312] leading-relaxed">
              {order.instructions ? (
                order.instructions
              ) : (
                <span className="text-[#8F8452]">No special instructions added.</span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-[#373312] flex items-center gap-2 border-b border-[#FDF5CE] pb-2.5">
            <User className="w-4 h-4 text-[#373312]" />
            <span>Customer</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[#766B38] block">Name</span>
              <span className="font-semibold text-[#373312] text-sm block mt-0.5">
                {order.customer?.name}
              </span>
            </div>

            <div>
              <span className="text-[#766B38] block mb-1">Phone</span>
              <p className="text-[#373312] flex items-center gap-1.5 font-medium">
                <Phone className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                <span>{order.customer?.phone || 'Not provided'}</span>
              </p>
            </div>

            <div>
              <span className="text-[#766B38] block mb-1">Email</span>
              <p className="text-[#373312] flex items-center gap-1.5 font-medium break-all">
                <Mail className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                <span>{order.customer?.email}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
