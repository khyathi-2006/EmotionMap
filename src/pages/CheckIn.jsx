import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MapPin, Navigation, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import EmotionPicker from '../components/checkin/EmotionPicker';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function CheckIn() {
  const [emotion, setEmotion] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [note, setNote] = useState('');
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        toast.error('Could not get your location. Please allow location access.');
        setLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const mutation = useMutation({
    mutationFn: (data) => base44.entities.EmotionCheckin.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setEmotion(null);
        setLocationName('');
        setNote('');
        setCoords(null);
      }, 3000);
    },
  });

  const handleSubmit = () => {
    if (!emotion || !coords) return;
    mutation.mutate({
      emotion,
      latitude: coords.lat,
      longitude: coords.lng,
      location_name: locationName || undefined,
      note: note || undefined,
    });
  };

  return (
    <div className="min-h-full bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Check-in Complete!</h2>
              <p className="text-slate-500">Your emotion has been added to the map.</p>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">How are you feeling?</h1>
                <p className="text-slate-500">Share your emotion at your current location.</p>
              </div>

              {/* Step 1: Emotion */}
              <div className="mb-8">
                <label className="text-sm font-medium text-slate-700 mb-3 block">Select your emotion</label>
                <EmotionPicker selected={emotion} onSelect={setEmotion} />
              </div>

              {/* Step 2: Location */}
              <div className="mb-6">
                <label className="text-sm font-medium text-slate-700 mb-3 block">Your location</label>
                {coords ? (
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <MapPin className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium text-emerald-900">Location captured</p>
                      <p className="text-xs text-emerald-600">
                        {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <Button
                    onClick={getLocation}
                    disabled={locating}
                    variant="outline"
                    className="w-full h-14 rounded-xl border-dashed border-2 border-slate-300 hover:border-slate-400 text-slate-600"
                  >
                    {locating ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : (
                      <Navigation className="w-5 h-5 mr-2" />
                    )}
                    {locating ? 'Getting location...' : 'Use My Current Location'}
                  </Button>
                )}
              </div>

              {/* Optional fields */}
              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">Location name (optional)</label>
                  <Input
                    placeholder="e.g., Central Park, Downtown Café"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="rounded-xl h-11"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">Add a note (optional)</label>
                  <Textarea
                    placeholder="What's making you feel this way?"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="rounded-xl resize-none"
                    rows={3}
                  />
                </div>
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={!emotion || !coords || mutation.isPending}
                className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-base"
              >
                {mutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <MapPin className="w-5 h-5 mr-2" />
                )}
                {mutation.isPending ? 'Submitting...' : 'Submit Check-in'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}