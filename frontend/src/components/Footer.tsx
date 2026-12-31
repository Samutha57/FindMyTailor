'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scissors } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-[#FDF5CE] text-[#564E29] border-t border-[#E8DFC0] mt-auto">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5 text-[#373312]">
              <div className="w-8 h-8 rounded-lg bg-[#373312] flex items-center justify-center text-[#F8DC62]">
                <Scissors className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight">Find My Tailor</span>
            </div>
            <p className="text-sm text-[#766B38] max-w-sm leading-relaxed">
              Connect with skilled local tailors for custom stitching and alterations, and follow
              every step of your order from placement to pickup.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#373312] tracking-wider uppercase mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/tailors" className="hover:text-[#373312]">
                  Find Tailors
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#373312]">
                  Join as Tailor
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#373312]">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#373312] tracking-wider uppercase mb-3">
              Services
            </h4>
            <ul className="space-y-2 text-sm text-[#766B38]">
              <li>Shirt & Trouser Stitching</li>
              <li>Blouse Tailoring</li>
              <li>Salwar & Churidar Suits</li>
              <li>Alterations & Fitting</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-[#E8DFC0] text-xs text-[#766B38] flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Find My Tailor. All rights reserved.</p>
          <p>Quality tailoring, easy order tracking.</p>
        </div>
      </div>
    </footer>
  );
}
