import { motion } from 'framer-motion';

const emotions = [
  { value: 'happy', emoji: '😊', label: 'Happy', color: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400', activeColor: 'bg-emerald-100 border-emerald-500 ring-2 ring-emerald-200' },
  { value: 'relaxed', emoji: '😌', label: 'Relaxed', color: 'bg-cyan-50 border-cyan-200 hover:border-cyan-400', activeColor: 'bg-cyan-100 border-cyan-500 ring-2 ring-cyan-200' },
  { value: 'excited', emoji: '🤩', label: 'Excited', color: 'bg-violet-50 border-violet-200 hover:border-violet-400', activeColor: 'bg-violet-100 border-violet-500 ring-2 ring-violet-200' },
  { value: 'tired', emoji: '😴', label: 'Tired', color: 'bg-amber-50 border-amber-200 hover:border-amber-400', activeColor: 'bg-amber-100 border-amber-500 ring-2 ring-amber-200' },
  { value: 'stressed', emoji: '😰', label: 'Stressed', color: 'bg-rose-50 border-rose-200 hover:border-rose-400', activeColor: 'bg-rose-100 border-rose-500 ring-2 ring-rose-200' },
  { value: 'sad', emoji: '😢', label: 'Sad', color: 'bg-blue-50 border-blue-200 hover:border-blue-400', activeColor: 'bg-blue-100 border-blue-500 ring-2 ring-blue-200' },
];

export default function EmotionPicker({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {emotions.map((emotion) => {
        const isActive = selected === emotion.value;
        return (
          <motion.button
            key={emotion.value}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(emotion.value)}
            className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 ${
              isActive ? emotion.activeColor : emotion.color
            }`}
          >
            <span className="text-3xl">{emotion.emoji}</span>
            <span className={`text-xs font-medium ${isActive ? 'text-slate-900' : 'text-slate-600'}`}>
              {emotion.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}