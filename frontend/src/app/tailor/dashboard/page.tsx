'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetTailorOrdersQuery,
  useGetMyTailorProfileQuery,
  useUpdateOrderStatusMutation,
} from '@/features/api/apiSlice';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDate, formatOrderLabel } from '@/lib/utils';
import {
  CheckCircle2,
  AlertCircle,
  Scissors,
  ArrowRight,
  ShoppingBag,
  Bell,
  Layers,
  MapPin,
  Clock,
  Phone,
  IndianRupee,
  ExternalLink,
} from 'lucide-react';

export default function TailorDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);

  const { data: profileResponse } = useGetMyTailorProfileQuery(undefined, {
    skip: !isAuthenticated || user?.role !== 'TAILOR',
  });
  const { data: ordersResponse, isLoading, refetch } = useGetTailorOrdersQuery(undefined, {
    skip: !isAuthenticated || user?.role !== 'TAILOR',
  });
  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  const orders: any[] = Array.isArray(ordersResponse)
    ? ordersResponse
    : Array.isArray(ordersResponse?.data)
    ? ordersResponse.data
    : [];

  useEffect(() => {
    if (isInitialized) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'TAILOR') {
        router.push('/customer/dashboard');
      }
    }
  }, [isInitialized, isAuthenticated, user, router]);

  if (!isInitialized || !isAuthenticated || user?.role !== 'TAILOR') return null;

  const profile = profileResponse?.data || user?.tailorProfile;

  const incomingOrders = orders.filter((o: any) => o.status === 'ORDER_PLACED');
  const activeOrders = orders.filter(
    (o: any) => !['ORDER_PLACED', 'COMPLETED', 'REJECTED'].includes(o.status)
  );
  const completedOrders = orders.filter((o: any) => o.status === 'COMPLETED');
  const completedRevenue = completedOrders.reduce(
    (sum: number, o: any) => sum + (Number(o.totalPrice) || 0),
    0
  );
  const serviceCount = profile?.services?.length ?? 0;

  const handleQuickAccept = async (orderId: string) => {
    try {
      await updateOrderStatus({
        orderId,
        status: 'ACCEPTED',
        note: 'Order confirmed and accepted from dashboard',
      }).unwrap();
      refetch();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to accept order');
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      {/* Welcome Banner */}
      <div className="bg-[#373312] rounded-2xl p-6 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-medium text-[#F8DC62]">
            Tailor Dashboard
          </span>
          <h1 className="text-2xl font-bold mt-0.5">
            {profile?.shopName || `${user.name}'s Shop`}
          </h1>
          <p className="text-sm text-[#E8DFC0] mt-1">
            Review new orders, update progress stages, and manage your services.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/tailor/orders"
            className="px-4 py-2 bg-[#F8DC62] text-[#373312] hover:bg-[#F1D045] font-semibold text-xs rounded-lg flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Manage Orders</span>
          </Link>
          <Link
            href="/tailor/services"
            className="px-4 py-2 bg-transparent hover:bg-[#29260D] text-white font-medium text-xs rounded-lg border border-[#FFA33D] flex items-center gap-1.5"
          >
            <Scissors className="w-4 h-4" />
            <span>Services ({serviceCount})</span>
          </Link>
        </div>
      </div>

      {/* Shop Quick Info */}
      {profile && (
        <div className="bg-white border border-[#E8DFC0] rounded-xl px-4 py-3 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs text-[#564E29]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#373312]" />
              <span>{profile.address}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#373312]" />
              <span>{profile.workingHours}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#373312]" />
              <span>{profile.contactPhone}</span>
            </span>
          </div>
          <Link
            href={`/tailors/${profile.id}`}
            className="font-semibold text-[#373312] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Public Shop Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E8DFC0] rounded-xl p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#FDF5CE] border border-[#E8CE63]/70 flex items-center justify-center text-[#8A4E00] shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">New Orders</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">
              {incomingOrders.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#FDF5CE] flex items-center justify-center text-[#373312] shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">In Progress</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">
              {activeOrders.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#FBF0BC] flex items-center justify-center text-[#373312] shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">Completed</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">
              {completedOrders.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFC0] rounded-xl p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#FAF6E8] border border-[#E8DFC0] flex items-center justify-center text-[#564E29] shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#766B38]">Completed Revenue</p>
            <p className="text-2xl font-bold text-[#373312] leading-tight">
              {formatCurrency(completedRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Attention Alert */}
      {incomingOrders.length > 0 && (
        <div className="bg-[#FDF5CE] border border-[#E8CE63] rounded-xl p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#F8DC62] flex items-center justify-center text-[#766B38] shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#373312] text-sm">
                  {incomingOrders.length} new order{incomingOrders.length > 1 ? 's' : ''} waiting for your reply
                </h3>
                <p className="text-xs text-[#766B38]">
                  Accept or decline so customers know when work starts.
                </p>
              </div>
            </div>
            <Link
              href="/tailor/orders?filter=incoming"
              className="px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg text-center shrink-0"
            >
              Review Orders
            </Link>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#373312]">Recent Orders</h2>
          <Link
            href="/tailor/orders"
            className="text-xs font-semibold text-[#373312] hover:underline flex items-center gap-1"
          >
            <span>View All ({orders.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-xl p-6 border border-[#E8DFC0] animate-pulse">
            <div className="h-4 bg-[#FDF5CE] rounded w-1/3 mx-auto" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-[#E8DFC0] rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FDF5CE] flex items-center justify-center mx-auto text-[#373312]">
              <Scissors className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-[#373312]">No orders yet</h3>
            <p className="text-sm text-[#766B38] max-w-sm mx-auto">
              Keep your shop profile and service prices updated so customers can find you.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <Link
                href="/tailor/services"
                className="px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white rounded-lg text-xs font-medium"
              >
                Add Services
              </Link>
              <Link
                href="/tailor/profile"
                className="px-4 py-2 bg-[#FDF5CE] hover:bg-[#E8DFC0] text-[#373312] rounded-lg text-xs font-medium"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.slice(0, 5).map((order: any) => (
              <div
                key={order.id}
                className="bg-white border border-[#E8DFC0] rounded-xl p-4 hover:border-[#FFA33D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#373312]">
                      {formatOrderLabel(order.orderNumber)}
                    </span>
                    <StatusBadge status={order.status} size="sm" />
                  </div>
                  <h4 className="font-semibold text-[#373312] text-sm">
                    {order.service?.name} (Qty: {order.quantity}) — {formatCurrency(order.totalPrice)}
                  </h4>
                  <p className="text-xs text-[#766B38]">
                    Customer: <strong className="text-[#373312]">{order.customer?.name}</strong>{' '}
                    ({order.customer?.phone || 'No phone'}) · Due:{' '}
                    {formatDate(order.requestedDeliveryDate)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {order.status === 'ORDER_PLACED' && (
                    <button
                      onClick={() => handleQuickAccept(order.id)}
                      disabled={isUpdating}
                      className="py-2 px-3.5 bg-[#F8DC62] hover:bg-[#F1D045] text-[#373312] font-semibold text-xs rounded-lg flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Quick Accept</span>
                    </button>
                  )}
                  <Link
                    href={`/tailor/orders/${order.id}`}
                    className="py-2 px-4 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg flex items-center gap-1.5"
                  >
                    <span>Update Status</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
