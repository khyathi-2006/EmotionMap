import { MapPin, TrendingUp, TrendingDown } from 'lucide-react';

const positiveEmotions = ['happy', 'relaxed', 'excited'];

export default function TopLocations({ checkins, type }) {
  const isPositive = type === 'positive';
  const locationMap = {};

  checkins.forEach((c) => {
    const key = c.location_name || `${c.latitude.toFixed(3)}, ${c.longitude.toFixed(3)}`;
    if (!locationMap[key]) {
      locationMap[key] = { name: key, positive: 0, negative: 0, total: 0 };
    }
    locationMap[key].total += 1;
    if (positiveEmotions.includes(c.emotion)) {
      locationMap[key].positive += 1;
    } else {
      locationMap[key].negative += 1;
    }
  });

  const locations = Object.values(locationMap)
    .filter((l) => l.total >= 1)
    .map((l) => ({
      ...l,
      score: isPositive ? l.positive / l.total : l.negative / l.total,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (locations.length === 0) {
    return <p className="text-sm text-slate-400 py-4">No data yet</p>;
  }

  return (
    <div className="space-y-3">
      {locations.map((loc, i) => (
        <div key={loc.name} className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
            isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          }`}>
            {i + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{loc.name}</p>
            <p className="text-xs text-slate-400">{loc.total} check-ins</p>
          </div>
          <div className="flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
            )}
            <span className={`text-sm font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {Math.round(loc.score * 100)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}