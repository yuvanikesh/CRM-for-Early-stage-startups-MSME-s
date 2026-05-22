"use client";
import React from 'react';
import { Card } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Users, BookOpen, Activity, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  // Mock Data
  const stats = [
    { title: 'Active Users', value: '432', icon: <Users /> },
    { title: 'Courses Parsed', value: '89', icon: <BookOpen /> },
    { title: 'Unlock Rate', value: '64%', icon: <Activity /> },
  ];

  const pendingModeration = [
    { id: 1, type: 'Impact Proof', user: 'user_123', desc: 'Planted a tree for 50XP', status: 'Pending' },
    { id: 2, type: 'Telegram Course', user: 'bot', desc: 'Detected "Advanced SQL"', status: 'Pending' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-12">
      <div className="max-w-7xl mx-auto space-y-8">

        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Admin Overview</h1>
          <Badge variant="primary">Ambassador View</Badge>
        </div>

        {/* Metrics */}
        <div className="grid md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="p-6 flex items-center gap-4 border-l-4 border-l-mtf-primary">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                {stat.icon}
              </div>
              <div>
                <div className="text-sm text-gray-500 font-medium">{stat.title}</div>
                <div className="text-2xl font-bold">{stat.value}</div>
              </div>
            </Card>
          ))}
        </div>

        {/* Moderation Queue */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle className="text-mtf-accent" />
            Pending Moderation Queue
          </h2>
          <Card className="overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4 font-medium text-gray-500">Type</th>
                  <th className="p-4 font-medium text-gray-500">Source</th>
                  <th className="p-4 font-medium text-gray-500">Description</th>
                  <th className="p-4 font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pendingModeration.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-4"><Badge variant="outline">{item.type}</Badge></td>
                    <td className="p-4 text-sm font-medium">{item.user}</td>
                    <td className="p-4 text-sm text-gray-600">{item.desc}</td>
                    <td className="p-4 space-x-2">
                      <Button size="sm" variant="primary">Approve</Button>
                      <Button size="sm" variant="outline" className="text-red-500 border-red-500 hover:bg-red-50">Reject</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pendingModeration.length === 0 && (
              <div className="p-8 text-center text-gray-500">No pending items.</div>
            )}
          </Card>
        </div>

      </div>
    </div>
  );
}
