import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Smile, Frown, MapPin, Activity, TrendingUp, Star, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import EmotionDistribution from '../components/dashboard/EmotionDistribution';
import TrendChart from '../components/dashboard/TrendChart';
import TopLocationsList from '@/components/dashboard/TopLocationsList';
import PersonalMoodTracker from '@/components/dashboard/PersonalMoodTracker';

const positiveEmotions = ['happy', 'relaxed', 'excited'];

export default function Dashboard() {
  const { data: checkins = [], isLoading } = useQuery({
    queryKey: ['checkins'],
    queryFn: () => base44.entities.EmotionCheckin.list('-created_date', 1000),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  const totalCheckins = checkins.length;
  const positiveCount = checkins.filter((c) => positiveEmotions.includes(c.emotion)).length;
  const positiveRate = totalCheckins > 0 ? Math.round((positiveCount / totalCheckins) * 100) : 0;
  const uniqueLocations = new Set(checkins.map((c) => c.location_name).filter(Boolean)).size;

  // Today's checkins
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const todayCheckins = checkins.filter((c) => new Date(c.created_date) >= todayStart).length;

  const statCards = [
    { label: 'Total Check-ins', value: totalCheckins, icon: MapPin, color: 'text-slate-600 bg-slate-100' },
    { label: 'Positive Rate', value: `${positiveRate}%`, icon: Smile, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Today\'s Activity', value: todayCheckins, icon: TrendingUp, color: 'text-blue-600 bg-blue-50' },
    { label: 'Unique Locations', value: uniqueLocations, icon: Activity, color: 'text-violet-600 bg-violet-50' },
  ];

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Analytics Dashboard</h1>
        <p className="text-slate-500 mt-1">Emotional patterns and insights across all locations.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="border-slate-100">
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">Emotional Trends</CardTitle>
            <p className="text-xs text-slate-500">Positive vs negative over the last 14 days</p>
          </CardHeader>
          <CardContent>
            <TrendChart checkins={checkins} />
          </CardContent>
        </Card>
        <Card className="border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-900">Emotion Distribution</CardTitle>
            <p className="text-xs text-slate-500">Breakdown of all emotions</p>
          </CardHeader>
          <CardContent>
            <EmotionDistribution checkins={checkins} />
          </CardContent>
        </Card>
      </div>

      {/* Top Places Section */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Top Places</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TopLocationsList checkins={checkins} type="relaxing" title="Most Relaxing" emoji="😌" />
          <TopLocationsList checkins={checkins} type="happiest" title="Happiest Places" emoji="😊" />
          <TopLocationsList checkins={checkins} type="stressful" title="Most Stressful" emoji="😰" />
          <TopLocationsList checkins={checkins} type="trending" title="Trending Today" emoji="🔥" />
        </div>
      </div>

      {/* Personal Mood Tracker */}
      <PersonalMoodTracker checkins={checkins} />
    </div>
  );
}