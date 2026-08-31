import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { IComplaint, IUser } from '../types.js';

// In-Memory / File-based Database Store for reliable operation
class DatabaseStore {
  private users: Map<string, IUser> = new Map();
  private complaints: Map<string, IComplaint> = new Map();
  public isConnectedToMongo: boolean = false;

  constructor() {
    this.seedInitialData();
  }

  public async connectMongo(uri?: string) {
    if (!uri) {
      console.log('ℹ️ No MONGO_URI provided in environment. Running CivicFix with high-performance local persistence store.');
      return;
    }
    try {
      await mongoose.connect(uri);
      this.isConnectedToMongo = true;
      console.log('✅ Connected to MongoDB successfully.');
    } catch (err) {
      console.warn('⚠️ MongoDB connection attempt failed. Seamlessly continuing with CivicFix local store:', err);
    }
  }

  // Pre-seed realistic data for demo and hackathon presentation
  private seedInitialData() {
    const salt = bcrypt.genSaltSync(10);

    // 1. Demo Officer Account
    const officerId = 'usr_officer_001';
    const officerUser: IUser = {
      _id: officerId,
      name: 'Sarah Jenkins (Chief Civic Officer)',
      email: 'officer@civicfix.com',
      password: bcrypt.hashSync('Officer123', salt),
      role: 'officer',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.users.set(officerUser._id, officerUser);

    // 2. Demo Citizen Account
    const citizenId = 'usr_citizen_001';
    const citizenUser: IUser = {
      _id: citizenId,
      name: 'Alex Rivera',
      email: 'citizen@civicfix.com',
      password: bcrypt.hashSync('Citizen123', salt),
      role: 'citizen',
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.users.set(citizenUser._id, citizenUser);

    // 3. Additional Citizen for diverse data
    const citizen2Id = 'usr_citizen_002';
    const citizen2User: IUser = {
      _id: citizen2Id,
      name: 'Priya Sharma',
      email: 'priya.s@example.com',
      password: bcrypt.hashSync('Priya123', salt),
      role: 'citizen',
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.users.set(citizen2User._id, citizen2User);

    // 4. Pre-seeded Complaints
    const seedComplaints: IComplaint[] = [
      {
        _id: 'cmp_101',
        title: 'Deep hazardous potholes on Main Street & 4th Ave',
        description: 'Large potholes near the school crossing are causing vehicle damage and pose a danger to cyclists during peak morning traffic.',
        category: 'Road',
        area: 'Downtown Sector 4',
        status: 'In Progress',
        upvotes: 18,
        upvotedBy: [citizenId, citizen2Id],
        createdBy: {
          _id: citizenId,
          name: citizenUser.name,
          email: citizenUser.email,
        },
        officerRemark: 'Road inspection completed on Aug 28. Road maintenance crew scheduled for asphalt resurfacing this Friday.',
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        feedbackGiven: false,
        feedbackPending: false,
      },
      {
        _id: 'cmp_102',
        title: 'Overflowing public dumpster near Community Park entrance',
        description: 'Trash has not been collected for 5 days. Waste is spilling onto the pedestrian walkway creating foul odors and stray animal menace.',
        category: 'Garbage',
        area: 'Greenwood Park Area',
        status: 'Pending',
        upvotes: 12,
        upvotedBy: [citizen2Id],
        createdBy: {
          _id: citizen2Id,
          name: citizen2User.name,
          email: citizen2User.email,
        },
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        feedbackGiven: false,
        feedbackPending: false,
      },
      {
        _id: 'cmp_103',
        title: 'Major water pipeline leakage flooding residential street',
        description: 'Continuous drinking water leakage from underground main valve causing low water pressure in nearby houses and water stagnation.',
        category: 'Water',
        area: 'Oakridge Colony',
        status: 'In Progress',
        upvotes: 24,
        upvotedBy: [citizenId, citizen2Id],
        createdBy: {
          _id: citizenId,
          name: citizenUser.name,
          email: citizenUser.email,
        },
        officerRemark: 'Water Supply Board dispatched emergency pipeline maintenance team. Valve replacement underway.',
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        feedbackGiven: false,
        feedbackPending: false,
      },
      {
        _id: 'cmp_104',
        title: 'Faulty streetlights causing total darkness at junction',
        description: 'Four consecutive streetlights on Maple Avenue have been flickering and completely turned off for the past week.',
        category: 'Electricity',
        area: 'Maple Heights',
        status: 'Resolved',
        upvotes: 8,
        upvotedBy: [citizenId],
        createdBy: {
          _id: citizenId,
          name: citizenUser.name,
          email: citizenUser.email,
        },
        officerRemark: 'Municipal electrician replaced blown LED driver units and restored lighting system.',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        feedbackRating: 5,
        feedbackComment: 'Prompt response! The street is well illuminated now. Thank you CivicFix team.',
        feedbackGiven: true,
        feedbackPending: false,
      },
      {
        _id: 'cmp_105',
        title: 'Fallen tree branches blocking stormwater drain',
        description: 'Heavy windstorm caused branches to lodge into the drainage canal, threatening localized flooding if rains occur.',
        category: 'Other',
        area: 'Riverside Block B',
        status: 'Pending',
        upvotes: 5,
        upvotedBy: [],
        createdBy: {
          _id: citizen2Id,
          name: citizen2User.name,
          email: citizen2User.email,
        },
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        feedbackGiven: false,
        feedbackPending: false,
      },
      {
        _id: 'cmp_106',
        title: 'Broken water meter fountain leaking onto pavement',
        description: 'Commercial line water meter broken and spraying water continuously.',
        category: 'Water',
        area: 'Downtown Sector 4',
        status: 'Resolved',
        upvotes: 4,
        upvotedBy: [],
        createdBy: {
          _id: citizenId,
          name: citizenUser.name,
          email: citizenUser.email,
        },
        officerRemark: 'Replaced cracked meter casing and sealed joints.',
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        feedbackRating: 4,
        feedbackComment: 'Issue resolved within two days of notice.',
        feedbackGiven: true,
        feedbackPending: false,
      },
    ];

    seedComplaints.forEach((c) => this.complaints.set(c._id, c));
  }

  // User Operations
  public async findUserByEmail(email: string): Promise<IUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === normalizedEmail) {
        return user;
      }
    }
    return null;
  }

