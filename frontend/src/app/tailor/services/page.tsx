'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetMyTailorProfileQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} from '@/features/api/apiSlice';
import { formatCurrency } from '@/lib/utils';
import {
  Scissors,
  PlusCircle,
  Edit2,
  Trash2,
  Clock,
  AlertCircle,
  X,
  Tag,
} from 'lucide-react';

const COMMON_PRESETS = [
  { name: 'Shirt Stitching', price: 450, estimatedDays: 3, description: 'Formal & casual custom fit shirt' },
  { name: 'Pant / Trouser Stitching', price: 550, estimatedDays: 4, description: 'Custom formal trousers or chinos' },
  { name: 'Designer Blouse Stitching', price: 650, estimatedDays: 4, description: 'Padded princess-cut designer blouse' },
  { name: 'Churidar / Salwar Stitching', price: 750, estimatedDays: 5, description: 'Tailored ethnic suit with lining' },
  { name: 'Suit 2-Piece Tailoring', price: 3500, estimatedDays: 10, description: 'Custom blazer and tailored trouser' },
  { name: 'Garment Alterations', price: 150, estimatedDays: 1, description: 'Length, waist, or fitting adjustment' },
];

export default function TailorServicesPage() {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);

  const { data: profileResponse, isLoading, refetch } = useGetMyTailorProfileQuery(undefined, {
    skip: !isAuthenticated || user?.role !== 'TAILOR',
  });

  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [deleteService] = useDeleteServiceMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | string>(500);
  const [estimatedDays, setEstimatedDays] = useState<number | string>(3);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user?.role !== 'TAILOR') {
      router.push('/customer/dashboard');
    }
  }, [isInitialized, isAuthenticated, user, router]);

  const profile = profileResponse?.data;
  const services = profile?.services || [];

  const handleOpenCreate = () => {
    setEditingServiceId(null);
    setServiceName('');
    setDescription('');
    setPrice(500);
    setEstimatedDays(3);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (srv: any) => {
    setEditingServiceId(srv.id);
    setServiceName(srv.name);
    setDescription(srv.description);
    setPrice(srv.price);
    setEstimatedDays(srv.estimatedDays);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleApplyPreset = (preset: (typeof COMMON_PRESETS)[0]) => {
    setServiceName(preset.name);
    setDescription(preset.description);
    setPrice(preset.price);
    setEstimatedDays(preset.estimatedDays);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const numPrice = Number(price);
    const numDays = Number(estimatedDays);

    const trimmedName = serviceName.trim();
    const finalDesc = description.trim() || `${trimmedName} custom tailoring`;

    if (trimmedName.length < 2) {
      setErrorMsg('Service name must be at least 2 characters');
      return;
    }
    if (finalDesc.length < 5) {
      setErrorMsg('Description must be at least 5 characters');
      return;
    }
    if (isNaN(numPrice) || numPrice <= 0) {
      setErrorMsg('Price must be greater than 0');
      return;
    }
    if (isNaN(numDays) || numDays < 1 || !Number.isInteger(numDays)) {
      setErrorMsg('Estimated days must be a whole number of at least 1');
      return;
    }

    try {
      if (editingServiceId) {
        await updateService({
          id: editingServiceId,
          data: {
            name: trimmedName,
            description: finalDesc,
            price: numPrice,
            estimatedDays: numDays,
          },
        }).unwrap();
      } else {
        await createService({
          name: trimmedName,
          description: finalDesc,
          price: numPrice,
          estimatedDays: numDays,
        }).unwrap();
      }

      setModalOpen(false);
      refetch();
    } catch (err: any) {
      setErrorMsg(
        err?.data?.errors?.[0]?.message || err?.data?.message || err?.message || 'Could not save service'
      );
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Delete "${name}"?`)) {
      try {
        await deleteService(id).unwrap();
        refetch();
      } catch (err: any) {
        alert(err?.data?.message || 'Could not delete service');
      }
    }
  };

  if (!isInitialized || !isAuthenticated || user?.role !== 'TAILOR') return null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#373312] tracking-tight">
            Services & Pricing
          </h1>
          <p className="mt-1 text-sm text-[#766B38]">
            Add the services you offer with prices and turnaround times
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Services List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-[#E8DFC0] rounded-xl h-40" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white border border-[#E8DFC0] rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FDF5CE] flex items-center justify-center mx-auto text-[#373312]">
            <Scissors className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-[#373312]">No services yet</h3>
          <p className="text-sm text-[#766B38] max-w-sm mx-auto">
            Add at least one service so customers can place orders with your shop.
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-[#373312] hover:bg-[#29260D] text-white text-xs font-medium rounded-lg"
          >
            Add First Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((srv: any) => (
            <div
              key={srv.id}
              className="bg-white border border-[#E8DFC0] rounded-xl p-5 hover:border-[#FFA33D] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-base font-semibold text-[#373312]">{srv.name}</h3>
                  <span className="text-base font-bold text-[#373312] shrink-0">
                    {formatCurrency(srv.price)}
                  </span>
                </div>

                {srv.description && (
                  <p className="text-xs text-[#766B38] leading-relaxed min-h-[32px]">
                    {srv.description}
                  </p>
                )}

                <div className="mt-3.5 flex items-center gap-1.5 text-xs text-[#766B38] pt-3 border-t border-[#FDF5CE]">
                  <Clock className="w-3.5 h-3.5 text-[#E96A00]" />
                  <span>
                    Ready in{' '}
                    <strong className="text-[#373312]">
                      {srv.estimatedDays} day{srv.estimatedDays > 1 ? 's' : ''}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#FDF5CE] flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEdit(srv)}
                  className="py-1.5 px-3 bg-[#FDF5CE] hover:bg-[#E8DFC0] text-[#373312] text-xs font-medium rounded-lg flex items-center gap-1.5"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(srv.id, srv.name)}
                  className="py-1.5 px-3 bg-[#FDF2F2] hover:bg-[#F9E1E1] text-[#8B3232] text-xs font-medium rounded-lg border border-[#EBCACA] flex items-center gap-1.5"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1B1908]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8DFC0] rounded-2xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between border-b border-[#FDF5CE] pb-3">
              <h3 className="text-base font-bold text-[#373312] flex items-center gap-2">
                <Scissors className="w-4 h-4 text-[#373312]" />
                <span>{editingServiceId ? 'Edit Service' : 'Add Service'}</span>
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="text-[#766B38] hover:text-[#373312] p-1 rounded-lg hover:bg-[#FDF5CE]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!editingServiceId && (
              <div>
                <label className="text-[11px] font-semibold text-[#766B38] mb-1.5 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-[#373312]" />
                  <span>Quick Fill</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => handleApplyPreset(p)}
                      className="px-2.5 py-1 text-xs bg-[#FAF6E8] hover:bg-[#F8DC62] border border-[#E8DFC0] rounded-lg text-[#373312]"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-[#FDF2F2] border border-[#EBCACA] text-[#8B3232] text-xs p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#373312] mb-1">
                  Service Name
                </label>
                <input
                  type="text"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  placeholder="e.g. Formal Shirt Stitching"
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#373312] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief details about fit, lining, or style options..."
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#373312] mb-1">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-[#373312] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#373312] mb-1">
                    Estimated Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={estimatedDays}
                    onChange={(e) => setEstimatedDays(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-[#373312] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#FDF5CE]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#564E29] hover:bg-[#FDF5CE] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-5 py-2 text-xs font-medium bg-[#373312] hover:bg-[#29260D] text-white rounded-lg"
                >
                  {isCreating || isUpdating ? 'Saving...' : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
