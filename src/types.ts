// Frontend TypeScript type definitions for CivicFix

export type UserRole = 'citizen' | 'officer';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export type ComplaintCategory = 'Road' | 'Garbage' | 'Water' | 'Electricity' | 'Other';
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';
export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  area: string;
  status: ComplaintStatus;
  upvotes: number;
  upvotedBy?: string[];
  createdBy: {
    _id: string;
    name: string;
    email: string;
  } | string;
  officerRemark?: string;
  createdAt: string;
  updatedAt: string;
  feedbackRating?: number;
  feedbackComment?: string;
  feedbackGiven: boolean;
  feedbackPending: boolean;
  priority: ComplaintPriority;
  priorityScore: number;
}

export interface SummaryStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  critical: number;
  newComplaints: number;
  topCategory: string;
  topArea: string;
  avgRating: number;
  totalFeedbackCount: number;
}
