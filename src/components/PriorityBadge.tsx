import React from 'react';
import { ComplaintPriority } from '../types';
import { AlertCircle, AlertTriangle, ShieldAlert, ArrowDown } from 'lucide-react';

interface PriorityBadgeProps {
  priority: ComplaintPriority;
  score?: number;
  size?: 'sm' | 'md';
  showScore?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  score,
  size = 'md',
  showScore = false,
}) => {
  let style = 'bg-slate-100 text-slate-600 border-slate-200';
  let icon = <ArrowDown className="w-3 h-3 mr-1 text-slate-500" />;

  if (priority === 'Medium') {
    style = 'bg-amber-100 text-amber-700 border-amber-200';
    icon = <AlertTriangle className="w-3 h-3 mr-1 text-amber-600" />;
  } else if (priority === 'High') {
    style = 'bg-orange-100 text-orange-700 border-orange-200';
    icon = <AlertCircle className="w-3 h-3 mr-1 text-orange-600" />;
  } else if (priority === 'Critical') {
    style = 'bg-red-100 text-red-700 border-red-200';
    icon = <ShieldAlert className="w-3 h-3 mr-1 text-red-600" />;
  }

  const sizeClasses = size === 'sm' ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center rounded uppercase tracking-wider font-black border ${style} ${sizeClasses}`}
      title={score !== undefined ? `Calculated Priority Score: ${score}` : undefined}
    >
      {icon}
      <span>{priority} Priority</span>
      {showScore && score !== undefined && (
        <span className="ml-1 opacity-80 font-mono text-[9px]">({score})</span>
      )}
    </span>
  );
};

