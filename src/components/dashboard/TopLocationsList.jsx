import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

const positiveEmotions = ['happy', 'relaxed', 'excited'];
const negativeEmotions = ['stressed', 'tired', 'sad'];

function buildLocationMap(checkins) {
  const map = {};
  checkins.forEach((c) => {
    if (!c.location_name) return;
    if (!map[c.location_name]) map[c.location_name] = { name: c.location_name, checkins: [] };
    map[c.location_name].checkins.push(c);
  });
  return Object.values(map);
}

export default function TopLocationsList({ checkins, type, title, emoji }) {
  const locations = buildLocationMap(checkins);

  let sorted = [];

  if (type === 'relaxing') {
    sorted = locations
      .map((l) => {
        const score = l.checkins.filter((c) => c.emotion === 'relaxed').length / l.checkins.length;
        return { ...l, score: Math.round(score * 100) };
      })
      .sort((a, b) => b.score - a.score);
  } else if (type === 'happiest') {
    sorted = locations
      .map((l) => {
        const score = l.checkins.filter((c) => c.emotion === 'happy').length / l.checkins.length;
        return { ...l, score: Math.round(score * 100) };
      })
      .sort((a, b) => b.score - a.score);
  } else if (type === 'stressful') {
    sorted = locations
      .map((l) => {
        const score = l.checkins.filter((c) => c.emotion === 'stressed').length / l.checkins.length;
        return { ...l, score: Math.round(score * 100) };
      })
      .sort((a, b) => b.score - a.score);
  } else if (type === 'trending') {
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    sorted = locations
      .map((l) => {
        const todayCount = l.checkins.filter((c) => new Date(c.created_date) >= todayStart).length;
        return { ...l, score: todayCount, total: l.checkins.length };
      })
      .sort((a, b) => b.score - a.score);
  }

  const top = sorted.slice(0, 5);

  return (
    <Card className="border-slate-100">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <span>{emoji}</span> {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {top.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">No data yet</p>
        ) : (
          <div className="space-y-3">
            {top.map((loc, i) => (
              <div key={loc.name} className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 w-4">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{loc.name}</p>
                  <p className="text-[10px] text-slate-400">{loc.checkins.length} check-ins</p>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {type === 'trending' ? `${loc.score} today` : `${loc.score}%`}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}