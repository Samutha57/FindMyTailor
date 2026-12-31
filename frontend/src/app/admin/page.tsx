'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import {
  apiSlice,
  useAdminLoginMutation,
  useGetAdminOverviewQuery,
  useAdminCreateTailorMutation,
  useAdminUpdateTailorMutation,
  useAdminDeleteTailorMutation,
  useAdminDeleteServiceMutation,
  useAdminDeleteOrderMutation,
  useAdminDeleteUserMutation,
} from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  ShieldCheck,
  Store,
  Scissors,
  ShoppingBag,
  Users,
  Search,
  RefreshCw,
  PlusCircle,
  Edit2,
  Trash2,
  ExternalLink,
  X,
  AlertCircle,
  CheckCircle2,
  IndianRupee,
  MapPin,
  Clock,
  Phone,
  Lock,
  Mail,
  LogOut,
} from 'lucide-react';

type AdminTab = 'tailors' | 'orders' | 'services' | 'users';

export default function AdminPage() {
  const dispatch = useDispatch();
  const [adminReady, setAdminReady] = useState(false);
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [signedInAdminEmail, setSignedInAdminEmail] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [adminLogin, { isLoading: isLoggingIn }] = useAdminLoginMutation();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('fmt_admin_token');
      const savedEmail = localStorage.getItem('fmt_admin_email') || 'Handling Team';
      setIsAdminAuthed(Boolean(token));
      setSignedInAdminEmail(savedEmail);
      setAdminReady(true);
    }
  }, []);

  const {
    data: response,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useGetAdminOverviewQuery(undefined, {
    skip: !adminReady || !isAdminAuthed,
  });

  useEffect(() => {
    if (isError && (error as any)?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('fmt_admin_token');
      localStorage.removeItem('fmt_admin_email');
      setIsAdminAuthed(false);
      setLoginError('Your admin session expired. Please sign in again.');
    }
  }, [isError, error]);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await adminLogin({
        email: adminEmail.trim(),
        password: adminPassword,
      }).unwrap();
      if (res?.data?.token && typeof window !== 'undefined') {
        localStorage.setItem('fmt_admin_token', res.data.token);
        const loggedEmail = res.data.email || adminEmail.trim();
        localStorage.setItem('fmt_admin_email', loggedEmail);
        setSignedInAdminEmail(loggedEmail);
        setAdminPassword('');
        setIsAdminAuthed(true);
      }
    } catch (err: any) {
      setLoginError(
        err?.data?.errors?.[0]?.message ||
          err?.data?.message ||
          err?.message ||
          'Invalid handling team credentials'
      );
    }
  };

  const handleAdminSignOut = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fmt_admin_token');
      localStorage.removeItem('fmt_admin_email');
    }
    setIsAdminAuthed(false);
    setSignedInAdminEmail('');
    setAdminPassword('');
    dispatch(apiSlice.util.invalidateTags(['Admin']));
  };
  const overview = response?.data;

  const [createTailor, { isLoading: isCreating }] = useAdminCreateTailorMutation();
  const [updateTailor, { isLoading: isUpdating }] = useAdminUpdateTailorMutation();
  const [deleteTailor] = useAdminDeleteTailorMutation();
  const [deleteService] = useAdminDeleteServiceMutation();
  const [deleteOrder] = useAdminDeleteOrderMutation();
  const [deleteUser] = useAdminDeleteUserMutation();

  const [activeTab, setActiveTab] = useState<AdminTab>('tailors');
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Add / Edit Tailor modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTailorId, setEditingTailorId] = useState<string | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [address, setAddress] = useState('');
  const [workingHours, setWorkingHours] = useState('Mon - Sat: 9:30 AM - 8:30 PM');
  const [bio, setBio] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const stats = overview?.stats || {
    totalUsers: 0,
    totalCustomers: 0,
    totalTailors: 0,
    totalServices: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedRevenue: 0,
  };

  const tailors: any[] = Array.isArray(overview?.tailors) ? overview.tailors : [];
  const orders: any[] = Array.isArray(overview?.orders) ? overview.orders : [];
  const services: any[] = Array.isArray(overview?.services) ? overview.services : [];
  const users: any[] = Array.isArray(overview?.users) ? overview.users : [];

  const q = searchTerm.trim().toLowerCase();

  const filteredTailors = tailors.filter(
    (t) =>
      !q ||
      t.shopName?.toLowerCase().includes(q) ||
      t.ownerName?.toLowerCase().includes(q) ||
      t.address?.toLowerCase().includes(q) ||
      t.user?.email?.toLowerCase().includes(q)
  );

  const filteredOrders = orders.filter(
    (o) =>
      !q ||
      o.orderNumber?.toLowerCase().includes(q) ||
      o.customer?.name?.toLowerCase().includes(q) ||
      o.tailorProfile?.shopName?.toLowerCase().includes(q) ||
      o.service?.name?.toLowerCase().includes(q) ||
      o.status?.toLowerCase().includes(q)
  );

  const filteredServices = services.filter(
    (s) =>
      !q ||
      s.name?.toLowerCase().includes(q) ||
      s.tailorProfile?.shopName?.toLowerCase().includes(q)
  );

  const filteredUsers = users.filter(
    (u) =>
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
  );

  const openCreateModal = () => {
    setEditingTailorId(null);
    setOwnerName('');
    setEmail('');
    setPassword('');
    setShopName('');
    setContactPhone('');
    setAddress('');
    setWorkingHours('Mon - Sat: 9:30 AM - 8:30 PM');
    setBio('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (t: any) => {
    setEditingTailorId(t.id);
    setOwnerName(t.ownerName || '');
    setEmail(t.user?.email || '');
    setPassword('');
    setShopName(t.shopName || '');
    setContactPhone(t.contactPhone || '');
    setAddress(t.address || '');
    setWorkingHours(t.workingHours || '');
    setBio(t.bio || '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveTailor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFeedback(null);

    try {
      if (editingTailorId) {
        await updateTailor({
          id: editingTailorId,
          data: {
            shopName,
            ownerName,
            address,
            contactPhone,
            workingHours,
            bio,
          },
        }).unwrap();
        setFeedback({ type: 'success', text: `Updated "${shopName}" successfully.` });
      } else {
        await createTailor({
          name: ownerName,
          email,
          password: password || undefined,
          phone: contactPhone,
          shopName,
          address,
          contactPhone,
          workingHours,
          bio,
        }).unwrap();
        setFeedback({
          type: 'success',
          text: `Tailor "${shopName}" created and now visible in Explore Tailors.`,
        });
      }
      setModalOpen(false);
      refetch();
    } catch (err: any) {
      setFormError(
        err?.data?.errors?.[0]?.message || err?.data?.message || err?.message || 'Save failed'
      );
    }
  };

  const handleDeleteWithCascadePrompt = async (
    label: string,
    fn: (cascade: boolean) => Promise<any>
  ) => {
    if (!confirm(`Delete ${label}?`)) return;
    setFeedback(null);
    try {
      await fn(false);
      setFeedback({ type: 'success', text: `${label} deleted.` });
      refetch();
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || 'Delete failed';
      if (msg.toLowerCase().includes('cascade')) {
        if (confirm(`${msg}\n\nDo you want to delete linked records as well?`)) {
          try {
            await fn(true);
            setFeedback({ type: 'success', text: `${label} and linked records deleted.` });
            refetch();
          } catch (cascadeErr: any) {
            setFeedback({
              type: 'error',
              text: cascadeErr?.data?.message || cascadeErr?.message || 'Cascade delete failed',
            });
          }
        }
      } else {
        setFeedback({ type: 'error', text: msg });
      }
    }
  };

  if (!adminReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-slate-500">
        Verifying handling team session...
      </div>
    );
  }

  if (!isAdminAuthed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl space-y-6">
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md mb-4">
              <ShieldCheck className="w-6 h-6 text-indigo-300" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Handling Team Console</h1>
            <p className="text-xs text-slate-500 mt-1">
              Restricted access for internal operations & support team only
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3.5 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Team Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@findmytailor.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Passcode / Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 px-4 bg-slate-900 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-semibold text-sm rounded-xl shadow transition-all"
            >
              {isLoggingIn ? 'Signing in...' : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Dedicated Standalone Admin Header */}
      <header className="sticky top-0 z-40 bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                FindMyTailor Admin
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-indigo-300 font-semibold -mt-0.5">
                Handling Team Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-semibold text-white">Handling Team</div>
              <div className="text-[11px] text-slate-400">{signedInAdminEmail}</div>
            </div>

            <Link
              href="/"
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3 h-3" />
            </Link>

            <button
              onClick={handleAdminSignOut}
              className="px-3 py-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-indigo-300">
            <ShieldCheck className="w-4 h-4" />
            <span>Platform Admin Panel</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            FindMyTailor Admin Console
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Add, edit, inspect, and delete Tailors, Services, Orders, and Users directly in one
            place.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Tailor</span>
          </button>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-all flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleAdminSignOut}
            className="px-4 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold text-xs rounded-xl border border-rose-400/30 transition-all flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock / Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Tailor Studios
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.totalTailors}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Scissors className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Services
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.totalServices}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Orders ({stats.pendingOrders} New)
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.totalOrders}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Completed Revenue
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {formatCurrency(stats.completedRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`text-sm p-4 rounded-2xl border flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="p-1 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs + Search */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'tailors', label: `Tailors (${tailors.length})`, icon: Store },
              { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
              { id: 'services', label: `Services (${services.length})`, icon: Scissors },
              { id: 'users', label: `Users (${users.length})`, icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            if (!adminReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-slate-500">
        Verifying handling team session...
      </div>
    );
  }

  if (!isAdminAuthed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl space-y-6">
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md mb-4">
              <ShieldCheck className="w-6 h-6 text-indigo-300" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Handling Team Console</h1>
            <p className="text-xs text-slate-500 mt-1">
              Restricted access for internal operations & support team only
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3.5 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Team Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@findmytailor.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Passcode / Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 px-4 bg-slate-900 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-semibold text-sm rounded-xl shadow transition-all"
            >
              {isLoggingIn ? 'Signing in...' : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Filter ${activeTab}...`}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-slate-500 animate-pulse">
          Loading admin records...
        </div>
      ) : isError ? (
        <div className="bg-white border border-rose-200 rounded-3xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-600">
            Could not load admin data. Make sure the backend server is running.
          </p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* TAILORS TAB */}
          {activeTab === 'tailors' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTailors.length === 0 ? (
                <div className="col-span-full bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-slate-500">
                  No tailors match your filter.
                </div>
              ) : (
                filteredTailors.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{t.shopName}</h3>
                          <p className="text-xs text-slate-500">
                            {t.ownerName} • {t.user?.email}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 shrink-0">
                          {t.services?.length || 0} svc
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{t.address}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{t.workingHours}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{t.contactPhone}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        href={`/tailors/${t.id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(t)}
                          className="py-1.5 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteWithCascadePrompt(`Tailor "${t.shopName}"`, (cascade) =>
                              deleteTailor({ id: t.id, cascade }).unwrap()
                            )
                          }
                          className="py-1.5 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded-lg flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Order #</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Tailor Shop</th>
                      <th className="px-5 py-3.5">Service</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Delivery</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-5 py-10 text-center text-slate-500">
                          No orders found.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                            {o.orderNumber}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-slate-800">{o.customer?.name}</div>
                            <div className="text-[11px] text-slate-500">{o.customer?.email}</div>
                          </td>
                          <td className="px-5 py-3.5 font-medium text-slate-700">
                            {o.tailorProfile?.shopName}
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">
                            {o.service?.name} (x{o.quantity})
                          </td>
                          <td className="px-5 py-3.5 font-bold text-slate-900">
                            {formatCurrency(o.totalPrice)}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={o.status} size="sm" />
                          </td>
                          <td className="px-5 py-3.5 text-slate-500">
                            {formatDate(o.requestedDeliveryDate)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() =>
                                handleDeleteWithCascadePrompt(`Order ${o.orderNumber}`, () =>
                                  deleteOrder(o.id).unwrap()
                                )
                              }
                              className="py-1.5 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-lg inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Service</th>
                      <th className="px-5 py-3.5">Tailor Shop</th>
                      <th className="px-5 py-3.5">Price</th>
                      <th className="px-5 py-3.5">Turnaround</th>
                      <th className="px-5 py-3.5">Orders</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredServices.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                          No services found.
                        </td>
                      </tr>
                    ) : (
                      filteredServices.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-slate-900">{s.name}</div>
                            <div className="text-[11px] text-slate-500 line-clamp-1">
                              {s.description}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-medium text-slate-700">
                            {s.tailorProfile?.shopName}
                          </td>
                          <td className="px-5 py-3.5 font-bold text-indigo-700">
                            {formatCurrency(s.price)}
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{s.estimatedDays} day(s)</td>
                          <td className="px-5 py-3.5 text-slate-600">{s._count?.orders ?? 0}</td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() =>
                                handleDeleteWithCascadePrompt(`Service "${s.name}"`, (cascade) =>
                                  deleteService({ id: s.id, cascade }).unwrap()
                                )
                              }
                              className="py-1.5 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-lg inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Phone</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Shop / Orders</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                          No users found.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-bold text-slate-900">{u.name}</td>
                          <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                          <td className="px-5 py-3.5 text-slate-600">{u.phone || '—'}</td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                u.role === 'TAILOR'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'bg-blue-50 text-blue-700'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">
                            {u.tailorProfile
                              ? u.tailorProfile.shopName
                              : `${u._count?.customerOrders ?? 0} order(s)`}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() =>
                                handleDeleteWithCascadePrompt(`User "${u.name}"`, (cascade) =>
                                  deleteUser({ id: u.id, cascade }).unwrap()
                                )
                              }
                              className="py-1.5 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-lg inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Tailor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Store className="w-5 h-5 text-indigo-600" />
                <span>{editingTailorId ? 'Edit Tailor Studio' : 'Add New Tailor Studio'}</span>
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveTailor} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Owner / Tailor Name
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Master Ramesh"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Shop / Studio Name
                  </label>
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Classic Stitch Studio"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {!editingTailorId && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Login Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tailor@example.com"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Password (optional)
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Default: Password123!"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Working Hours
                  </label>
                  <input
                    type="text"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    placeholder="Mon - Sat: 9:30 AM - 8:30 PM"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Shop Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="24 MG Road, Central Market"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Bio / Specialties
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Custom formal wear, designer blouses, alterations..."
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-5 py-2.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  {isCreating || isUpdating
                    ? 'Saving...'
                    : editingTailorId
                    ? 'Update Tailor'
                    : 'Create Tailor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
