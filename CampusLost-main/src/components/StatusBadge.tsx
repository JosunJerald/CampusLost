import React from 'react';
import { ItemStatus, ClaimStatus } from '../types';

interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  let bg = 'bg-[#F5F5F7] dark:bg-[#292D2A]';
  let border = 'border-black/[0.06] dark:border-white/[0.08]';
  let text = 'text-[#515154] dark:text-[#A6AAA6]';
  let dot = 'bg-[#86868B] dark:bg-[#7A7F7A]';
  let isPulsing = false;
  let label = status.replace(/_/g, ' ');

  switch (status) {
    case 'reported':
    case 'submitted':
      bg = 'bg-[#F2F5F8] dark:bg-[#1A2633]';
      border = 'border-[#D9E3EC] dark:border-[#2D455D]';
      text = 'text-[#2D4D68] dark:text-[#93BFE6]';
      dot = 'bg-[#436C8F] dark:bg-[#5E9FD6]';
      label = status === 'submitted' ? 'Claim Submitted' : 'Reported';
      break;

    case 'awaiting_intake':
      bg = 'bg-[#FAF4E8] dark:bg-[#2E2413]';
      border = 'border-[#EFE1C4] dark:border-[#524124]';
      text = 'text-[#7D5414] dark:text-[#E8BD68]';
      dot = 'bg-[#B07B28] dark:bg-[#D4A347]';
      label = 'Awaiting Intake';
      break;

    case 'in_custody':
      bg = 'bg-[#EAF3EC] dark:bg-[#1A2E20]';
      border = 'border-[#CFE5D6] dark:border-[#2B5238]';
      text = 'text-[#225337] dark:text-[#8BB79A]';
      dot = 'bg-[#2D5A43] dark:bg-[#8BB79A]';
      label = 'In Custody';
      break;

    case 'potential_match':
      bg = 'bg-[#F4EFF8] dark:bg-[#281D33]';
      border = 'border-[#E2D5EA] dark:border-[#4B3461]';
      text = 'text-[#56366E] dark:text-[#CBB0E4]';
      dot = 'bg-[#7B5398] dark:bg-[#B38DD6]';
      isPulsing = true;
      label = 'Potential Match';
      break;

    case 'claim_pending':
    case 'under_review':
      bg = 'bg-[#FAF4E8] dark:bg-[#2E2413]';
      border = 'border-[#EFE1C4] dark:border-[#524124]';
      text = 'text-[#7D5414] dark:text-[#E8BD68]';
      dot = 'bg-[#B07B28] dark:bg-[#D4A347]';
      label = status === 'under_review' ? 'Under Review' : 'Claim Pending';
      break;

    case 'evidence_requested':
      bg = 'bg-[#FDF2EC] dark:bg-[#301D14]';
      border = 'border-[#F8D8C8] dark:border-[#5A3523]';
      text = 'text-[#8E431B] dark:text-[#F3A57B]';
      dot = 'bg-[#C2622F] dark:bg-[#E27D48]';
      isPulsing = true;
      label = 'Evidence Requested';
      break;

    case 'ready_for_pickup':
    case 'approved':
      bg = 'bg-[#EAF3EC] dark:bg-[#1A2E20]';
      border = 'border-[#CFE5D6] dark:border-[#2B5238]';
      text = 'text-[#225337] dark:text-[#8BB79A]';
      dot = 'bg-[#2D5A43] dark:bg-[#8BB79A]';
      isPulsing = true;
      label = status === 'approved' ? 'Claim Approved' : 'Ready for Pickup';
      break;

    case 'returned':
      bg = 'bg-[#F5F5F7] dark:bg-[#292D2A]';
      border = 'border-black/[0.06] dark:border-white/[0.08]';
      text = 'text-[#6E6E73] dark:text-[#A6AAA6]';
      dot = 'bg-[#86868B] dark:bg-[#7A7F7A]';
      label = 'Returned / Resolved';
      break;

    case 'rejected':
    case 'cancelled':
      bg = 'bg-[#FDF0F0] dark:bg-[#2E1818]';
      border = 'border-[#F8D4D4] dark:border-[#572727]';
      text = 'text-[#8A2626] dark:text-[#F87171]';
      dot = 'bg-[#B53B3B] dark:bg-[#EF4444]';
      label = status === 'rejected' ? 'Claim Declined' : 'Cancelled';
      break;
  }

  const paddingClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${bg} ${border} ${text} ${paddingClass} transition-colors tracking-tight`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {isPulsing && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dot} opacity-60`} />
        )}
        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dot}`} />
      </span>
      <span>{label}</span>
    </span>
  );
};
