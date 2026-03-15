import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { format } from 'date-fns';

const emotionConfig = {
  happy: { emoji: '😊', color: '#10b981', label: 'Happy' },
  relaxed: { emoji: '😌', color: '#06b6d4', label: 'Relaxed' },
  stressed: { emoji: '😰', color: '#ef4444', label: 'Stressed' },
  tired: { emoji: '😴', color: '#f59e0b', label: 'Tired' },
  excited: { emoji: '🤩', color: '#8b5cf6', label: 'Excited' },
  sad: { emoji: '😢', color: '#3b82f6', label: 'Sad' },
};

export default function EmotionMarker({ checkin }) {
  const config = emotionConfig[checkin.emotion] || emotionConfig.happy;

  const icon = L.divIcon({
    className: 'emotion-marker',
    html: `<div style="
      width: 36px; height: 36px; 
      background: ${config.color}; 
      border-radius: 50%; 
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; 
      box-shadow: 0 2px 8px ${config.color}66;
      border: 2px solid white;
    ">${config.emoji}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

  return (
    <Marker position={[checkin.latitude, checkin.longitude]} icon={icon}>
      <Popup>
        <div className="p-1 min-w-[160px]">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{config.emoji}</span>
            <span className="font-semibold text-slate-900">{config.label}</span>
          </div>
          {checkin.location_name && (
            <p className="text-xs text-slate-500 mb-1">{checkin.location_name}</p>
          )}
          {checkin.note && (
            <p className="text-xs text-slate-600 italic mb-1">"{checkin.note}"</p>
          )}
          <p className="text-[10px] text-slate-400">
            {format(new Date(checkin.created_date), 'MMM d, yyyy · h:mm a')}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}