'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/lib/store';
import { logout } from '@/features/auth/authSlice';
import { apiSlice } from '@/features/api/apiSlice';
import {
  Scissors,
  User,
  LogOut,
  Menu,
  X,
  ShoppingBag,
  Store,
  Compass,
  FileText,
  PlusCircle,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(apiSlice.util.resetApiState());
    router.push('/login');
  };

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isActive = (path: string) => pathname === path;

  const navLinkClass = (path: string) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
      isActive(path)
        ? 'bg-[#F8DC62]/70 text-[#373312] border border-[#E8CE63]'
        : 'text-[#564E29] hover:text-[#373312] hover:bg-[#FDF5CE] border border-transparent'
    }`;

  const mobileLinkClass = (path: string) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
      isActive(path)
        ? 'bg-[#F8DC62]/70 text-[#373312]'
        : 'text-[#373312] hover:bg-[#FDF5CE]'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E8DFC0]">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#373312] flex items-center justify-center text-[#F8DC62]">
              <Scissors className="w-4.5 h-4.5 w-5 h-5" />
            </div>
            <div className="leading-none">
              <span className="text-lg font-bold text-[#373312] tracking-tight">
                Find My Tailor
              </span>
              <span className="block text-[10px] tracking-widest uppercase text-[#766B38] font-medium mt-0.5">
                Custom Tailoring
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/tailors" className={navLinkClass('/tailors')}>
              <Compass className="w-4 h-4 shrink-0" />
              <span>Find Tailors</span>
            </Link>

            {isAuthenticated && user?.role === 'CUSTOMER' && (
              <>
                <Link href="/customer/dashboard" className={navLinkClass('/customer/dashboard')}>
                  <User className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </Link>
                <Link href="/customer/orders" className={navLinkClass('/customer/orders')}>
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>My Orders</span>
                </Link>
                <Link href="/customer/orders/new" className={navLinkClass('/customer/orders/new')}>
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  <span>New Order</span>
                </Link>
              </>
            )}

            {isAuthenticated && user?.role === 'TAILOR' && (
              <>
                <Link href="/tailor/dashboard" className={navLinkClass('/tailor/dashboard')}>
                  <Store className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                </Link>
                <Link href="/tailor/orders" className={navLinkClass('/tailor/orders')}>
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Orders</span>
                </Link>
                <Link href="/tailor/services" className={navLinkClass('/tailor/services')}>
                  <Scissors className="w-4 h-4 shrink-0" />
                  <span>Services</span>
                </Link>
                <Link href="/tailor/profile" className={navLinkClass('/tailor/profile')}>
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Shop Profile</span>
                </Link>
              </>
            )}
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-semibold text-[#373312] leading-tight">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-[#766B38] font-medium capitalize">
                    {user.role.toLowerCase()}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-xs text-[#7F2D2D] hover:text-[#662020] bg-[#FDF2F2] hover:bg-[#F9E1E1] border border-[#EFCACA] px-3 py-2 rounded-lg font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-[#373312] hover:bg-[#FDF5CE] rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#373312] hover:bg-[#29260D] rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              className="p-2 text-[#373312] hover:bg-[#FDF5CE] rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8DFC0] bg-white px-4 pt-3 pb-5 space-y-1.5">
          <Link
            href="/tailors"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileLinkClass('/tailors')}
          >
            <Compass className="w-4 h-4" />
            <span>Find Tailors</span>
          </Link>

          {isAuthenticated && user?.role === 'CUSTOMER' && (
            <>
              <Link
                href="/customer/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/customer/dashboard')}
              >
                <User className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link
                href="/customer/orders"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/customer/orders')}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>My Orders</span>
              </Link>
              <Link
                href="/customer/orders/new"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/customer/orders/new')}
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Order</span>
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === 'TAILOR' && (
            <>
              <Link
                href="/tailor/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/tailor/dashboard')}
              >
                <Store className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link
                href="/tailor/orders"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/tailor/orders')}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Orders</span>
              </Link>
              <Link
                href="/tailor/services"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/tailor/services')}
              >
                <Scissors className="w-4 h-4" />
                <span>Services</span>
              </Link>
              <Link
                href="/tailor/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/tailor/profile')}
              >
                <FileText className="w-4 h-4" />
                <span>Shop Profile</span>
              </Link>
            </>
          )}

          <div className="pt-3 mt-2 border-t border-[#E8DFC0]">
            {isAuthenticated && user ? (
              <div className="space-y-2">
                <div className="px-3 py-1">
                  <p className="text-sm font-semibold text-[#373312]">{user.name}</p>
                  <p className="text-xs text-[#766B38] capitalize">{user.role.toLowerCase()}</p>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#7F2D2D] font-medium hover:bg-[#FDF2F2] rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 border border-[#E8DFC0] rounded-lg text-sm text-[#373312] font-medium hover:bg-[#FDF5CE]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 bg-[#373312] text-white rounded-lg text-sm font-medium hover:bg-[#29260D]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
