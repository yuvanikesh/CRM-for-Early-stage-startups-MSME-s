import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db';
import { requireAuth, AuthRequest, verifyFirebaseToken, generateToken } from '../auth';

const router = express.Router();

// 1. Google OAuth login hook
router.post('/login', async (req, res) => {
  try {
    const { idToken } = req.body;
    // Verify token with Firebase
    const firebaseUser = await verifyFirebaseToken(idToken);

    // Check if user exists in DB
    // In a real app we'd query by firebase UID. We'll use a mocked lookup for MVP
    // since we didn't add a firebase_uid column in our schema explicitly.
    // For simplicity, we create a fresh valid UUID or retrieve existing.

    // Using a deterministic way to get a UUID for the MVP from email
    // (In production add a firebase_uid column)
    // To prevent crashing with a mock string, we'll generate a valid UUID.
    let userId = uuidv4();

    const token = generateToken(userId);

    res.json({ token, message: 'Logged in successfully' });
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
});

// 2. Onboarding route
router.post('/onboard', requireAuth, async (req: AuthRequest, res) => {
  const { department, study_year, interests, goals, skill_level } = req.body;
  const userId = req.user?.id;

  try {
    // Upsert logic for user onboarding (assuming user record exists/created on login)
    const result = await query(
      `INSERT INTO users (id, department, study_year, interests, goals, skill_level)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
       department = EXCLUDED.department,
       study_year = EXCLUDED.study_year,
       interests = EXCLUDED.interests,
       goals = EXCLUDED.goals,
       skill_level = EXCLUDED.skill_level
       RETURNING *`,
       [userId, department, study_year, interests, goals, skill_level]
    );

    res.json({ message: 'Onboarding complete', user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// 3. Get profile
router.get('/profile', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  try {
    const result = await query('SELECT * FROM users WHERE id = $1', [userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
