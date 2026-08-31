import mongoose, { Document, Schema } from 'mongoose';
import { ComplaintCategory, ComplaintStatus } from '../types.js';

export interface IComplaintDocument extends Document {
  title: string;
  description: string;
  category: ComplaintCategory;
  area: string;
  status: ComplaintStatus;
  upvotes: number;
  upvotedBy: mongoose.Types.ObjectId[];
  createdBy: mongoose.Types.ObjectId | { _id: string; name: string; email: string };
  officerRemark?: string;
  feedbackRating?: number;
  feedbackComment?: string;
  feedbackGiven: boolean;
  feedbackPending: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaintDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Road', 'Garbage', 'Water', 'Electricity', 'Other'],
    },
    area: {
      type: String,
      required: [true, 'Area / Locality is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending',
    },
    upvotes: {
      type: Number,
      default: 0,
    },
    upvotedBy: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    officerRemark: {
      type: String,
      default: '',
    },
    feedbackRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    feedbackComment: {
      type: String,
      default: '',
    },
    feedbackGiven: {
      type: Boolean,
      default: false,
    },
    feedbackPending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const ComplaintModel =
  mongoose.models.Complaint ||
  mongoose.model<IComplaintDocument>('Complaint', ComplaintSchema);
export default ComplaintModel;
