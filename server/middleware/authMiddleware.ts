import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { dbStore } from '../utils/db.js';
import { IUser } from '../types.js';

// Extend Express Request interface to hold authenticated user object
export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

const JWT_SECRET = process.env.JWT_SECRET || 'civicfix_secret_jwt_key_2026';

/**
 * Beginner-friendly authMiddleware:
 * 1. Checks if an Authorization header (Bearer <token>) is present.
 * 2. Decodes and verifies the JWT token.
 * 3. Finds the corresponding user from the database.
 * 4. Attaches req.user so downstream routes can access user details.
 */
export async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || (req.headers['x-auth-token'] as string);

    if (!authHeader) {
      res.status(401).json({
        success: false,
        message: 'Authorization denied. No token provided.',
      });
      return;
    }

    // Extract token string
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : authHeader.trim();

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Invalid authorization token format.',
      });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string; email: string };
    
    // Fetch user from DB
    const user = await dbStore.findUserById(decoded.id);
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
      return;
    }

    req.user = user;
    next();
  } catch (error: any) {
    console.error('JWT Verification Error:', error.message);
    res.status(401).json({
      success: false,
      message: 'Token is invalid or has expired. Please log in again.',
    });
  }
}

/**
 * officerMiddleware:
 * Enforces role-based access control.
 * Ensures the logged-in user has the 'officer' role.
 */
export async function officerMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required before accessing officer portal.',
    });
    return;
  }

  if (req.user.role !== 'officer') {
    res.status(403).json({
      success: false,
      message: 'Access forbidden. Only municipal officers can access this resource.',
    });
    return;
  }

  next();
}
