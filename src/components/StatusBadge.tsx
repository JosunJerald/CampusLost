import React from 'react';
import { ItemStatus, ClaimStatus } from '../types';

interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let bg = 'bg-[#1B2540]';
  let border = 'border-[#29324C]';
  let text = 'text-[#A7B2CE]';
  let dot = 'bg-[#627299]';
  let label = status.replace(/_/g, ' ');

  switch (status) {
    case 'reported':
    case 'submitted':
      bg = 'bg-[#22D3EE]/10';
      border = 'border-[#22D3EE]/30';
      text = 'text-[#22D3EE]';
      dot = 'bg-[#22D3EE] shadow-[0_0_8px_rgba(34,211,238,0.5)]';
      label = status === 'submitted' ? 'Claim Submitted' : 'Reported';
      break;

    case 'awaiting_intake':
      bg = 'bg-[#FBBF24]/10';
      border = 'border-[#FBBF24]/30';
      text = 'text-[#FBBF24]';
      dot = 'bg-[#FBBF24] animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.5)]';
      label = 'Awaiting Intake';
      break;

    case 'in_custody':
      bg = 'bg-[#34D399]/10';
      border = 'border-[#34D399]/30';
      text = 'text-[#34D399]';
      dot = 'bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.5)]';
      label = 'In Campus Custody';
      break;

    case 'potential_match':
      bg = 'bg-[#8B5CF6]/15';
      border = 'border-[#8B5CF6]/40';
      text = 'text-[#C4B5FD]';
      dot = 'bg-[#8B5CF6] animate-ping shadow-[0_0_8px_rgba(139,92,246,0.6)]';
      label = 'Potential Match Found';
      break;

    case 'claim_pending':
    case 'under_review':
      bg = 'bg-[#FBBF24]/15';
      border = 'border-[#FBBF24]/40';
      text = 'text-[#FDE68A]';
      dot = 'bg-[#FBBF24] shadow-[0_0_8px_rgba(251,191,36,0.5)]';
      label = status === 'under_review' ? 'Under Review' : 'Claim Pending';
      break;

    case 'evidence_requested':
      bg = 'bg-[#FB923C]/15';
      border = 'border-[#FB923C]/40';
      text = 'text-[#FDBA74]';
      dot = 'bg-[#FB923C] animate-pulse shadow-[0_0_8px_rgba(251,146,60,0.5)]';
      label = 'Evidence Requested';
      break;

    case 'ready_for_pickup':
    case 'approved':
      bg = 'bg-[#34D399]/15';
      border = 'border-[#34D399]/40';
      text = 'text-[#6EE7B7]';
      dot = 'bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.5)]';
      label = status === 'approved' ? 'Claim Approved' : 'Ready for Pickup';
      break;

    case 'returned':
      bg = 'bg-[#1B2540]';
      border = 'border-[#29324C]';
      text = 'text-[#A7B2CE]';
      dot = 'bg-[#627299]';
      label = 'Returned / Resolved';
      break;

    case 'rejected':
    case 'cancelled':
      bg = 'bg-[#F87171]/15';
      border = 'border-[#F87171]/35';
      text = 'text-[#FCA5A5]';
      dot = 'bg-[#F87171]';
      label = status === 'rejected' ? 'Claim Declined' : 'Cancelled';
      break;
  }

  const paddingClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${bg} ${border} ${text} ${paddingClass} capitalize backdrop-blur-sm`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};
