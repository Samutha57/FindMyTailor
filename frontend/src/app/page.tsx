'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Scissors,
  Search,
  Clock,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Ruler,
  PackageCheck,
  UserCheck,
} from 'lucide-react';

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/tailors?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push('/tailors');
    }
  };

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Section */}
      <section className="bg-[#FDF5CE] pt-14 pb-16 border-b border-[#E8CE63]/70">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDF5CE] border border-[#E8DFC0] text-[#373312] text-xs font-medium mb-5">
            <Scissors className="w-3.5 h-3.5" />
            <span>Local Tailoring & Order Tracking</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#373312] tracking-tight max-w-3xl mx-auto leading-tight">
            Find Skilled Local Tailors.{' '}
            <span className="text-[#373312]">Track Every Order Step.</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#766B38] max-w-2xl mx-auto leading-relaxed">
            Browse nearby tailor shops, compare stitching prices, place custom orders, and follow
            your garment from measurement to pickup.
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 bg-white rounded-xl border border-[#E8DFC0]"
          >
            <div className="flex items-center gap-2.5 px-3 py-2 flex-1">
              <Search className="w-4 h-4 text-[#373312] shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by tailor, shop name, or service (e.g. Blouse, Shirt, Suit)..."
                className="w-full bg-transparent text-[#373312] placeholder:text-[#9A8F60] focus:outline-none text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-sm rounded-lg shrink-0"
            >
              Find Tailors
            </button>
          </form>

          {/* Quick links */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#766B38]">
            <span className="font-medium text-[#373312]">Popular:</span>
            {[
              { label: 'Shirt Stitching', query: 'Shirt' },
              { label: 'Designer Blouse', query: 'Blouse' },
              { label: 'Pant & Trousers', query: 'Pant' },
              { label: 'Churidar Suits', query: 'Churidar' },
              { label: 'Alterations', query: 'Alteration' },
            ].map((item) => (
              <Link
                key={item.label}
                href={`/tailors?service=${encodeURIComponent(item.query)}`}
                className="px-3 py-1 bg-white hover:bg-[#FDF5CE] border border-[#E8DFC0] rounded-full text-[#373312]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9-Stage Workflow */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-xs font-semibold text-[#373312] uppercase tracking-wider mb-1.5">
            Clear Progress Tracking
          </h2>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#373312]">
            9-Stage Order Journey
          </h3>
          <p className="text-[#766B38] mt-2 text-sm sm:text-base">
            See exactly where your garment is without needing to call the shop.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {[
            { step: '01', title: 'Order Placed', desc: 'Details submitted', icon: Clock },
            { step: '02', title: 'Accepted', desc: 'Tailor confirms order', icon: UserCheck },
            { step: '03', title: 'Measurement', desc: 'Sizing noted', icon: Ruler },
            { step: '04', title: 'Cutting', desc: 'Fabric prepared', icon: Scissors },
            { step: '05', title: 'Stitching', desc: 'Garment assembled', icon: Layers },
            { step: '06', title: 'Finishing', desc: 'Buttons & hems added', icon: Sparkles },
            { step: '07', title: 'Quality Check', desc: 'Final fit inspection', icon: ShieldCheck },
            { step: '08', title: 'Ready', desc: 'Packed for pickup', icon: PackageCheck },
            { step: '09', title: 'Completed', desc: 'Picked up by you', icon: CheckCircle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-[#E8DFC0] rounded-xl p-4 hover:border-[#FFA33D] group"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-semibold text-[#373312] bg-[#F8DC62]/70 px-2 py-0.5 rounded">
                    {item.step}
                  </span>
                  <Icon className="w-4 h-4 text-[#E96A00] group-hover:text-[#373312]" />
                </div>
                <h4 className="font-semibold text-[#373312] text-sm">{item.title}</h4>
                <p className="text-xs text-[#766B38] mt-0.5">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* For Customers / For Tailors */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FDF5CE] border border-[#E8DFC0] rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-1 rounded-full bg-white border border-[#E8DFC0] text-[#373312] text-xs font-medium">
                For Customers
              </span>
              <h3 className="text-2xl font-bold text-[#373312]">
                Simple Custom Tailoring
              </h3>
              <p className="text-[#564E29] text-sm leading-relaxed">
                Explore nearby shops, compare prices for shirts, trousers, blouses, and alterations,
                and place orders with your exact instructions.
              </p>
              <ul className="space-y-2 text-sm text-[#373312] pt-1">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#373312] shrink-0" />
                  <span>Browse local tailors with clear pricing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#373312] shrink-0" />
                  <span>Add notes and preferred delivery dates</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#373312] shrink-0" />
                  <span>Follow order updates step by step</span>
                </li>
              </ul>
            </div>
            <div className="pt-6">
              <Link
                href="/customer/orders/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-sm rounded-lg"
              >
                <span>Place an Order</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-[#FDF5CE] border border-[#E8CE63] rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-1 rounded-full bg-white border border-[#E8CE63] text-[#766B38] text-xs font-medium">
                For Tailors
              </span>
              <h3 className="text-2xl font-bold text-[#373312]">
                Manage Your Shop Easily
              </h3>
              <p className="text-[#564E29] text-sm leading-relaxed">
                List your services and pricing, keep track of incoming orders, and update customers
                as each garment progresses.
              </p>
              <ul className="space-y-2 text-sm text-[#373312] pt-1">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#373312] shrink-0" />
                  <span>Update shop hours, address, and services</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#373312] shrink-0" />
                  <span>Accept or decline new orders with notes</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#373312] shrink-0" />
                  <span>Move orders through each stage in one place</span>
                </li>
              </ul>
            </div>
            <div className="pt-6">
              <Link
                href="/register?role=TAILOR"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-sm rounded-lg"
              >
                <span>Register Your Shop</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 text-center">
        <div className="bg-[#373312] rounded-2xl p-8 sm:p-12 text-white">
          <h3 className="text-2xl sm:text-3xl font-bold">Ready to Get Started?</h3>
          <p className="mt-3 text-sm sm:text-base text-[#E8DFC0] max-w-xl mx-auto">
            Find a local tailor today or create an account to manage your shop orders.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/tailors"
              className="px-6 py-2.5 bg-[#F8DC62] text-[#373312] hover:bg-[#F1D045] font-semibold text-sm rounded-lg"
            >
              Browse Tailors
            </Link>
            <Link
              href="/register"
              className="px-6 py-2.5 bg-transparent hover:bg-[#29260D] text-white font-medium text-sm rounded-lg border border-[#FFA33D]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
