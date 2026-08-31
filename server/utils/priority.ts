import { ComplaintPriority, IComplaint } from '../types.js';

/**
 * Calculates priority score and rating dynamically based on the project requirements:
 * score = (upvotes * 2) + daysSinceCreated
 * 
 * Score Table:
 * < 5      : Low
 * 5 – 15   : Medium
 * 16 – 30  : High
 * > 30     : Critical
 */
export function calculatePriority(complaint: Partial<IComplaint>): {
  priority: ComplaintPriority;
  score: number;
} {
  const upvotes = complaint.upvotes || 0;
  
  // Calculate days since the complaint was filed
  const createdDate = complaint.createdAt ? new Date(complaint.createdAt) : new Date();
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - createdDate.getTime());
  const daysSinceCreated = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Compute total priority score
  const score = (upvotes * 2) + daysSinceCreated;

  let priority: ComplaintPriority = 'Low';
  if (score > 30) {
    priority = 'Critical';
  } else if (score >= 16) {
    priority = 'High';
  } else if (score >= 5) {
    priority = 'Medium';
  } else {
    priority = 'Low';
  }

  return { priority, score };
}

/**
 * Attaches the dynamic priority and score properties to a complaint object.
 */
export function enrichComplaintWithPriority<T extends Partial<IComplaint>>(complaint: T): T & {
  priority: ComplaintPriority;
  priorityScore: number;
} {
  const { priority, score } = calculatePriority(complaint);
  return {
    ...complaint,
    priority,
    priorityScore: score,
  };
}
