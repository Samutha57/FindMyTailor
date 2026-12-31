'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/features/auth/authSlice';
import { useLoginMutation } from '@/features/api/apiSlice';
import { Scissors, Lock, Mail, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    try {
      const response = await login(data).unwrap();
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
          'Invalid email or password. Please try again.'
      );
    }
  };

  const handleFillDemo = (email: string) => {
    setValue('email', email, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
    setValue('password', 'Password123!', { shouldValidate: true, shouldDirty: true, shouldTouch: true });
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white border border-[#E8DFC0] p-7 sm:p-8 rounded-2xl">
        <div className="text-center">
          <div className="mx-auto w-11 h-11 rounded-xl bg-[#373312] flex items-center justify-center text-[#F8DC62] mb-3.5">
            <Scissors className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-[#373312] tracking-tight">Welcome Back</h2>
          <p className="mt-1 text-sm text-[#766B38]">
            Sign in to your customer or tailor account
          </p>
        </div>

        {/* Quick Demo Accounts */}
        <div className="bg-[#FAF6E8] border border-[#E8DFC0] rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#766B38]">
            <UserCheck className="w-3.5 h-3.5 text-[#373312]" />
            <span>Demo Accounts</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleFillDemo('customer@example.com')}
              className="px-3 py-2 text-xs bg-white hover:bg-[#FDF5CE] hover:border-[#FFA33D] border border-[#E8DFC0] rounded-lg text-left"
            >
              <span className="block font-semibold text-[#373312]">Customer</span>
              <span className="text-[11px] text-[#766B38] truncate block">Priya Sharma</span>
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('royal.tailors@example.com')}
              className="px-3 py-2 text-xs bg-white hover:bg-[#FDF5CE] hover:border-[#E8CE63] border border-[#E8DFC0] rounded-lg text-left"
            >
              <span className="block font-semibold text-[#766B38]">Tailor</span>
              <span className="text-[11px] text-[#766B38] truncate block">Royal Heritage</span>
            </button>
          </div>
        </div>

        {serverError && (
          <div className="bg-[#FDF2F2] border border-[#EBCACA] text-[#8B3232] text-sm p-3.5 rounded-xl flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#373312] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8F8452]">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                {...register('email')}
                placeholder="you@example.com"
                className={`w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#FAF6E8] border rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D] focus:border-[#373312] ${
                  errors.email ? 'border-[#D98888]' : 'border-[#E8DFC0]'
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-[#8B3232]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#373312] mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8F8452]">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                {...register('password')}
                placeholder="Enter your password"
                className={`w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#FAF6E8] border rounded-lg text-[#373312] placeholder:text-[#9A8F60] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFA33D] focus:border-[#373312] ${
                  errors.password ? 'border-[#D98888]' : 'border-[#E8DFC0]'
                }`}
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-[#8B3232]">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#373312] hover:bg-[#29260D] disabled:bg-[#FFA33D] text-white font-medium text-sm rounded-lg"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-[#766B38]">
          New here?{' '}
          <Link href="/register" className="font-semibold text-[#373312] hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
