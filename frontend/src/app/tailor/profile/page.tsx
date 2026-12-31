'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetMyTailorProfileQuery,
  useUpdateMyTailorProfileMutation,
} from '@/features/api/apiSlice';
import { updateUserProfile } from '@/features/auth/authSlice';
import {
  Store,
  MapPin,
  Clock,
  Phone,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
} from 'lucide-react';

export default function TailorProfileSettingsPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, isAuthenticated, isInitialized } = useSelector((state: RootState) => state.auth);

  const { data: profileResponse, refetch } = useGetMyTailorProfileQuery(undefined, {
    skip: !isAuthenticated || user?.role !== 'TAILOR',
  });

  const [updateProfile, { isLoading: isSaving }] = useUpdateMyTailorProfileMutation();

  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const [bio, setBio] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user?.role !== 'TAILOR') {
      router.push('/customer/dashboard');
    }
  }, [isInitialized, isAuthenticated, user, router]);

  useEffect(() => {
    const profile = profileResponse?.data || user?.tailorProfile;
    if (profile) {
      setShopName(profile.shopName || '');
      setOwnerName(profile.ownerName || user?.name || '');
      setAddress(profile.address || '');
      setContactPhone(profile.contactPhone || user?.phone || '');
      setWorkingHours(profile.workingHours || '');
      setBio(profile.bio || '');
    }
  }, [profileResponse, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await updateProfile({
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        address: address.trim(),
        contactPhone: contactPhone.trim(),
        workingHours: workingHours.trim(),
        bio: bio.trim(),
      }).unwrap();

      if (response.success && response.data) {
        setSuccessMsg('Shop profile saved.');
        if (user) {
          dispatch(
            updateUserProfile({
              ...user,
              name: ownerName.trim(),
              tailorProfile: response.data,
            })
          );
        }
        refetch();
      }
    } catch (err: any) {
      setErrorMsg(
        err?.data?.errors?.[0]?.message ||
          err?.data?.message ||
          err?.message ||
          'Could not update shop profile.'
      );
    }
  };

  if (!isInitialized || !isAuthenticated || user?.role !== 'TAILOR') return null;

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg text-sm text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D]';

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#373312] tracking-tight">
          Shop Profile
        </h1>
        <p className="mt-1 text-sm text-[#766B38]">
          Update your shop details, working hours, and description
        </p>
      </div>

      {successMsg && (
        <div className="bg-[#FDF5CE] border border-[#FFA33D] text-[#29260D] text-sm p-3.5 rounded-xl flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#373312] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-[#FDF2F2] border border-[#EBCACA] text-[#8B3232] text-sm p-3.5 rounded-xl flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-[#E8DFC0] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Shop Name
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                required
                placeholder="Royal Heritage Tailors"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Owner Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                placeholder="Rajesh Kumar"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
                placeholder="+91 98450 11223"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Working Hours
              </label>
              <input
                type="text"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                required
                placeholder="Mon - Sat: 9:30 AM - 8:30 PM"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#373312] mb-1">
              Shop Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              placeholder="42 Gandhi Road, Commercial Street"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#373312] mb-1">
              About Your Shop
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Describe your experience, garments, and specialties..."
              className={inputClass}
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-[#373312] hover:bg-[#29260D] text-white font-medium text-xs rounded-lg flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>

        {/* Live Preview */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#766B38]">
            <Eye className="w-4 h-4 text-[#373312]" />
            <span>Customer Preview</span>
          </div>

          <div className="bg-white border border-[#E8DFC0] rounded-2xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#373312] flex items-center justify-center text-[#F8DC62] shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#373312] text-base leading-tight">
                  {shopName || 'Your Shop Name'}
                </h3>
                <p className="text-xs text-[#766B38] mt-0.5">
                  Owner: <span className="text-[#373312] font-medium">{ownerName || user.name}</span>
                </p>
              </div>
            </div>

            {bio && <p className="text-xs text-[#564E29] leading-relaxed">{bio}</p>}

            <div className="space-y-2 text-xs text-[#564E29] pt-3 border-t border-[#FDF5CE]">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E96A00] shrink-0 mt-0.5" />
                <span className="line-clamp-2">{address || 'Address not set'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                <span>{workingHours || 'Hours not set'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#E96A00] shrink-0" />
                <span>{contactPhone || 'Phone not set'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
