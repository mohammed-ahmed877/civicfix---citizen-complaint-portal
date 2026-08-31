import { Request, Response } from 'express';
import { Parser } from 'json2csv';
import { dbStore } from '../utils/db.js';
import { enrichComplaintWithPriority } from '../utils/priority.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { IComplaint } from '../types.js';

/**
 * POST /api/complaints
 * Citizen reports a new civic complaint
 */
export async function createComplaint(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { title, category, description, area } = req.body;

    if (!title || !category || !description || !area) {
      res.status(400).json({
        success: false,
        message: 'All fields (title, category, description, area) are required.',
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'You must be logged in to report a complaint.',
      });
      return;
    }

    // Save complaint with initial Pending status and createdBy user
    const newComplaint = await dbStore.createComplaint({
      title,
      description,
      category,
      area,
      createdBy: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    });

    const enriched = enrichComplaintWithPriority(newComplaint);

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: enriched,
    });
  } catch (error: any) {
    console.error('Error creating complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Something went wrong while submitting complaint. Please try again.',
    });
  }
}

/**
 * GET /api/complaints
 * Public feed of complaints with search and filter capabilities
 */
export async function getComplaints(req: Request, res: Response): Promise<void> {
  try {
    const { search, category, status, area, priority } = req.query;

    let complaints = await dbStore.getAllComplaints();

    // Attach dynamic priority score
    let enrichedComplaints = complaints.map((c) => enrichComplaintWithPriority(c));

    // Filter by search keyword (in title, description, or area)
    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      enrichedComplaints = enrichedComplaints.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q)
      );
    }

    // Filter by Category
    if (category && typeof category === 'string' && category !== 'All') {
      enrichedComplaints = enrichedComplaints.filter(
        (c) => c.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Filter by Status
    if (status && typeof status === 'string' && status !== 'All') {
      enrichedComplaints = enrichedComplaints.filter(
        (c) => c.status.toLowerCase() === status.toLowerCase()
      );
    }

    // Filter by Area
    if (area && typeof area === 'string' && area.trim() !== '') {
      const a = area.toLowerCase().trim();
      enrichedComplaints = enrichedComplaints.filter((c) =>
        c.area.toLowerCase().includes(a)
      );
    }

    // Filter by Priority
    if (priority && typeof priority === 'string' && priority !== 'All') {
      enrichedComplaints = enrichedComplaints.filter(
        (c) => c.priority?.toLowerCase() === priority.toLowerCase()
      );
    }

    res.status(200).json({
      success: true,
      count: enrichedComplaints.length,
      complaints: enrichedComplaints,
    });
  } catch (error: any) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again.',
    });
  }
}

/**
 * GET /api/complaints/mine
 * Fetch complaints logged by the currently logged-in citizen
 */
export async function getMyComplaints(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const myComplaints = await dbStore.getComplaintsByUserId(req.user._id);
    const enriched = myComplaints.map((c) => enrichComplaintWithPriority(c));

    res.status(200).json({
      success: true,
      count: enriched.length,
      complaints: enriched,
    });
  } catch (error: any) {
    console.error('Error fetching my complaints:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve your complaints. Please try again.',
    });
  }
}

/**
 * GET /api/complaints/similar
 * Duplicate detection endpoint checking similar active complaints in category and area
 */
export async function checkSimilarComplaints(req: Request, res: Response): Promise<void> {
  try {
    const { category, area } = req.query;
    if (!category || !area) {
      res.status(200).json({ success: true, similar: [] });
      return;
    }

    const matches = await dbStore.findSimilarComplaints(
      category as string,
      area as string
    );

    const enriched = matches.map((c) => enrichComplaintWithPriority(c));

    res.status(200).json({
      success: true,
      count: enriched.length,
      similar: enriched,
    });
  } catch (error: any) {
    console.error('Duplicate detection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check duplicate complaints.',
    });
  }
}

/**
 * GET /api/complaints/:id
 * Retrieve a single complaint by ID
 */
export async function getComplaintById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const complaint = await dbStore.getComplaintById(id);

    if (!complaint) {
      res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
      return;
    }

    const enriched = enrichComplaintWithPriority(complaint);

    res.status(200).json({
      success: true,
      complaint: enriched,
    });
  } catch (error: any) {
    console.error('Error fetching complaint by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch complaint details.',
    });
  }
}

/**
 * PATCH /api/complaints/:id/upvote
 * Upvote/remove upvote for a complaint
 */
export async function upvoteComplaint(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Please log in to upvote complaints.',
      });
      return;
    }

    const result = await dbStore.toggleUpvote(id, req.user._id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
      return;
    }

    const enriched = enrichComplaintWithPriority(result.complaint);

    res.status(200).json({
      success: true,
      message: result.hasUpvoted ? 'Complaint upvoted!' : 'Upvote removed.',
      hasUpvoted: result.hasUpvoted,
      complaint: enriched,
    });
  } catch (error: any) {
    console.error('Error upvoting complaint:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process upvote.',
    });
  }
}

/**
 * PATCH /api/complaints/:id/status
 * Officers can update complaint status and add officer remarks
 */
export async function updateComplaintStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status, officerRemark } = req.body;

    const validStatuses = ['Pending', 'In Progress', 'Resolved'];
    if (status && !validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Status must be Pending, In Progress, or Resolved.',
      });
      return;
    }

    const updates: Partial<IComplaint> = {};
    if (status) {
      updates.status = status;
      // If resolving complaint, set feedbackPending to true if feedback not given yet
      if (status === 'Resolved') {
        const current = await dbStore.getComplaintById(id);
        if (current && !current.feedbackGiven) {
          updates.feedbackPending = true;
        }
      }
    }

    if (officerRemark !== undefined) {
      updates.officerRemark = officerRemark.trim();
    }

    const updated = await dbStore.updateComplaint(id, updates);
    if (!updated) {
      res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
      return;
    }

    const enriched = enrichComplaintWithPriority(updated);

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint: enriched,
    });
  } catch (error: any) {
    console.error('Error updating status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update complaint status.',
    });
  }
}

