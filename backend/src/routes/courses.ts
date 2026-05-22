import express from 'express';
import { query } from '../db';
import { requireAuth, AuthRequest } from '../auth';

const router = express.Router();

// Get personalized courses
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  try {
    const userResult = await query('SELECT interests, goals FROM users WHERE id = $1', [userId]);
    const user = userResult.rows[0];

    // Simple weighted scoring logic in SQL (Postgres specific array intersection logic)
    // If user has interests matching course tags, prioritize them
    let dbQuery = 'SELECT id, title, description, estimated_price, platform, difficulty, tags FROM courses ORDER BY created_at DESC';
    let params: any[] = [];

    if (user && (user.interests?.length || user.goals?.length)) {
      // Create a combined array of interests and goals
      const userTags = [...(user.interests || []), ...(user.goals || [])];

      // Select courses and calculate a simple match score
      dbQuery = `
        SELECT
          id, title, description, estimated_price, platform, difficulty, tags,
          (
            SELECT count(*)
            FROM unnest(tags) AS t
            WHERE t = ANY($1)
          ) as match_score
        FROM courses
        ORDER BY match_score DESC, created_at DESC
      `;
      params = [userTags];
    }

    const coursesResult = await query(dbQuery, params);
    res.json(coursesResult.rows);

  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Get detailed course info (only unhide referral code if unlocked)
router.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const courseId = req.params.id;

  try {
    const courseResult = await query('SELECT * FROM courses WHERE id = $1', [courseId]);
    if (courseResult.rows.length === 0) return res.status(404).json({ error: 'Course not found' });
    const course = courseResult.rows[0];

    // Check unlock status
    const unlockResult = await query('SELECT * FROM course_unlocks WHERE user_id = $1 AND course_id = $2', [userId, courseId]);
    const isUnlocked = unlockResult.rows.length > 0;

    if (!isUnlocked) {
      course.referral_code = null;
      course.course_url = 'Hidden until unlocked';
    }

    res.json({ ...course, isUnlocked });

  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
