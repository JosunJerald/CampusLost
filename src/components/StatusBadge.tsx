import React from 'react';
import { ItemStatus, ClaimStatus } from '../types';

interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let bg = 'bg-slate-100';
  let border = 'border-slate-200';
  let text = 'text-slate-700';
  let dot = 'bg-slate-400';
  let isPulsing = false;
  let label = status.replace(/_/g, ' ');

  switch (status) {
    case 'reported':
    case 'submitted':
      bg = 'bg-blue-50';
      border = 'border-blue-200';
      text = 'text-blue-700';
      dot = 'bg-blue-600';
      label = status === 'submitted' ? 'Claim Submitted' : 'Reported';
      break;

    case 'awaiting_intake':
      bg = 'bg-amber-50';
      border = 'border-amber-200';
      text = 'text-amber-800';
      dot = 'bg-amber-600';
      label = 'Awaiting Intake';
      break;

    case 'in_custody':
      bg = 'bg-emerald-50';
      border = 'border-emerald-200';
      text = 'text-emerald-700';
      dot = 'bg-emerald-600';
      label = 'In Campus Custody';
      break;

    case 'potential_match':
      bg = 'bg-indigo-50';
      border = 'border-indigo-200';
      text = 'text-indigo-700';
      dot = 'bg-indigo-600';
      isPulsing = true;
      label = 'Potential Match Found';
      break;

    case 'claim_pending':
    case 'under_review':
      bg = 'bg-amber-50';
      border = 'border-amber-200';
      text = 'text-amber-800';
      dot = 'bg-amber-600';
      label = status === 'under_review' ? 'Under Review' : 'Claim Pending';
      break;

    case 'evidence_requested':
      bg = 'bg-orange-50';
      border = 'border-orange-200';
      text = 'text-orange-800';
      dot = 'bg-orange-600';
      isPulsing = true;
      label = 'Evidence Requested';
      break;

    case 'ready_for_pickup':
    case 'approved':
      bg = 'bg-emerald-50';
      border = 'border-emerald-200';
      text = 'text-emerald-700';
      dot = 'bg-emerald-600';
      isPulsing = true;
      label = status === 'approved' ? 'Claim Approved' : 'Ready for Pickup';
      break;

    case 'returned':
      bg = 'bg-slate-100';
      border = 'border-slate-200';
      text = 'text-slate-600';
      dot = 'bg-slate-400';
      label = 'Returned / Resolved';
      break;

    case 'rejected':
    case 'cancelled':
      bg = 'bg-rose-50';
      border = 'border-rose-200';
      text = 'text-rose-700';
      dot = 'bg-rose-600';
      label = status === 'rejected' ? 'Claim Declined' : 'Cancelled';
      break;
  }

  const paddingClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${bg} ${border} ${text} ${paddingClass} capitalize backdrop-blur-xs transition-colors`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {isPulsing && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dot} opacity-75`} />
        )}
        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dot}`} />
      </span>
      {label}
    </span>
  );
};
