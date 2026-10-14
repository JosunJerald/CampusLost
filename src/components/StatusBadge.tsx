import React from 'react';
import { ItemStatus, ClaimStatus } from '../types';

interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let bg = 'bg-surface-container';
  let border = 'border-outline-variant';
  let text = 'text-on-surface';
  let dot = 'bg-outline';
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
      dot = 'bg-amber-500 animate-pulse';
      label = 'Awaiting Intake';
      break;

    case 'in_custody':
      bg = 'bg-emerald-50';
      border = 'border-emerald-200';
      text = 'text-emerald-800';
      dot = 'bg-emerald-600';
      label = 'In Campus Custody';
      break;

    case 'potential_match':
      bg = 'bg-purple-50';
      border = 'border-purple-200';
      text = 'text-purple-800';
      dot = 'bg-purple-600 animate-ping';
      label = 'Potential Match Found';
      break;

    case 'claim_pending':
    case 'under_review':
      bg = 'bg-amber-100';
      border = 'border-amber-300';
      text = 'text-amber-900';
      dot = 'bg-amber-600';
      label = status === 'under_review' ? 'Under Review' : 'Claim Pending';
      break;

    case 'evidence_requested':
      bg = 'bg-orange-50';
      border = 'border-orange-200';
      text = 'text-orange-800';
      dot = 'bg-orange-600 animate-bounce';
      label = 'Evidence Requested';
      break;

    case 'ready_for_pickup':
    case 'approved':
      bg = 'bg-emerald-100';
      border = 'border-emerald-300';
      text = 'text-emerald-900';
      dot = 'bg-emerald-700';
      label = status === 'approved' ? 'Claim Approved' : 'Ready for Pickup';
      break;

    case 'returned':
      bg = 'bg-slate-100';
      border = 'border-slate-300';
      text = 'text-slate-700';
      dot = 'bg-slate-500';
      label = 'Returned / Resolved';
      break;

    case 'rejected':
    case 'cancelled':
      bg = 'bg-rose-50';
      border = 'border-rose-200';
      text = 'text-rose-800';
      dot = 'bg-rose-600';
      label = status === 'rejected' ? 'Claim Declined' : 'Cancelled';
      break;
  }

  const paddingClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${bg} ${border} ${text} ${paddingClass} capitalize`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};
