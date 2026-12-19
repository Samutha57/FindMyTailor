'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useGetTailorByIdQuery } from '@/features/api/apiSlice';
import { formatCurrency } from '@/lib/utils';
import {
  Scissors,
  MapPin,
  Clock,
  Phone,
  User,
  ArrowLeft,
  ShoppingBag,
  Calendar,
  CheckCircle2,
} from 'lucide-react';

export default function TailorProfilePage() {
  const params = useParams();
  const router = useRouter();
  const tailorId = params.id as string;

  const { data: response, isLoading, isError } = useGetTailorByIdQuery(tailorId);
  const tailor = response?.data || response;

  if (isLoading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-5 animate-pulse">
        <div className="h-4 bg-[#FDF5CE] rounded w-28" />
        <div className="h-44 bg-white border border-[#E8DFC0] rounded-2xl" />
        <div className="h-64 bg-white border border-[#E8DFC0] rounded-2xl" />
      </div>
    );
  }

  if (isError || !tailor) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-3">
        <h2 className="text-xl font-bold text-[#373312]">Tailor shop not found</h2>
        <p className="text-sm text-[#766B38]">
          We could not load this tailor shop. It may no longer be available.
        </p>
        <Link
          href="/tailors"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white rounded-lg text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tailors</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-8 space-y-6">
      <div>
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#766B38] hover:text-[#373312]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tailors</span>
        </button>
      </div>

      {/* Shop Banner */}
      <div className="bg-white border border-[#E8DFC0] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#373312] flex items-center justify-center text-[#F8DC62] shrink-0">
              <Scissors className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[#373312]">{tailor.shopName}</h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#FDF5CE] text-[#373312] border border-[#E8DFC0]">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              </div>
              <p className="text-sm text-[#766B38] mt-1 flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#E96A00]" />
                <span>Tailor:</span>
                <span className="font-medium text-[#373312]">{tailor.ownerName}</span>
              </p>
            </div>
          </div>

          <Link
            href={`/customer/orders/new?tailorId=${tailor.id}`}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2 shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Place Order</span>
          </Link>
        </div>

        {tailor.bio && (
          <p className="mt-5 text-sm text-[#564E29] border-t border-[#FDF5CE] pt-4 leading-relaxed">
            {tailor.bio}
          </p>
        )}

        <div className="mt-5 pt-4 border-t border-[#FDF5CE] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#564E29]">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#373312] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#373312] block">Address</span>
              <span>{tailor.address}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#373312] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#373312] block">Hours</span>
              <span>{tailor.workingHours}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-[#373312] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#373312] block">Phone</span>
              <span>{tailor.contactPhone}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#373312]">Services & Pricing</h2>
            <p className="text-xs text-[#766B38] mt-0.5">
              Choose a service to start your order
            </p>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 bg-[#FDF5CE] border border-[#E8DFC0] rounded-full text-[#373312]">
            {tailor.services?.length || 0} available
          </span>
        </div>

        {tailor.services?.length === 0 ? (
          <div className="bg-white border border-[#E8DFC0] rounded-xl p-8 text-center text-[#766B38] text-sm">
            No services listed yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tailor.services?.map((service: any) => (
              <div
                key={service.id}
                className="bg-white border border-[#E8DFC0] rounded-xl p-5 hover:border-[#FFA33D] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-base font-semibold text-[#373312]">{service.name}</h3>
                    <span className="text-base font-bold text-[#373312] shrink-0">
                      {formatCurrency(service.price)}
                    </span>
                  </div>

                  {service.description && (
                    <p className="text-xs text-[#766B38] leading-relaxed">{service.description}</p>
                  )}

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-[#766B38]">
                    <Calendar className="w-3.5 h-3.5 text-[#E96A00]" />
                    <span>
                      Ready in{' '}
                      <strong className="text-[#373312]">
                        {service.estimatedDays} day{service.estimatedDays > 1 ? 's' : ''}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#FDF5CE]">
                  <Link
                    href={`/customer/orders/new?tailorId=${tailor.id}&serviceId=${service.id}`}
                    className="w-full py-2 px-4 bg-[#F8DC62] hover:bg-[#F1D045] text-[#373312] font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5"
                  >
                    <span>Book Service</span>
                    <Scissors className="w-3.5 h-3.5" />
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
