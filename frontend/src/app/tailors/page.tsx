'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useGetTailorsQuery } from '@/features/api/apiSlice';
import { formatCurrency } from '@/lib/utils';
import {
  Search,
  Store,
  MapPin,
  Clock,
  Phone,
  Scissors,
  ArrowRight,
  Filter,
  CheckCircle2,
} from 'lucide-react';

const SERVICE_TAGS = ['All', 'Shirt', 'Pant', 'Blouse', 'Suit', 'Alteration', 'Churidar'];

function TailorDiscoveryContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('search') || '';
  const initialService = searchParams.get('service') || 'All';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedTag, setSelectedTag] = useState(initialService);

  const { data: response, isLoading, isError, refetch } = useGetTailorsQuery({
    search: searchTerm,
    service: selectedTag === 'All' ? undefined : selectedTag,
  });

  const tailors: any[] = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : [];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#373312] tracking-tight">
          Find Local Tailors
        </h1>
        <p className="mt-1 text-sm text-[#766B38]">
          Browse shops, compare stitching prices, and place your order
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E8DFC0] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[#8F8452]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by shop name, tailor name, or area..."
              className="w-full pl-9 pr-14 py-2 text-sm bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-xs font-medium text-[#766B38] hover:text-[#373312]"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium text-[#766B38] shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter by service</span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#FDF5CE]">
          {SERVICE_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                selectedTag === tag
                  ? 'bg-[#373312] text-white border-[#373312]'
                  : 'bg-[#FAF6E8] text-[#564E29] border-[#E8DFC0] hover:bg-[#FDF5CE]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#E8DFC0] rounded-2xl p-5 space-y-4 animate-pulse"
            >
              <div className="h-5 bg-[#FDF5CE] rounded w-2/3" />
              <div className="h-4 bg-[#FAF6E8] rounded w-1/2" />
              <div className="h-16 bg-[#FAF6E8] rounded" />
              <div className="h-9 bg-[#FDF5CE] rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="text-center py-10 bg-white rounded-2xl border border-[#E8DFC0] p-6 space-y-3">
          <p className="text-[#8B3232] font-medium">Unable to load tailors right now.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white rounded-lg text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && tailors.length === 0 && (
        <div className="text-center py-14 bg-white border border-[#E8DFC0] rounded-2xl p-8 space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FDF5CE] flex items-center justify-center mx-auto text-[#373312]">
            <Store className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-[#373312]">No tailors found</h3>
          <p className="text-sm text-[#766B38] max-w-sm mx-auto">
            No shops match your current search. Try a different keyword or clear the filter.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedTag('All');
            }}
            className="px-4 py-2 text-sm font-medium text-[#373312] bg-[#FDF5CE] hover:bg-[#E8DFC0] rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Tailor Cards Grid */}
      {!isLoading && !isError && tailors.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tailors.map((tailor: any) => (
            <div
              key={tailor.id}
              className="bg-white border border-[#E8DFC0] rounded-2xl p-5 hover:border-[#FFA33D] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#373312] flex items-center justify-center text-[#F8DC62] shrink-0">
                    <Scissors className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FDF5CE] text-[#373312] border border-[#E8DFC0] shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                </div>

                <div className="mt-3.5">
                  <h3 className="text-lg font-bold text-[#373312] leading-snug">
                    {tailor.shopName}
                  </h3>
                  <p className="text-xs text-[#766B38] mt-0.5">
                    Tailor: <span className="font-medium text-[#373312]">{tailor.ownerName}</span>
                  </p>
                </div>

                {tailor.bio && (
                  <p className="mt-2.5 text-xs text-[#766B38] line-clamp-2 leading-relaxed">
                    {tailor.bio}
                  </p>
                )}

                <div className="mt-3.5 space-y-1.5 text-xs text-[#564E29] pt-3 border-t border-[#FDF5CE]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#E96A00] shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{tailor.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                    <span>{tailor.workingHours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                    <span>{tailor.contactPhone}</span>
                  </div>
                </div>

                {/* Featured Services */}
                <div className="mt-4 pt-3 border-t border-[#FDF5CE]">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#766B38] block mb-2">
                    Services ({tailor.services?.length || 0})
                  </span>
                  <div className="space-y-1.5">
                    {tailor.services?.slice(0, 3).map((srv: any) => (
                      <div
                        key={srv.id}
                        className="flex items-center justify-between text-xs bg-[#FAF6E8] border border-[#FDF5CE] px-2.5 py-1.5 rounded-lg"
                      >
                        <span className="font-medium text-[#373312] truncate mr-2">
                          {srv.name}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-semibold text-[#373312]">
                            {formatCurrency(srv.price)}
                          </span>
                          <span className="text-[10px] text-[#766B38]">
                            ({srv.estimatedDays}d)
                          </span>
                        </div>
                      </div>
                    ))}
                    {tailor.services?.length > 3 && (
                      <p className="text-[11px] text-[#373312] font-medium pt-0.5">
                        +{tailor.services.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#FDF5CE] flex items-center gap-2">
                <Link
                  href={`/tailors/${tailor.id}`}
                  className="flex-1 text-center py-2 px-3 bg-[#373312] hover:bg-[#29260D] text-white text-xs font-medium rounded-lg flex items-center justify-center gap-1.5"
                >
                  <span>View Shop</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={`/customer/orders/new?tailorId=${tailor.id}`}
                  className="py-2 px-3.5 bg-[#F8DC62] hover:bg-[#F1D045] text-[#373312] text-xs font-semibold rounded-lg"
                >
                  Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TailorDiscoveryPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-12 text-center text-[#766B38] text-sm">
          Loading tailors...
        </div>
      }
    >
      <TailorDiscoveryContent />
    </Suspense>
  );
}
