/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect } from 'react';

import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { UnlockModal } from '@/components/UnlockModal';
import { BookOpen, Trophy, Star, Lock, Unlock } from 'lucide-react';

export default function Dashboard() {
  const [selectedCourse, setSelectedCourse] = useState<Record<string, unknown> | null>(null);
  const [unlockedCourses, setUnlockedCourses] = useState<Record<string, boolean>>({});
  const [recommendations, setRecommendations] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch courses from backend
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('jwt_token');
        const res = await fetch('/api/courses', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRecommendations(data);
        } else {
          console.error("Failed to fetch courses");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleUnlockSuccess = async () => {
    if (selectedCourse && 'id' in selectedCourse) {
      try {
        const token = localStorage.getItem('jwt_token');
        const res = await fetch(`/api/unlocks/${selectedCourse.id}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setUnlockedCourses(prev => ({ ...prev, [selectedCourse.id as string]: true }));
          setSelectedCourse(null);
          alert(data.message || "You've unlocked this curated learning opportunity through engagement!");

          // Re-fetch to get the referral code or update state locally
          // For simplicity, we just trigger a reload or update state manually.
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-mtf-light p-6 lg:p-12">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header & Stats */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-mtf-primary">Welcome back, Student</h1>
            <p className="text-gray-500">Your personalized learning vault is ready.</p>
          </div>
          <div className="flex gap-4">
            <Card className="px-6 py-3 flex items-center gap-3">
              <Star className="text-mtf-secondary" />
              <div>
                <div className="text-sm text-gray-500 font-medium">Level 2</div>
                <div className="font-bold text-lg">350 XP</div>
              </div>
            </Card>
            <Card className="px-6 py-3 flex items-center gap-3">
              <Trophy className="text-mtf-accent" />
              <div>
                <div className="text-sm text-gray-500 font-medium">Badges</div>
                <div className="font-bold text-lg">AI Explorer</div>
              </div>
            </Card>
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <h2 className="text-2xl font-bold text-mtf-dark mb-6 flex items-center gap-2">
            <BookOpen className="text-mtf-primary" />
            Curated For You
          </h2>

          {loading ? (
             <p>Loading recommendations...</p>
          ) : recommendations.length === 0 ? (
             <p>No courses available right now. Check back later!</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((course) => {
                const isUnlocked = unlockedCourses[course.id as string] || course.isUnlocked;

                return (
                  <Card key={course.id as string} className="p-6 flex flex-col h-full hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant="outline">{course.platform}</Badge>
                      <span className="text-sm font-semibold text-green-600">Est. ${course.estimated_price || course.price}</span>
                    </div>
                    <h3 className="text-xl font-bold text-mtf-primary mb-2 line-clamp-2">{course.title}</h3>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {course.tags && course.tags.map((tag: string) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                    </div>
                    <div className="mt-auto">
                      {isUnlocked ? (
                        <div className="bg-green-50 text-green-700 p-3 rounded-md border border-green-200 text-sm flex items-center justify-between">
                          <span className="font-medium truncate max-w-[200px]">Link: {course.course_url || course.referral_code}</span>
                          <Unlock size={16} />
                        </div>
                      ) : (
                        <Button
                          className="w-full flex items-center gap-2"
                          onClick={() => setSelectedCourse(course)}
                        >
                          <Lock size={16} /> Unlock Access
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Community / Announcements */}
        <div className="pt-8">
           <Card className="p-8 bg-mtf-primary text-white">
             <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
               Community Growth
             </h3>
             <p className="text-mtf-light/80 mb-6">
               Learning unlocked. Growth continues. Share your latest certificate on the community Telegram group to earn 50 XP!
             </p>
             <Button variant="secondary">Join Telegram Group</Button>
           </Card>
        </div>

      </div>

      <UnlockModal
        isOpen={!!selectedCourse}
        onClose={() => setSelectedCourse(null)}
        courseTitle={selectedCourse && 'title' in selectedCourse ? (selectedCourse.title as string) : ''}
        courseId={selectedCourse && 'id' in selectedCourse ? (selectedCourse.id as string) : ''}
        onSuccess={handleUnlockSuccess}
      />
    </div>
  );
}
