// Server-side type definitions for CivicFix

export type UserRole = 'citizen' | 'officer';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string; // bcrypt hashed
  role: UserRole;
  createdAt: string;
}

export type ComplaintCategory = 'Road' | 'Garbage' | 'Water' | 'Electricity' | 'Other';
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';
export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface IComplaint {
  _id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  area: string;
  status: ComplaintStatus;
  upvotes: number;
  upvotedBy: string[]; // List of user IDs who upvoted
  createdBy: {
    _id: string;
    name: string;
    email: string;
  } | string;
  officerRemark?: string;
  createdAt: string;
  updatedAt: string;
  feedbackRating?: number; // 1 to 5
  feedbackComment?: string;
  feedbackGiven: boolean;
  feedbackPending: boolean;
  // Computed dynamically:
  priority?: ComplaintPriority;
  priorityScore?: number;
}
