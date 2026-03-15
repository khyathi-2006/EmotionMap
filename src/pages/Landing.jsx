import { Link } from 'react-router-dom';
import { MapPin, BarChart3, Users, ArrowRight, Smile, Shield, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: MapPin,
    title: 'Pin Your Feelings',
    description: 'Check in at any location and share how you feel in that moment.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: BarChart3,
    title: 'Discover Patterns',
    description: 'See emotional trends across your city with beautiful analytics.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: Users,
    title: 'Community Insights',
    description: 'Help your community discover the most relaxing and vibrant spots.',
    color: 'bg-cyan-50 text-cyan-600',
  },
];

const stats = [
  { label: 'Check-ins', value: '10K+' },
  { label: 'Locations', value: '500+' },
  { label: 'Cities', value: '25+' },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-72 h-72 bg-emerald-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-20 right-20 w-72 h-72 bg-cyan-500 rounded-full blur-[120px]" />
          <div className="absolute top-40 right-40 w-48 h-48 bg-violet-500 rounded-full blur-[100px]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-emerald-300 mb-6">
              <Zap className="w-3.5 h-3.5" />
              Real-time emotional mapping
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
              How does your
              <br />
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                city feel?
              </span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed mb-10 max-w-lg">
              EmotionMap creates a living emotional landscape of your city. Check in, share how you feel, and discover the emotional heartbeat of urban spaces.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/EmotionMap">
                <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl h-12 px-8 text-base font-medium">
                  Explore the Map
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/CheckIn">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-xl h-12 px-8 text-base font-medium">
                  <Smile className="w-4 h-4 mr-2" />
                  Check In Now
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex gap-12 mt-16 pt-8 border-t border-white/10"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Map the invisible
          </h2>
          <p className="text-slate-500 text-lg max-w-md mx-auto">
            Understand the emotional fabric of your city like never before.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-8 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-lg transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-5`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-500 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-16 text-center">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Check In', desc: 'Open the map and tap to check in at your current location.' },
              { step: '02', title: 'Share Your Mood', desc: 'Select how you feel — happy, relaxed, stressed, tired, or excited.' },
              { step: '03', title: 'See the Map', desc: 'Watch the emotional heatmap update in real-time with community data.' },
            ].map((item) => (
              <div key={item.step} className="relative">
                <span className="text-6xl font-bold text-slate-100">{item.step}</span>
                <h3 className="text-xl font-semibold text-slate-900 mt-2 mb-2">{item.title}</h3>
                <p className="text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-12 md:p-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Start mapping emotions today
          </h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            Join the community and help paint the emotional landscape of your city.
          </p>
          <Link to="/CheckIn">
            <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl h-12 px-8 text-base font-medium">
              Make Your First Check-in
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-slate-900" />
            </div>
            <span className="font-semibold text-slate-900 text-sm">EmotionMap</span>
          </div>
          <p className="text-xs text-slate-400">© 2026 EmotionMap. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}