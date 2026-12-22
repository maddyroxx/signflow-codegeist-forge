import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Sparkles,
  Send,
} from 'lucide-react';

export const ValidationPage: React.FC = () => {
  const [queue, setQueue] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [rating, setRating] = useState<string>('correct');
  const [comments, setComments] = useState<string>('');
  const [feedbackSuccess, setFeedbackSuccess] = useState<boolean>(false);

  useEffect(() => {
    loadQueue();
  }, []);

  const loadQueue = async () => {
    try {
      const res = await fetch('/api/validation/queue');
      const data = await res.json();
      setQueue(data);
      if (data.length > 0) setSelectedItem(data[0]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedItem) return;
    try {
      await fetch('/api/validation/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sample_id: selectedItem.sample_id,
          english: selectedItem.english,
          isl_gloss: selectedItem.isl_gloss,
          rating,
          comments,
        }),
      });
      setFeedbackSuccess(true);
      setTimeout(() => setFeedbackSuccess(false), 2500);
      setComments('');
      // Remove item from queue
      setQueue((prev) => prev.filter((item) => item.sample_id !== selectedItem.sample_id));
      if (queue.length > 1) {
        setSelectedItem(queue[1]);
      } else {
        setSelectedItem(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <CheckSquare className="w-6 h-6 text-indigo-400" />
            Human ISL Expert Validation & Active Learning
          </h1>
          <p className="text-xs text-slate-400">Native signer review portal for ambiguous or low-confidence translations (&lt; 0.75 confidence)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Learning Review Queue (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Active Learning Queue ({queue.length} items)
              </h3>
              <span className="text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-800/60 px-2 py-0.5 rounded">
                Confidence &lt; 0.75
              </span>
            </div>

            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {queue.map((item) => (
                <div
                  key={item.sample_id}
                  onClick={() => setSelectedItem(item)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition ${
                    selectedItem?.sample_id === item.sample_id
                      ? 'bg-slate-800 border-indigo-500 text-white shadow'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="font-bold">{item.sample_id}</span>
                    <span className="text-amber-400">{(item.confidence * 100).toFixed(0)}% Conf</span>
                  </div>
                  <div className="text-sm font-semibold text-white mb-1">"{item.english}"</div>
                  <div className="text-xs font-mono text-indigo-300 mb-1.5">{item.isl_gloss}</div>
                  <div className="text-[10px] text-slate-500">Reason: {item.reason}</div>
                </div>
              ))}

              {queue.length === 0 && (
                <div className="text-center py-10 text-slate-500 text-xs">
                  Active learning queue is clean. All translations meet confidence threshold!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Validation & Rating Panel (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          {selectedItem ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
                  <div>
                    <span className="text-xs font-mono text-indigo-400 font-bold">{selectedItem.sample_id}</span>
                    <h3 className="text-lg font-bold text-white mt-0.5">Expert Review Assessment</h3>
                  </div>
                  <span className="text-xs font-mono bg-slate-800 px-3 py-1 rounded-lg text-slate-300">
                    Target: Indian Sign Language (ISL)
                  </span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
                    <span className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Input English Sentence</span>
                    <p className="text-base font-bold text-white">"{selectedItem.english}"</p>
                  </div>

                  <div className="bg-indigo-950/40 border border-indigo-900/60 p-4 rounded-xl">
                    <span className="text-[11px] font-mono text-indigo-400 uppercase block mb-1">Proposed ISL Gloss</span>
                    <p className="text-lg font-bold text-indigo-200 font-mono tracking-wide">{selectedItem.isl_gloss}</p>
                  </div>
                </div>

                {/* Rating Buttons */}
                <div className="mb-6">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    Linguistic Accuracy Assessment
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => setRating('correct')}
                      className={`py-3 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                        rating === 'correct'
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" /> Correct ISL
                    </button>

                    <button
                      onClick={() => setRating('needs_correction')}
                      className={`py-3 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                        rating === 'needs_correction'
                          ? 'bg-amber-600 text-white border-amber-500 shadow-lg shadow-amber-600/30'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <AlertCircle className="w-4 h-4" /> Needs Correction
                    </button>

                    <button
                      onClick={() => setRating('incorrect')}
                      className={`py-3 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                        rating === 'incorrect'
                          ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <XCircle className="w-4 h-4" /> Incorrect
                    </button>
                  </div>
                </div>

                {/* Feedback Comment */}
                <div className="mb-6">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Linguist Comments / Suggested Grammar Correction
                  </label>
                  <textarea
                    rows={3}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Provide notes on word order, non-manual markers, or regional variations..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {feedbackSuccess && (
                <div className="p-3 mb-4 bg-emerald-950 border border-emerald-700/60 rounded-xl text-xs text-emerald-300 font-semibold text-center">
                  Review recorded successfully! Active learning feedback will inform next model fine-tuning run.
                </div>
              )}

              <button
                onClick={handleSubmitReview}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-500/25 transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Submit Expert Evaluation
              </button>
            </div>
          ) : (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-16 text-center text-slate-500">
              Select an item from the queue to start validation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
