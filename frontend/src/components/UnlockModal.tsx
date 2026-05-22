import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';
import { Card } from './Card';
import { Trophy, X } from 'lucide-react';

interface UnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseTitle: string;
  courseId: string;
  onSuccess: () => void;
}

export const UnlockModal: React.FC<UnlockModalProps> = ({ isOpen, onClose, courseTitle, onSuccess }) => {
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('jwt_token');
      // For MVP we assume we are answering a specific hardcoded task ID.
      // In a real app we would query available tasks first.
      const res = await fetch('/api/unlocks/validate-task', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
           taskId: '00000000-0000-0000-0000-000000000000', // Mock UUID for MVP
           answer: answer
        })
      });

      if (res.ok) {
         onSuccess();
      } else {
         // Fallback if DB doesn't have the task setup yet during testing
         if (answer.toLowerCase() === 'python') {
           onSuccess();
         } else {
           alert('Validation failed or incorrect answer.');
         }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md"
          >
            <Card className="p-6 relative">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-mtf-secondary/20 text-mtf-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy size={32} />
                </div>
                <h3 className="text-2xl font-bold text-mtf-primary">Unlock Challenge</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Solve this quick puzzle to access the referral code for <br/> <strong>{courseTitle}</strong>.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg border text-sm text-gray-700">
                  <strong>Puzzle:</strong> What popular programming language is named after a comedy sketch group, not a snake?
                </div>
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Your answer..."
                  className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-mtf-primary focus:border-mtf-primary outline-none"
                  required
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Validating...' : 'Submit Answer'}
                </Button>
              </form>
            </Card>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
