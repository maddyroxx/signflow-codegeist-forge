import React, { useState, useEffect } from 'react';
import { Globe2, Search, Filter, Play, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export const SignLibraryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [signs, setSigns] = useState<any[]>([]);

  useEffect(() => {
    fetchDictionary();
  }, []);

  const fetchDictionary = async () => {
    try {
      const res = await fetch('/data/seed_dictionary.json');
      if (res.ok) {
        const data = await res.json();
        setSigns(data.signs || []);
      }
    } catch (e) {
      console.error('Error loading dictionary:', e);
    }
  };

  const filteredSigns = signs.filter((s) => {
    const matchesSearch =
      s.gloss.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.english_meanings || []).some((m: string) => m.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'greetings', 'needs', 'questions', 'actions', 'places', 'courtesy', 'pronouns'];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <Globe2 className="w-6 h-6 text-indigo-400" />
            Indian Sign Language Lexicon & Motion Dictionary
          </h1>
          <p className="text-xs text-slate-400">Authentic ISL sign dictionary with transparent demo/placeholder indicators</p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[280px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search sign by English word or ISL gloss (e.g. water, hello)..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Signs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredSigns.map((sign) => (
          <div
            key={sign.sign_id}
            className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-xl transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-slate-500">{sign.sign_id}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  sign.validation_status === 'validated'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                    : 'bg-indigo-950 text-indigo-300 border border-indigo-800/60'
                }`}>
                  {sign.validation_status}
                </span>
              </div>

              <h3 className="text-xl font-black text-white font-mono tracking-wide mb-1">
                {sign.gloss}
              </h3>

              <div className="text-xs text-slate-400 mb-3">
                <span className="text-slate-500">Meanings: </span>
                {(sign.english_meanings || []).join(', ')}
              </div>

              <div className="text-[11px] text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 mb-3 space-y-1">
                <div><span className="text-slate-500 font-medium">Hand Shape:</span> {sign.hand_shape}</div>
                <div><span className="text-slate-500 font-medium">Movement:</span> {sign.movement}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                {sign.duration}s
              </span>
              <span className="capitalize px-2 py-0.5 bg-slate-800 rounded text-slate-300">
                {sign.category}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
