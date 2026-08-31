import React from 'react';
import { ComplaintStatus } from '../types';
import { Clock, Loader2, CheckCircle2 } from 'lucide-react';

interface StatusBadgeProps {
  status: ComplaintStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  let style = 'bg-yellow-100 text-yellow-700 border-yellow-200';
  let icon = <Clock className="w-3 h-3 mr-1 text-yellow-600" />;

  if (status === 'In Progress') {
    style = 'bg-blue-100 text-blue-700 border-blue-200';
    icon = <Loader2 className="w-3 h-3 mr-1 text-blue-600 animate-spin" />;
  } else if (status === 'Resolved') {
    style = 'bg-green-100 text-green-700 border-green-200';
    icon = <CheckCircle2 className="w-3 h-3 mr-1 text-green-600" />;
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 font-bold',
    md: 'text-xs px-3 py-1 font-black',
    lg: 'text-sm px-4 py-1.5 font-black',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border uppercase tracking-widest ${style} ${sizeClasses}`}
    >
      {showIcon && icon}
      <span>{status}</span>
    </span>
  );
};

