import express from 'express';
import { query } from '../db';
import { requireAuth, AuthRequest } from '../auth';

const router = express.Router();

// Get active engagement tasks
router.get('/tasks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const tasks = await query('SELECT * FROM tasks ORDER BY created_at DESC LIMIT 5');
    res.json(tasks.rows);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Submit a task validation challenge (e.g. puzzle answer or impact proof)
router.post('/validate-task', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { taskId, answer, proofUrl } = req.body;

  try {
    // Basic mock validation: assume all answers are correct for demo purposes
    // Real implementation would cross-check puzzle answers or queue impact proofs for admin review
    const taskResult = await query('SELECT * FROM tasks WHERE id = $1', [taskId]);
    if (taskResult.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    const task = taskResult.rows[0];

    // Award XP
    await query('UPDATE users SET xp = xp + $1 WHERE id = $2', [task.xp_reward, userId]);

    // Record submission
    await query('INSERT INTO task_submissions (user_id, task_id, submission_url, status) VALUES ($1, $2, $3, $4)', [userId, taskId, proofUrl, 'APPROVED']);

    res.json({ message: 'Task validated successfully', xp_awarded: task.xp_reward });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Unlock a specific course after meeting XP/Level requirements or doing a task
router.post('/:courseId', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { courseId } = req.params;

  try {
    // In a real system, you might require user to spend XP or complete a specific challenge right now
    // For MVP, we simply log the unlock
    await query('INSERT INTO course_unlocks (user_id, course_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, courseId]);

    // Fetch the now-unlocked referral info
    const courseResult = await query('SELECT course_url, referral_code FROM courses WHERE id = $1', [courseId]);

    res.json({
      message: "You've unlocked this curated learning opportunity through engagement.",
      course: courseResult.rows[0]
    });

  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
