'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetTailorsQuery,
  useGetTailorServicesQuery,
  useCreateOrderMutation,
} from '@/features/api/apiSlice';
import { formatCurrency } from '@/lib/utils';
import {
  Scissors,
  Store,
  Calendar,
  Layers,
  FileText,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';

function NewOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTailorId = searchParams.get('tailorId') || '';
  const initialServiceId = searchParams.get('serviceId') || '';

  const { isAuthenticated, isInitialized, user } = useSelector((state: RootState) => state.auth);

  const [selectedTailorId, setSelectedTailorId] = useState(initialTailorId);
  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId);
  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: tailorsResponse, isLoading: loadingTailors } = useGetTailorsQuery();
  const tailors = Array.isArray(tailorsResponse)
    ? tailorsResponse
    : Array.isArray(tailorsResponse?.data)
    ? tailorsResponse.data
    : [];

  const { data: servicesResponse, isLoading: loadingServices } = useGetTailorServicesQuery(
    selectedTailorId,
    { skip: !selectedTailorId }
  );
  const services = Array.isArray(servicesResponse)
    ? servicesResponse
    : Array.isArray(servicesResponse?.data)
    ? servicesResponse.data
    : [];

  const [createOrder, { isLoading: isSubmitting }] = useCreateOrderMutation();

  useEffect(() => {
    if (!selectedTailorId && tailors.length > 0) {
      setSelectedTailorId(tailors[0].id);
    }
  }, [tailors, selectedTailorId]);

  useEffect(() => {
    if (services.length > 0) {
      if (!selectedServiceId || !services.some((s: any) => s.id === selectedServiceId)) {
        setSelectedServiceId(services[0].id);
      }
    } else {
      setSelectedServiceId('');
    }
  }, [services, selectedServiceId]);

  const selectedService = services.find((s: any) => s.id === selectedServiceId);
  const selectedTailor = tailors.find((t: any) => t.id === selectedTailorId);

  useEffect(() => {
    if (selectedService?.estimatedDays && !deliveryDate) {
      const minDays = selectedService.estimatedDays + 1;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + minDays);
      setDeliveryDate(targetDate.toISOString().split('T')[0]);
    }
  }, [selectedService, deliveryDate]);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user?.role === 'TAILOR') {
      router.push('/tailor/dashboard');
    }
  }, [isInitialized, isAuthenticated, user, router]);

  const totalPrice = (selectedService?.price || 0) * quantity;

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedTailorId) {
      setErrorMsg('Please select a tailor');
      return;
    }
    if (!selectedServiceId) {
      setErrorMsg('Please select a stitching service');
      return;
    }
    if (!deliveryDate) {
      setErrorMsg('Please select a delivery date');
      return;
    }

    try {
      const result = await createOrder({
        tailorProfileId: selectedTailorId,
        serviceId: selectedServiceId,
        quantity: Number(quantity),
        requestedDeliveryDate: new Date(deliveryDate).toISOString(),
        instructions: instructions.trim(),
      }).unwrap();

      if (result.success && result.data) {
        router.push(`/customer/orders/${result.data.id}`);
      }
    } catch (err: any) {
      setErrorMsg(
        err?.data?.errors?.[0]?.message ||
          err?.data?.message ||
          err?.message ||
          'Could not place your order. Please try again.'
      );
    }
  };

  if (!isInitialized || !isAuthenticated || user?.role === 'TAILOR') return null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#373312] tracking-tight">
          Place an Order
        </h1>
        <p className="mt-1 text-sm text-[#766B38]">
          Pick a tailor, select a service, and add your sizing notes
        </p>
      </div>

      {errorMsg && (
        <div className="bg-[#FDF2F2] border border-[#EBCACA] text-[#8B3232] text-sm p-3.5 rounded-xl flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5 bg-white border border-[#E8DFC0] rounded-2xl p-6">
          {/* Step 1: Select Tailor */}
          <div>
            <label className="text-xs font-semibold text-[#373312] mb-1.5 flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#373312]" />
              <span>1. Choose a Tailor</span>
            </label>
            {loadingTailors ? (
              <div className="h-10 bg-[#FDF5CE] rounded-lg animate-pulse" />
            ) : (
              <select
                value={selectedTailorId}
                onChange={(e) => {
                  setSelectedTailorId(e.target.value);
                  setSelectedServiceId('');
                }}
                className="w-full px-3.5 py-2.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-sm font-medium text-[#373312] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
              >
                {tailors.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.shopName} - {t.ownerName} ({t.address})
                  </option>
                ))}
              </select>
            )}
            {selectedTailor && (
              <p className="mt-1.5 text-xs text-[#766B38]">
                Hours: <strong className="text-[#373312]">{selectedTailor.workingHours}</strong>
              </p>
            )}
          </div>

          {/* Step 2: Select Service */}
          <div>
            <label className="text-xs font-semibold text-[#373312] mb-1.5 flex items-center gap-1.5">
              <Scissors className="w-4 h-4 text-[#373312]" />
              <span>2. Select Service</span>
            </label>
            {loadingServices ? (
              <div className="h-10 bg-[#FDF5CE] rounded-lg animate-pulse" />
            ) : services.length === 0 ? (
              <div className="text-xs text-[#8A4E00] bg-[#FDF5CE] p-3 rounded-lg border border-[#E8CE63]">
                This tailor has no services available right now.
              </div>
            ) : (
              <div className="space-y-2">
                {services.map((srv: any) => {
                  const isChecked = selectedServiceId === srv.id;
                  return (
                    <label
                      key={srv.id}
                      onClick={() => setSelectedServiceId(srv.id)}
                      className={`flex items-start justify-between p-3.5 rounded-xl border cursor-pointer ${
                        isChecked
                          ? 'border-[#373312] bg-[#FDF5CE]/70'
                          : 'border-[#E8DFC0] hover:bg-[#FAF6E8]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="serviceOption"
                          checked={isChecked}
                          onChange={() => setSelectedServiceId(srv.id)}
                          className="mt-1 accent-[#373312]"
                        />
                        <div>
                          <p className="font-semibold text-[#373312] text-sm">{srv.name}</p>
                          {srv.description && (
                            <p className="text-xs text-[#766B38] mt-0.5">{srv.description}</p>
                          )}
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#373312] font-medium mt-1">
                            <Clock className="w-3 h-3" />
                            <span>~{srv.estimatedDays} day(s)</span>
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-[#373312] text-sm shrink-0 ml-4">
                        {formatCurrency(srv.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Quantity & Delivery Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#373312] mb-1.5 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#373312]" />
                <span>Quantity</span>
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3.5 py-2.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-sm font-medium text-[#373312] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#373312] mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#373312]" />
                <span>Preferred Delivery Date</span>
              </label>
              <input
                type="date"
                min={minDateStr}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-sm text-[#373312] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
              />
            </div>
          </div>

          {/* Step 4: Instructions */}
          <div>
            <label className="text-xs font-semibold text-[#373312] mb-1.5 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#373312]" />
              <span>Notes & Measurements</span>
            </label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Add collar style, sleeve length, fit preference, or measurements..."
              className="w-full px-3.5 py-2.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-sm text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
            />
            <p className="text-[11px] text-[#766B38] mt-1">
              The tailor will review these notes before accepting your order.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white border border-[#E8DFC0] rounded-2xl p-5 space-y-4 sticky top-24">
            <h3 className="text-base font-bold text-[#373312] border-b border-[#FDF5CE] pb-2.5">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2 text-[#766B38]">
                <span>Shop</span>
                <span className="font-semibold text-[#373312] text-right">
                  {selectedTailor?.shopName || 'None'}
                </span>
              </div>

              <div className="flex justify-between gap-2 text-[#766B38]">
                <span>Service</span>
                <span className="font-semibold text-[#373312] text-right">
                  {selectedService?.name || 'None'}
                </span>
              </div>

              <div className="flex justify-between text-[#766B38]">
                <span>Unit Price</span>
                <span className="font-semibold text-[#373312]">
                  {formatCurrency(selectedService?.price || 0)}
                </span>
              </div>

              <div className="flex justify-between text-[#766B38]">
                <span>Quantity</span>
                <span className="font-semibold text-[#373312]">{quantity}</span>
              </div>

              <div className="flex justify-between text-[#766B38]">
                <span>Target Date</span>
                <span className="font-semibold text-[#373312]">
                  {deliveryDate || 'Not selected'}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E8DFC0] flex justify-between items-center text-sm">
                <span className="font-bold text-[#373312]">Estimated Total</span>
                <span className="text-xl font-bold text-[#373312]">
                  {formatCurrency(totalPrice)}
                </span>
              </div>
            </div>

            <div className="bg-[#FDF5CE] border border-[#E8CE63]/80 rounded-lg p-3 text-[11px] text-[#766B38] space-y-0.5">
              <p className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#373312]" />
                <span>Order tracking included</span>
              </p>
              <p>You can follow every stage of stitching from your orders page.</p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !selectedServiceId}
              className="w-full py-2.5 px-4 bg-[#373312] hover:bg-[#29260D] disabled:bg-[#FFA33D] text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Submit Order</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-12 text-center text-[#766B38] text-sm">
          Loading...
        </div>
      }
    >
      <NewOrderContent />
    </Suspense>
  );
}