/**
 * PATCH /api/complaints/:id/feedback
 * Citizen submits feedback on resolved complaint
 */
export async function submitFeedback(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { feedbackRating, feedbackComment } = req.body;

    if (!feedbackRating || feedbackRating < 1 || feedbackRating > 5) {
      res.status(400).json({
        success: false,
        message: 'Please provide a valid rating between 1 and 5.',
      });
      return;
    }

    const complaint = await dbStore.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
      return;
    }

    // Verify current user is the author
    const authorId = typeof complaint.createdBy === 'string' ? complaint.createdBy : complaint.createdBy?._id;
    if (authorId !== req.user?._id) {
      res.status(403).json({
        success: false,
        message: 'You can only submit feedback for your own complaints.',
      });
      return;
    }

    const updated = await dbStore.updateComplaint(id, {
      feedbackRating: Number(feedbackRating),
      feedbackComment: (feedbackComment || '').trim(),
      feedbackGiven: true,
      feedbackPending: false,
    });

    const enriched = enrichComplaintWithPriority(updated!);

    res.status(200).json({
      success: true,
      message: 'Thank you for your feedback!',
      complaint: enriched,
    });
  } catch (error: any) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback. Please try again.',
    });
  }
}

/**
 * GET /api/complaints/export
 * Downloads complaints as a CSV file using json2csv
 */
export async function exportComplaintsCSV(req: Request, res: Response): Promise<void> {
  try {
    const complaints = await dbStore.getAllComplaints();
    const enriched = complaints.map((c) => enrichComplaintWithPriority(c));

    // Columns: ID, Title, Category, Area, Status, Priority, Upvotes, Filed By, Filed On, Last Updated, Officer Remark
    const fields = [
      { label: 'ID', value: '_id' },
      { label: 'Title', value: 'title' },
      { label: 'Category', value: 'category' },
      { label: 'Area', value: 'area' },
      { label: 'Status', value: 'status' },
      { label: 'Priority', value: 'priority' },
      { label: 'Upvotes', value: 'upvotes' },
      {
        label: 'Filed By',
        value: (row: any) =>
          typeof row.createdBy === 'string'
            ? row.createdBy
            : `${row.createdBy?.name || 'Citizen'} (${row.createdBy?.email || 'N/A'})`,
      },
      {
        label: 'Filed On',
        value: (row: any) =>
          new Date(row.createdAt).toLocaleDateString() + ' ' + new Date(row.createdAt).toLocaleTimeString(),
      },
      {
        label: 'Last Updated',
        value: (row: any) =>
          new Date(row.updatedAt).toLocaleDateString() + ' ' + new Date(row.updatedAt).toLocaleTimeString(),
      },
      { label: 'Officer Remark', value: (row: any) => row.officerRemark || 'None' },
      { label: 'Citizen Rating', value: (row: any) => row.feedbackRating ? `${row.feedbackRating}/5` : 'N/A' },
      { label: 'Citizen Feedback', value: (row: any) => row.feedbackComment || 'N/A' },
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(enriched);

    res.header('Content-Type', 'text/csv');
    res.attachment(`civicfix_complaints_${new Date().toISOString().slice(0, 10)}.csv`);
    res.status(200).send(csv);
  } catch (error: any) {
    console.error('CSV export error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate CSV export.',
    });
  }
}

/**
 * GET /api/complaints/stats/summary
 * Overview metrics for dashboards and AI summary
 */
export async function getStatsSummary(req: Request, res: Response): Promise<void> {
  try {
    const complaints = await dbStore.getAllComplaints();
    const enriched = complaints.map((c) => enrichComplaintWithPriority(c));

    const total = enriched.length;
    const pending = enriched.filter((c) => c.status === 'Pending').length;
    const inProgress = enriched.filter((c) => c.status === 'In Progress').length;
    const resolved = enriched.filter((c) => c.status === 'Resolved').length;
    const critical = enriched.filter((c) => c.priority === 'Critical').length;

    // Feedback rating calculation
    const ratedComplaints = enriched.filter((c) => c.feedbackRating && c.feedbackRating > 0);
    const avgRating = ratedComplaints.length
      ? Number((ratedComplaints.reduce((acc, c) => acc + (c.feedbackRating || 0), 0) / ratedComplaints.length).toFixed(1))
      : 0;

    // Top Category
    const catCounts: Record<string, number> = {};
    enriched.forEach((c) => {
      catCounts[c.category] = (catCounts[c.category] || 0) + 1;
    });
    const topCategory = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Road';

    // Top Area
    const areaCounts: Record<string, number> = {};
    enriched.forEach((c) => {
      areaCounts[c.area] = (areaCounts[c.area] || 0) + 1;
    });
    const topArea = Object.entries(areaCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Downtown';

    // New complaints in last 7 days
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const newComplaints = enriched.filter((c) => new Date(c.createdAt).getTime() >= sevenDaysAgo).length;

    res.status(200).json({
      success: true,
      stats: {
        total,
        pending,
        inProgress,
        resolved,
        critical,
        newComplaints,
        topCategory,
        topArea,
        avgRating,
        totalFeedbackCount: ratedComplaints.length,
      },
    });
  } catch (error: any) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate stats.',
    });
  }
}
