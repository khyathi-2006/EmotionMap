import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Layers, Clock, Navigation } from 'lucide-react';
import EmotionMarker from '../components/map/EmotionMarker';
import EmotionHeatLayer from '../components/map/EmotionHeatLayer';
import { Button } from '@/components/ui/button';

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click(e) { onMapClick(e.latlng); } });
  return null;
}

const emotionFilters = [
  { value: 'all', label: 'All', emoji: '🌍' },
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'relaxed', label: 'Relaxed', emoji: '😌' },
  { value: 'excited', label: 'Excited', emoji: '🤩' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'stressed', label: 'Stressed', emoji: '😰' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
];

const timeFilters = [
  { value: 'all', label: 'All Day' },
  { value: 'morning', label: 'Morning', hours: [5, 11] },
  { value: 'afternoon', label: 'Afternoon', hours: [12, 16] },
  { value: 'evening', label: 'Evening', hours: [17, 20] },
  { value: 'night', label: 'Night', hours: [21, 4] },
];

const emotionColors = {
  happy: 'bg-emerald-500', relaxed: 'bg-cyan-500',
  excited: 'bg-violet-500', tired: 'bg-amber-500',
  stressed: 'bg-rose-500', sad: 'bg-blue-500',
};

function filterByTime(checkins, timeFilter) {
  if (timeFilter === 'all') return checkins;
  const tf = timeFilters.find((t) => t.value === timeFilter);
  if (!tf) return checkins;
  return checkins.filter((c) => {
    const hour = new Date(c.created_date).getHours();
    const [start, end] = tf.hours;
    return start <= end ? hour >= start && hour <= end : hour >= start || hour <= end;
  });
}

export default function EmotionMap() {
  const [filter, setFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  const [showHeat, setShowHeat] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showTimeFilter, setShowTimeFilter] = useState(false);
  const queryClient = useQueryClient();

  const { data: checkins = [], isLoading } = useQuery({
    queryKey: ['checkins'],
    queryFn: () => base44.entities.EmotionCheckin.list('-created_date', 500),
  });

  useEffect(() => {
    const unsubscribe = base44.entities.EmotionCheckin.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
    });
    return unsubscribe;
  }, [queryClient]);

  const timeFiltered = filterByTime(checkins, timeFilter);
  const filtered = filter === 'all' ? timeFiltered : timeFiltered.filter((c) => c.emotion === filter);

  const locationInfo = selectedLocation
    ? (() => {
        const nearby = checkins.filter((c) => {
          const dist = Math.sqrt(Math.pow(c.latitude - selectedLocation.lat, 2) + Math.pow(c.longitude - selectedLocation.lng, 2));
          return dist < 0.005;
        });
        const counts = {};
        nearby.forEach((c) => { counts[c.emotion] = (counts[c.emotion] || 0) + 1; });
        const locationName = nearby.find((c) => c.location_name)?.location_name;
        const recent = nearby.slice(0, 3);
        return { total: nearby.length, counts, locationName, recent };
      })()
    : null;

  return (
    <div className="relative h-full">
      {isLoading && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-white/80">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      )}

      {/* Emotion Filter Bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-1.5 bg-white/95 backdrop-blur-md rounded-2xl p-1.5 shadow-lg border border-slate-100">
        {emotionFilters.map((ef) => (
          <button
            key={ef.value}
            onClick={() => setFilter(ef.value)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              filter === ef.value ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>{ef.emoji}</span>
            <span className="hidden md:inline">{ef.label}</span>
          </button>
        ))}
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <button
          onClick={() => setShowHeat(!showHeat)}
          className={`p-2 rounded-xl transition-all ${showHeat ? 'bg-emerald-100 text-emerald-700' : 'text-slate-400 hover:bg-slate-100'}`}
          title="Toggle heatmap"
        >
          <Layers className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowTimeFilter(!showTimeFilter)}
          className={`p-2 rounded-xl transition-all ${timeFilter !== 'all' ? 'bg-blue-100 text-blue-700' : 'text-slate-400 hover:bg-slate-100'}`}
          title="Time filter"
        >
          <Clock className="w-4 h-4" />
        </button>
      </div>

      {/* Time Filter Dropdown */}
      {showTimeFilter && (
        <div className="absolute top-16 right-4 z-[1000] bg-white/95 backdrop-blur-md rounded-2xl p-2 shadow-lg border border-slate-100 flex flex-col gap-1">
          <p className="text-xs font-semibold text-slate-500 px-2 py-1 uppercase tracking-wide">Time of Day</p>
          {timeFilters.map((tf) => (
            <button
              key={tf.value}
              onClick={() => { setTimeFilter(tf.value); setShowTimeFilter(false); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium text-left transition-all ${
                timeFilter === tf.value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      )}

      {/* Count Badge */}
      <div className="absolute top-4 right-4 z-[1000] bg-white/95 backdrop-blur-md rounded-xl px-3 py-2 shadow-lg border border-slate-100">
        <p className="text-xs font-medium text-slate-600">{filtered.length} pins</p>
      </div>

      {/* Location Info Popup */}
      {selectedLocation && locationInfo && locationInfo.total > 0 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-slate-100 w-[300px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                {locationInfo.locationName || 'Area Emotions'}
              </h3>
              <p className="text-xs text-slate-400">{locationInfo.total} check-ins nearby</p>
            </div>
            <button onClick={() => setSelectedLocation(null)} className="text-slate-400 hover:text-slate-600 text-sm w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100">✕</button>
          </div>

          <div className="space-y-2 mb-4">
            {Object.entries(locationInfo.counts)
              .sort(([, a], [, b]) => b - a)
              .map(([emotion, count]) => {
                const pct = Math.round((count / locationInfo.total) * 100);
                return (
                  <div key={emotion} className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 w-16 capitalize">{emotion}</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${emotionColors[emotion] || 'bg-slate-300'}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-medium text-slate-700 w-8 text-right">{pct}%</span>
                  </div>
                );
              })}
          </div>

          {locationInfo.recent.length > 0 && (
            <div className="mb-4 pt-3 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 mb-2">Recent emotions</p>
              <div className="flex flex-wrap gap-1">
                {locationInfo.recent.map((c, i) => (
                  <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {c.emotion === 'happy' ? '😊' : c.emotion === 'relaxed' ? '😌' : c.emotion === 'excited' ? '🤩' : c.emotion === 'tired' ? '😴' : c.emotion === 'sad' ? '😢' : '😰'} {c.emotion}
                  </span>
                ))}
              </div>
            </div>
          )}

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.lat},${selectedLocation.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="sm" className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs">
              <Navigation className="w-3 h-3 mr-1.5" />
              Get Directions
            </Button>
          </a>
        </div>
      )}

      {/* Map */}
      <MapContainer center={[40.7128, -74.006]} zoom={13} className="h-full w-full" zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <MapClickHandler onMapClick={(latlng) => setSelectedLocation(latlng)} />
        {showHeat && <EmotionHeatLayer checkins={filtered} />}
        {filtered.map((checkin) => (
          <EmotionMarker key={checkin.id} checkin={checkin} />
        ))}
      </MapContainer>
    </div>
  );
}