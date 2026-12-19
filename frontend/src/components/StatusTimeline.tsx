import React from 'react';
import { cn, formatDateTime } from '@/lib/utils';
import StatusBadge from './StatusBadge';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Scissors,
  Ruler,
  Layers,
  Sparkles,
  PackageCheck,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

export const WORKFLOW_STAGES = [
  { id: 'ORDER_PLACED', label: 'Order Placed', icon: Clock },
  { id: 'ACCEPTED', label: 'Accepted', icon: UserCheck },
  { id: 'MEASUREMENT', label: 'Measurement', icon: Ruler },
  { id: 'CUTTING', label: 'Cutting', icon: Scissors },
  { id: 'STITCHING', label: 'Stitching', icon: Layers },
  { id: 'FINISHING', label: 'Finishing', icon: Sparkles },
  { id: 'QUALITY_CHECK', label: 'Quality Check', icon: ShieldCheck },
  { id: 'READY_FOR_PICKUP', label: 'Ready', icon: PackageCheck },
  { id: 'COMPLETED', label: 'Completed', icon: CheckCircle2 },
];

export interface StatusHistoryItem {
  id: string;
  status: string;
  note?: string | null;
  createdAt: string;
  changedBy?: {
    id: string;
    name: string;
    role: string;
  } | null;
}

interface StatusTimelineProps {
  currentStatus: string;
  history?: StatusHistoryItem[];
  className?: string;
}

export default function StatusTimeline({
  currentStatus,
  history = [],
  className,
}: StatusTimelineProps) {
  const isRejected = currentStatus === 'REJECTED';
  const currentStageIndex = WORKFLOW_STAGES.findIndex((s) => s.id === currentStatus);

  return (
    <div className={cn('space-y-6', className)}>
      {isRejected ? (
        <div className="bg-[#FDF2F2] border border-[#EBCACA] rounded-xl p-5 flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F9E1E1] flex items-center justify-center shrink-0 text-[#8B3232]">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-[#6E2222] text-base">Order Rejected</h3>
            <p className="text-[#8B3232] text-sm mt-1">
              The tailor could not accept this order. Check the history below for details.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E8DFC0] rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-semibold text-[#373312]">Order Progress</h3>
              <p className="text-xs text-[#766B38] mt-0.5">
                Current stage:{' '}
                <span className="font-semibold text-[#373312]">
                  {WORKFLOW_STAGES.find((s) => s.id === currentStatus)?.label || currentStatus}
                </span>
              </p>
            </div>
            <StatusBadge status={currentStatus} size="sm" />
          </div>

          {/* Desktop horizontal stepper */}
          <div className="hidden lg:flex items-start justify-between relative">
            <div className="absolute top-5 left-6 right-6 h-0.5 bg-[#E8DFC0] z-0">
              <div
                className="h-full bg-[#373312] transition-all duration-500"
                style={{
                  width: `${
                    currentStageIndex >= 0
                      ? (currentStageIndex / (WORKFLOW_STAGES.length - 1)) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            {WORKFLOW_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isPast = currentStageIndex > idx;
              const isCurrent = currentStageIndex === idx;

              return (
                <div key={stage.id} className="flex flex-col items-center relative z-10 flex-1">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center',
                      isPast
                        ? 'bg-[#373312] text-white'
                        : isCurrent
                        ? 'bg-[#F8DC62] border-2 border-[#373312] text-[#373312]'
                        : 'bg-[#FAF6E8] border border-[#E8DFC0] text-[#9A8F60]'
                    )}
                  >
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span
                    className={cn(
                      'text-[11px] mt-2 text-center max-w-[78px] leading-tight',
                      isCurrent
                        ? 'text-[#373312] font-semibold'
                        : isPast
                        ? 'text-[#373312] font-medium'
                        : 'text-[#8F8452]'
                    )}
                  >
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Mobile vertical stepper */}
          <div className="lg:hidden space-y-2.5">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isPast = currentStageIndex > idx;
              const isCurrent = currentStageIndex === idx;

              return (
                <div key={stage.id} className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                      isPast
                        ? 'bg-[#373312] text-white'
                        : isCurrent
                        ? 'bg-[#F8DC62] border-2 border-[#373312] text-[#373312]'
                        : 'bg-[#FDF5CE] text-[#8F8452]'
                    )}
                  >
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span
                    className={cn(
                      'flex-1 text-sm',
                      isCurrent
                        ? 'font-semibold text-[#373312]'
                        : isPast
                        ? 'font-medium text-[#373312]'
                        : 'text-[#8F8452]'
                    )}
                  >
                    {stage.label}
                  </span>
                  {isCurrent && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F8DC62] text-[#373312]">
                      Current
                    </span>
                  )}
                  {isPast && <span className="text-[11px] text-[#766B38]">Done</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Status History */}
      <div className="bg-white border border-[#E8DFC0] rounded-xl p-5">
        <h4 className="text-base font-semibold text-[#373312] mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#373312]" />
          <span>Update History</span>
        </h4>

        {history.length === 0 ? (
          <p className="text-sm text-[#766B38]">No updates yet.</p>
        ) : (
          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E8DFC0]">
            {history.map((item, idx) => (
              <div key={item.id || idx} className="relative">
                <div className="absolute -left-6 top-2 w-2.5 h-2.5 rounded-full bg-[#373312] ring-4 ring-[#FDF5CE]" />

                <div className="bg-[#FAF6E8] border border-[#E8DFC0] rounded-lg p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <StatusBadge status={item.status} size="sm" />
                    <span className="text-xs text-[#766B38]">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>

                  {item.note && (
                    <p className="text-sm text-[#373312] mt-1.5 leading-relaxed">{item.note}</p>
                  )}

                  {item.changedBy && (
                    <div className="mt-2 pt-2 border-t border-[#E8DFC0] flex items-center gap-1.5 text-xs text-[#766B38]">
                      <span>By</span>
                      <span className="font-medium text-[#373312]">{item.changedBy.name}</span>
                      <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[#FDF5CE] text-[#373312] rounded font-medium">
                        {item.changedBy.role}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
