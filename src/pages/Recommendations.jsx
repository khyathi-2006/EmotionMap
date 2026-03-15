import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Loader2, MapPin, Navigation, Star, TrendingUp, Wind, Sun, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

const moodOptions = [
  { value: 'relax', label: 'I want to relax', emoji: '😌', targetEmotions: ['relaxed', 'happy'], color: 'bg-cyan-50 border-cyan-200 hover:border-cyan-400', activeColor: 'bg-cyan-100 border-cyan-500 ring-2 ring-cyan-200', scoreLabel: 'Relaxation Score', scoreColor: 'text-cyan-600', barColor: 'bg-cyan-500' },
  { value: 'happy', label: 'I want a happy place', emoji: '😊', targetEmotions: ['happy', 'excited'], color: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400', activeColor: 'bg-emerald-100 border-emerald-500 ring-2 ring-emerald-200', scoreLabel: 'Happiness Score', scoreColor: 'text-emerald-600', barColor: 'bg-emerald-500' },
  { value: 'energy', label: 'I need energy & excitement', emoji: '🤩', targetEmotions: ['excited', 'happy'], color: 'bg-violet-50 border-violet-200 hover:border-violet-400', activeColor: 'bg-violet-100 border-violet-500 ring-2 ring-violet-200', scoreLabel: 'Energy Score', scoreColor: 'text-violet-600', barColor: 'bg-violet-500' },
  { value: 'escape', label: 'I feel stressed', emoji: '😰', targetEmotions: ['relaxed', 'happy'], color: 'bg-rose-50 border-rose-200 hover:border-rose-400', activeColor: 'bg-rose-100 border-rose-500 ring-2 ring-rose-200', scoreLabel: 'Calm Score', scoreColor: 'text-rose-600', barColor: 'bg-rose-500' },
];

const emotionConfig = {
  happy: { emoji: '😊', color: 'bg-emerald-100 text-emerald-700' },
  relaxed: { emoji: '😌', color: 'bg-cyan-100 text-cyan-700' },
  excited: { emoji: '🤩', color: 'bg-violet-100 text-violet-700' },
  tired: { emoji: '😴', color: 'bg-amber-100 text-amber-700' },
  stressed: { emoji: '😰', color: 'bg-rose-100 text-rose-700' },
  sad: { emoji: '😢', color: 'bg-blue-100 text-blue-700' },
};

function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(m) {
  return m < 1000 ? `${Math.round(m)}m` : `${(m / 1000).toFixed(1)}km`;
}

export default function Recommendations() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  const { data: checkins = [], isLoading } = useQuery({
    queryKey: ['checkins'],
    queryFn: () => base44.entities.EmotionCheckin.list('-created_date', 1000),
  });

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        // Default to NYC for demo
        setUserLocation({ lat: 40.7128, lng: -74.006 });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const getRecommendations = () => {
    if (!selectedMood) return [];
    const mood = moodOptions.find((m) => m.value === selectedMood);
    if (!mood) return [];

    // Group checkins by location
    const locationMap = {};
    checkins.forEach((c) => {
      if (!c.location_name) return;
      const key = c.location_name;
      if (!locationMap[key]) {
        locationMap[key] = {
          name: c.location_name,
          lat: c.latitude,
          lng: c.longitude,
          checkins: [],
        };
      }
      locationMap[key].checkins.push(c);
    });

    return Object.values(locationMap)
      .map((loc) => {
        const total = loc.checkins.length;
        const targetCount = loc.checkins.filter((c) => mood.targetEmotions.includes(c.emotion)).length;
        const score = total > 0 ? Math.round((targetCount / total) * 100) : 0;
        const emotionBreakdown = {};
        loc.checkins.forEach((c) => {
          emotionBreakdown[c.emotion] = (emotionBreakdown[c.emotion] || 0) + 1;
        });
        const distance = userLocation ? getDistance(userLocation.lat, userLocation.lng, loc.lat, loc.lng) : null;
        return { ...loc, total, score, emotionBreakdown, distance };
      })
      .filter((loc) => loc.score >= 40 && loc.total >= 1)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  };

  const recommendations = getRecommendations();
  const activeMood = moodOptions.find((m) => m.value === selectedMood);

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 to-white p-6 md:p-10">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Find Your Place</h1>
          <p className="text-slate-500 text-lg">Discover nearby spots where people feel their best.</p>
        </div>

        {/* Mood Selector */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wide">How do you feel right now?</p>
          <div className="grid grid-cols-2 gap-3">
            {moodOptions.map((mood) => (
              <motion.button
                key={mood.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedMood(mood.value)}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                  selectedMood === mood.value ? mood.activeColor : mood.color
                }`}
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-sm font-medium text-slate-800">{mood.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Location Button */}
        {selectedMood && !userLocation && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <Button
              onClick={getLocation}
              disabled={locating}
              variant="outline"
              className="w-full h-12 rounded-xl border-dashed border-2 text-slate-600"
            >
              {locating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Navigation className="w-4 h-4 mr-2" />}
              {locating ? 'Getting your location...' : 'Use My Location for Better Results'}
            </Button>
          </motion.div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          </div>
        )}

        {/* Recommendations */}
        <AnimatePresence>
          {selectedMood && !isLoading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  {recommendations.length > 0 ? `${recommendations.length} places found` : 'No results yet'}
                </p>
                {userLocation && (
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Near your location
                  </span>
                )}
              </div>

              {recommendations.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-2xl">
                  <p className="text-4xl mb-3">🗺️</p>
                  <p className="text-slate-500">No recommendations yet — be the first to check in!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recommendations.map((place, i) => (
                    <motion.div
                      key={place.name}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-600">
                            {i + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900">{place.name}</h3>
                            <div className="flex items-center gap-2 mt-0.5">
                              {place.distance !== null && (
                                <span className="text-xs text-slate-400 flex items-center gap-1">
                                  <Navigation className="w-3 h-3" />
                                  {formatDistance(place.distance)}
                                </span>
                              )}
                              <span className="text-xs text-slate-400">{place.total} check-ins</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-xl font-bold ${activeMood?.scoreColor}`}>{place.score}%</p>
                          <p className="text-xs text-slate-400">{activeMood?.scoreLabel}</p>
                        </div>
                      </div>

                      {/* Score Bar */}
                      <div className="mb-4">
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${place.score}%` }}
                            transition={{ duration: 0.8, delay: i * 0.06 + 0.2 }}
                            className={`h-full rounded-full ${activeMood?.barColor}`}
                          />
                        </div>
                      </div>

                      {/* Emotion Breakdown */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {Object.entries(place.emotionBreakdown)
                          .sort(([, a], [, b]) => b - a)
                          .slice(0, 4)
                          .map(([emotion, count]) => (
                            <span
                              key={emotion}
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${emotionConfig[emotion]?.color || 'bg-slate-100 text-slate-600'}`}
                            >
                              {emotionConfig[emotion]?.emoji} {emotion} ({count})
                            </span>
                          ))}
                      </div>

                      {/* Directions Button */}
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white">
                          <Navigation className="w-4 h-4 mr-2" />
                          Get Directions
                        </Button>
                      </a>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}