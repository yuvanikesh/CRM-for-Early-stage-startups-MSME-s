import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin (requires service account credentials in environment)
// Default initialization expects GOOGLE_APPLICATION_CREDENTIALS env var
try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault()
  });
} catch (error: any) {
  // If no credentials found, app will still run but verification will fail later
  console.warn('Firebase Admin init warning:', error.message);
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role?: string;
  };
}

export const generateToken = (userId: string, role: string = 'USER') => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET || 'fallback-secret', {
    expiresIn: '7d',
  });
};

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as { id: string; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

export const verifyFirebaseToken = async (idToken: string) => {
  if (!idToken) throw new Error('No token provided');
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };
  } catch (error) {
    throw new Error('Firebase token verification failed');
  }
};
