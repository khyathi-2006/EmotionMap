import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { User, MapPin } from 'lucide-react';

const emotionConfig = {
  happy: { emoji: '😊', color: '#10b981', label: 'Happy' },
  relaxed: { emoji: '😌', color: '#06b6d4', label: 'Relaxed' },
  excited: { emoji: '🤩', color: '#8b5cf6', label: 'Excited' },
  tired: { emoji: '😴', color: '#f59e0b', label: 'Tired' },
  stressed: { emoji: '😰', color: '#ef4444', label: 'Stressed' },
  sad: { emoji: '😢', color: '#3b82f6', label: 'Sad' },
};

export default function PersonalMoodTracker({ checkins }) {
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    base44.auth.me().then((u) => setUserEmail(u?.email)).catch(() => {});
  }, []);

  const myCheckins = userEmail
    ? checkins.filter((c) => c.created_by === userEmail)
    : [];

  // Weekly summary (last 7 days)
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklyCheckins = myCheckins.filter((c) => new Date(c.created_date) >= weekAgo);

  // Pie chart data
  const counts = {};
  weeklyCheckins.forEach((c) => { counts[c.emotion] = (counts[c.emotion] || 0) + 1; });
  const pieData = Object.entries(counts).map(([emotion, count]) => ({
    name: emotionConfig[emotion]?.label || emotion,
    value: count,
    color: emotionConfig[emotion]?.color || '#94a3b8',
    emoji: emotionConfig[emotion]?.emoji || '❓',
    emotion,
  }));

  // Most visited locations
  const locationCounts = {};
  myCheckins.forEach((c) => {
    if (c.location_name) locationCounts[c.location_name] = (locationCounts[c.location_name] || 0) + 1;
  });
  const topLocations = Object.entries(locationCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return (
    <Card className="border-slate-100">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <User className="w-4 h-4 text-slate-500" />
          My Mood Tracker
        </CardTitle>
        <p className="text-xs text-slate-500">Your personal emotion history</p>
      </CardHeader>
      <CardContent>
        {myCheckins.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-3xl mb-2">🗺️</p>
            <p className="text-slate-500 text-sm">
              {userEmail ? 'No personal check-ins yet. Start tracking your mood!' : 'Log in to see your personal mood history.'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Summary */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Weekly Summary</p>
              <div className="bg-slate-50 rounded-2xl p-4 text-center">
                <p className="text-3xl font-bold text-slate-900">{weeklyCheckins.length}</p>
                <p className="text-xs text-slate-500 mt-1">check-ins this week</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 text-center">
                <p className="text-3xl font-bold text-slate-900">{myCheckins.length}</p>
                <p className="text-xs text-slate-500 mt-1">total check-ins</p>
              </div>
            </div>

            {/* Pie Chart */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Emotion Breakdown</p>
              {pieData.length > 0 ? (
                <div>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(v, n) => [v, n]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {pieData.map((d) => (
                      <span key={d.emotion} className="text-xs flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full inline-block" style={{ background: d.color }} />
                        {d.emoji} {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No data this week</p>
              )}
            </div>

            {/* Top Locations */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Most Visited</p>
              {topLocations.length > 0 ? (
                <div className="space-y-3">
                  {topLocations.map(([name, count], i) => (
                    <div key={name} className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-800 truncate">{name}</p>
                        <p className="text-[10px] text-slate-400">{count} visits</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No locations yet</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}