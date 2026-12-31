'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/features/auth/authSlice';
import { useRegisterMutation } from '@/features/api/apiSlice';
import { Scissors, User, Store, AlertCircle, ArrowRight } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(8, 'Phone number must be at least 8 digits'),
  role: z.enum(['CUSTOMER', 'TAILOR']),
  // Tailor fields
  shopName: z.string().optional(),
  address: z.string().optional(),
  contactPhone: z.string().optional(),
  workingHours: z.string().optional(),
  bio: z.string().optional(),
});

type RegisterFormData = z.infer<typeof registerSchema>;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') === 'TAILOR' ? 'TAILOR' : 'CUSTOMER';
  const [selectedRole, setSelectedRole] = useState<'CUSTOMER' | 'TAILOR'>(initialRole);
  const dispatch = useDispatch();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: initialRole,
    },
  });

  const handleRoleChange = (role: 'CUSTOMER' | 'TAILOR') => {
    setSelectedRole(role);
    setValue('role', role);
  };

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      const response = await registerUser(data).unwrap();
      if (response.success && response.data) {
        dispatch(
          setCredentials({
            user: response.data.user,
            token: response.data.token,
          })
        );
        if (response.data.user.role === 'TAILOR') {
          router.push('/tailor/dashboard');
        } else {
          router.push('/customer/dashboard');
        }
      }
    } catch (err: any) {
      setServerError(
        err?.data?.errors?.[0]?.message ||
          err?.data?.message ||
          err?.error ||
          err?.message ||
          'Registration failed. Please check your information.'
      );
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full px-3.5 py-2.5 text-sm bg-[#FAF6E8] border rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D] focus:border-[#373312] ${
      hasError ? 'border-[#D98888]' : 'border-[#E8DFC0]'
    }`;

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full space-y-6 bg-white border border-[#E8DFC0] p-7 sm:p-8 rounded-2xl">
        <div className="text-center">
          <div className="mx-auto w-11 h-11 rounded-xl bg-[#373312] flex items-center justify-center text-[#F8DC62] mb-3.5">
            <Scissors className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-[#373312] tracking-tight">
            Create Your Account
          </h2>
          <p className="mt-1 text-sm text-[#766B38]">
            Sign up as a customer or register your tailoring shop
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 p-1 bg-[#FDF5CE] border border-[#E8DFC0] rounded-xl gap-1">
          <button
            type="button"
            onClick={() => handleRoleChange('CUSTOMER')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium ${
              selectedRole === 'CUSTOMER'
                ? 'bg-white text-[#373312] border border-[#E8DFC0]'
                : 'text-[#766B38] hover:text-[#373312]'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Customer</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange('TAILOR')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium ${
              selectedRole === 'TAILOR'
                ? 'bg-[#F8DC62] text-[#373312] border border-[#E8CE63]'
                : 'text-[#766B38] hover:text-[#373312]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Tailor</span>
          </button>
        </div>

        {serverError && (
          <div className="bg-[#FDF2F2] border border-[#EBCACA] text-[#8B3232] text-sm p-3.5 rounded-xl flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register('role')} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Full Name
              </label>
              <input
                type="text"
                {...register('name')}
                placeholder="Priya Sharma"
                className={inputClass(!!errors.name)}
              />
              {errors.name && <p className="mt-1 text-xs text-[#8B3232]">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                {...register('phone')}
                placeholder="+91 98765 43210"
                className={inputClass(!!errors.phone)}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-[#8B3232]">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="name@example.com"
                className={inputClass(!!errors.email)}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#8B3232]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#373312] mb-1">
                Password (min. 6 characters)
              </label>
              <input
                type="password"
                {...register('password')}
                placeholder="Create a password"
                className={inputClass(!!errors.password)}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-[#8B3232]">{errors.password.message}</p>
              )}
            </div>
          </div>

          {selectedRole === 'TAILOR' && (
            <div className="pt-4 border-t border-[#E8DFC0] space-y-4">
              <h4 className="text-sm font-semibold text-[#373312] flex items-center gap-2">
                <Store className="w-4 h-4 text-[#373312]" />
                <span>Shop Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#373312] mb-1">
                    Shop Name
                  </label>
                  <input
                    type="text"
                    {...register('shopName')}
                    placeholder="e.g. Rajesh Tailoring"
                    className={inputClass()}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#373312] mb-1">
                    Shop Phone
                  </label>
                  <input
                    type="tel"
                    {...register('contactPhone')}
                    placeholder="+91 98450 11223"
                    className={inputClass()}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#373312] mb-1">
                  Shop Address
                </label>
                <input
                  type="text"
                  {...register('address')}
                  placeholder="e.g. 42 Gandhi Road, Commercial Street"
                  className={inputClass()}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#373312] mb-1">
                  Working Hours
                </label>
                <input
                  type="text"
                  {...register('workingHours')}
                  placeholder="e.g. Mon - Sat: 9:30 AM - 8:30 PM"
                  className={inputClass()}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#373312] mb-1">
                  About Your Shop
                </label>
                <textarea
                  {...register('bio')}
                  rows={2}
                  placeholder="Mention the garments and alterations you specialize in..."
                  className={inputClass()}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#373312] hover:bg-[#29260D] disabled:bg-[#FFA33D] text-white font-medium text-sm rounded-lg"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-[#766B38]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#373312] hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-[#766B38] text-sm">
          Loading...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