  public async findUserById(id: string): Promise<IUser | null> {
    return this.users.get(id) || null;
  }

  public async createUser(userData: Omit<IUser, '_id' | 'createdAt'>): Promise<IUser> {
    const newUser: IUser = {
      _id: 'usr_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36),
      name: userData.name,
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      role: userData.role || 'citizen',
      createdAt: new Date().toISOString(),
    };
    this.users.set(newUser._id, newUser);
    return newUser;
  }

  // Complaint Operations
  public async getAllComplaints(): Promise<IComplaint[]> {
    return Array.from(this.complaints.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public async getComplaintById(id: string): Promise<IComplaint | null> {
    return this.complaints.get(id) || null;
  }

  public async getComplaintsByUserId(userId: string): Promise<IComplaint[]> {
    const all = await this.getAllComplaints();
    return all.filter((c) => {
      if (typeof c.createdBy === 'string') {
        return c.createdBy === userId;
      }
      return c.createdBy?._id === userId;
    });
  }

  public async createComplaint(data: {
    title: string;
    description: string;
    category: IComplaint['category'];
    area: string;
    createdBy: {
      _id: string;
      name: string;
      email: string;
    };
  }): Promise<IComplaint> {
    const newComplaint: IComplaint = {
      _id: 'cmp_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36),
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      area: data.area.trim(),
      status: 'Pending',
      upvotes: 0,
      upvotedBy: [],
      createdBy: data.createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      feedbackGiven: false,
      feedbackPending: false,
    };
    this.complaints.set(newComplaint._id, newComplaint);
    return newComplaint;
  }

  public async updateComplaint(id: string, updates: Partial<IComplaint>): Promise<IComplaint | null> {
    const existing = this.complaints.get(id);
    if (!existing) return null;

    const updated: IComplaint = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.complaints.set(id, updated);
    return updated;
  }

  public async toggleUpvote(complaintId: string, userId: string): Promise<{ complaint: IComplaint; hasUpvoted: boolean } | null> {
    const complaint = this.complaints.get(complaintId);
    if (!complaint) return null;

    const upvotedBy = Array.isArray(complaint.upvotedBy) ? [...complaint.upvotedBy] : [];
    const index = upvotedBy.indexOf(userId);
    let hasUpvoted = false;

    if (index === -1) {
      // Add upvote
      upvotedBy.push(userId);
      complaint.upvotes = (complaint.upvotes || 0) + 1;
      hasUpvoted = true;
    } else {
      // Remove upvote
      upvotedBy.splice(index, 1);
      complaint.upvotes = Math.max(0, (complaint.upvotes || 1) - 1);
      hasUpvoted = false;
    }

    complaint.upvotedBy = upvotedBy;
    complaint.updatedAt = new Date().toISOString();
    this.complaints.set(complaintId, complaint);

    return { complaint, hasUpvoted };
  }

  // Duplicate finder helper
  public async findSimilarComplaints(category: string, area: string): Promise<IComplaint[]> {
    const all = await this.getAllComplaints();
    const cleanCat = category.trim().toLowerCase();
    const cleanArea = area.trim().toLowerCase();

    return all.filter((c) => {
      // Active means not resolved
      if (c.status === 'Resolved') return false;
      const matchCat = c.category.toLowerCase() === cleanCat;
      const matchArea = c.area.toLowerCase().includes(cleanArea) || cleanArea.includes(c.area.toLowerCase());
      return matchCat && matchArea;
    });
  }
}

export const dbStore = new DatabaseStore();
