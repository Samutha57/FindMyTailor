import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string | Date): string {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatOrderLabel(orderNumber?: string | null): string {
  if (!orderNumber) return 'Order';
  const match = orderNumber.match(/(\d{3,6})$/);
  if (match) return `Order #${match[1]}`;
  const parts = orderNumber.split('-').filter(Boolean);
  const shortCode = parts.length > 1 ? parts[parts.length - 1] : orderNumber.slice(-4);
  return `Order #${shortCode}`;
}

export function formatDateTime(dateString: string | Date): string {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
