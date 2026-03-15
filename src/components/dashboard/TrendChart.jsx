import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

const positiveEmotions = ['happy', 'relaxed', 'excited'];

export default function TrendChart({ checkins }) {
  const days = 14;
  const now = new Date();
  const dayBuckets = [];

  for (let i = days - 1; i >= 0; i--) {
    const day = startOfDay(subDays(now, i));
    const dayEnd = new Date(day.getTime() + 86400000);
    const dayCheckins = checkins.filter((c) => {
      const d = new Date(c.created_date);
      return d >= day && d < dayEnd;
    });

    const positive = dayCheckins.filter((c) => positiveEmotions.includes(c.emotion)).length;
    const negative = dayCheckins.length - positive;

    dayBuckets.push({
      date: format(day, 'MMM d'),
      positive,
      negative,
      total: dayCheckins.length,
    });
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={dayBuckets}>
          <defs>
            <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          />
          <Area type="monotone" dataKey="positive" stroke="#10b981" fill="url(#colorPositive)" strokeWidth={2} name="Positive" />
          <Area type="monotone" dataKey="negative" stroke="#ef4444" fill="url(#colorNegative)" strokeWidth={2} name="Negative" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}