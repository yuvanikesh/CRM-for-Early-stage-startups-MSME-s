"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    department: '',
    study_year: '',
    interests: [] as string[],
    goals: [] as string[],
    skill_level: ''
  });

  const updateProfile = (key: string, value: string | string[]) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  const toggleArray = (key: 'interests' | 'goals', value: string) => {
    setProfile(prev => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter(i => i !== value)
        : [...prev[key], value]
    }));
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('jwt_token') || 'mock-token';
      const res = await fetch('/api/users/onboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profile)
      });

      if (res.ok) {
        router.push('/dashboard');
      } else {
        alert('Failed to save profile. Proceeding to dashboard anyway for MVP.');
        router.push('/dashboard');
      }
    } catch (err) {
      console.error(err);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mtf-light flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl p-8 md:p-12 glass">
        <div className="mb-8 flex justify-between items-center border-b pb-4">
          <h2 className="text-2xl font-bold text-mtf-primary">Personalize Your Journey</h2>
          <span className="text-sm font-medium text-gray-500">Step {step} of 4</span>
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">What is your academic focus?</h3>
              <div className="grid grid-cols-2 gap-4">
                {['MBA', 'BBA', 'BCom', 'CSE', 'AIML', 'ECE', 'Degree', 'Other'].map(dept => (
                  <Button
                    key={dept}
                    variant={profile.department === dept ? 'primary' : 'outline'}
                    onClick={() => updateProfile('department', dept)}
                  >
                    {dept}
                  </Button>
                ))}
              </div>
              <div className="pt-6">
                <h3 className="text-xl font-semibold mb-4">Current Year</h3>
                <div className="flex gap-4">
                  {['1st', '2nd', '3rd', '4th'].map(year => (
                    <Button
                      key={year}
                      variant={profile.study_year === year ? 'primary' : 'outline'}
                      onClick={() => updateProfile('study_year', year)}
                      className="flex-1"
                    >
                      {year}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">What are your learning interests?</h3>
              <p className="text-gray-500 text-sm">Select multiple</p>
              <div className="flex flex-wrap gap-3">
                {['AI', 'Programming', 'Finance', 'Trading', 'Entrepreneurship', 'Startup', 'Marketing', 'Productivity', 'Career Growth', 'Data Science'].map(interest => (
                  <button
                    key={interest}
                    onClick={() => toggleArray('interests', interest)}
                    className={`px-4 py-2 rounded-full border transition-all ${
                      profile.interests.includes(interest)
                        ? 'bg-mtf-accent text-white border-mtf-accent'
                        : 'border-gray-300 hover:border-mtf-primary text-gray-700'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">What are your primary goals?</h3>
              <div className="flex flex-wrap gap-3">
                {['Placement', 'Startup', 'Higher Studies', 'Skill Development', 'Freelancing'].map(goal => (
                   <button
                    key={goal}
                    onClick={() => toggleArray('goals', goal)}
                    className={`px-4 py-2 rounded-full border transition-all ${
                      profile.goals.includes(goal)
                        ? 'bg-mtf-secondary text-mtf-dark border-mtf-secondary font-medium'
                        : 'border-gray-300 hover:border-mtf-primary text-gray-700'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">What is your current skill level?</h3>
              <div className="grid gap-4">
                {['Beginner', 'Intermediate', 'Advanced'].map(level => (
                  <Button
                    key={level}
                    variant={profile.skill_level === level ? 'primary' : 'outline'}
                    onClick={() => updateProfile('skill_level', level)}
                    className="w-full justify-start px-6"
                  >
                    {level}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        <div className="mt-12 flex justify-between">
          <Button
            variant="ghost"
            onClick={() => setStep(s => Math.max(1, s - 1))}
            disabled={step === 1 || loading}
          >
            Back
          </Button>

          {step < 4 ? (
            <Button onClick={() => setStep(s => s + 1)} disabled={loading}>Continue</Button>
          ) : (
            <Button onClick={handleComplete} disabled={loading}>{loading ? 'Saving...' : 'Complete Profile'}</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
