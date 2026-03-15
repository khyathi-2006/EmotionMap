import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const emotionColors = {
  happy: '#10b981',
  relaxed: '#06b6d4',
  excited: '#8b5cf6',
  tired: '#f59e0b',
  stressed: '#ef4444',
};

const emotionLabels = {
  happy: 'Happy',
  relaxed: 'Relaxed',
  excited: 'Excited',
  tired: 'Tired',
  stressed: 'Stressed',
};

export default function EmotionDistribution({ checkins }) {
  const counts = {};
  checkins.forEach((c) => {
    counts[c.emotion] = (counts[c.emotion] || 0) + 1;
  });

  const data = Object.entries(counts).map(([emotion, count]) => ({
    name: emotionLabels[emotion] || emotion,
    value: count,
    color: emotionColors[emotion] || '#94a3b8',
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        No data yet
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6">
      <div className="w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-sm text-slate-600">{item.name}</span>
            <span className="text-sm font-semibold text-slate-900">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}