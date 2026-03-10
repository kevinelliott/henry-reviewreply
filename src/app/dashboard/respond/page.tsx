'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import { analyzeReview, generateResponse, type ReviewAnalysis, type GeneratedResponse } from '@/lib/review-engine';
import { useRouter } from 'next/navigation';

export default function RespondPage() {
  const [step, setStep] = useState(1);
  const [platform, setPlatform] = useState('Google');
  const [reviewerName, setReviewerName] = useState('');
  const [stars, setStars] = useState(2);
  const [reviewText, setReviewText] = useState('');
  const [businessType, setBusinessType] = useState('restaurant');
  const [businessName, setBusinessName] = useState('The Management Team');
  const [result, setResult] = useState<{ analysis: ReviewAnalysis; response: GeneratedResponse } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth/login'); return; }
      const { data: profile } = await supabase.from('business_profiles').select('*').eq('user_id', user.id).single();
      if (profile) {
        setBusinessName(profile.business_name);
        setBusinessType(profile.business_type);
      }
    }
    loadProfile();
  }, [router, supabase]);

  const handleAnalyze = () => {
    if (!reviewText.trim()) return;
    const analysis = analyzeReview(reviewText, stars);
    const response = generateResponse(reviewText, analysis, businessType, businessName, reviewerName || undefined);
    setResult({ analysis, response });
    setStep(2);
  };

  const handleSave = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !result) { setSaving(false); return; }

    const { data, error } = await supabase.from('reviews').insert({
      user_id: user.id,
      platform,
      reviewer_name: reviewerName || null,
      stars,
      review_text: reviewText,
      business_type: businessType,
      analysis: result.analysis as unknown as Record<string, unknown>,
      response: result.response as unknown as Record<string, unknown>,
      response_posted: false,
    }).select().single();

    if (!error && data) {
      // Fire webhook if configured
      const { data: profile } = await supabase.from('business_profiles').select('webhook_url').eq('user_id', user.id).single();
      if (profile?.webhook_url) {
        try {
          await fetch(profile.webhook_url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event: 'review.responded',
              review_id: data.id,
              platform,
              reviewer_name: reviewerName,
              stars,
              sentiment: result.analysis.sentiment,
              urgency: result.analysis.urgency,
              complaints: result.analysis.complaints.map(c => c.category),
              response_tone: result.response.tone,
              action_items_count: result.response.actionItems.length,
              timestamp: new Date().toISOString(),
            }),
          });
        } catch { /* webhook failure is non-blocking */ }
      }
      setSaved(true);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold"><span className="gradient-text">ReviewReply</span></Link>
          <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition">Dashboard</Link>
          <Link href="/dashboard/respond" className="text-sm text-white font-medium">New Response</Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Progress */}
        <div className="flex items-center gap-4 mb-8">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-cyan-400' : 'text-slate-500'}`}>
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: step >= 1 ? 'linear-gradient(135deg, #22d3ee, #818cf8)' : '#334155' }}>1</span>
            <span className="text-sm font-medium">Review Details</span>
          </div>
          <div className="flex-1 h-px bg-slate-700" />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-cyan-400' : 'text-slate-500'}`}>
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: step >= 2 ? 'linear-gradient(135deg, #22d3ee, #818cf8)' : '#334155' }}>2</span>
            <span className="text-sm font-medium">Response</span>
          </div>
        </div>

        {step === 1 && (
          <div className="card max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-6">Paste the review</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 block mb-1">Platform</label>
                  <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500">
                    <option>Google</option>
                    <option>Yelp</option>
                    <option>TripAdvisor</option>
                    <option>Facebook</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-400 block mb-1">Star Rating</label>
                  <div className="flex gap-1 py-3">
                    {[1,2,3,4,5].map(n => (
                      <button key={n} onClick={() => setStars(n)} className={`text-2xl ${n <= stars ? 'text-yellow-400' : 'text-slate-600'}`}>★</button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 block mb-1">Reviewer Name (optional)</label>
                <input type="text" value={reviewerName} onChange={(e) => setReviewerName(e.target.value)} placeholder="e.g., Sarah M." className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500" />
              </div>
              <div>
                <label className="text-sm text-slate-400 block mb-1">Review Text</label>
                <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={6} placeholder="Paste the review here..." className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-cyan-500 resize-none" />
              </div>
              <button onClick={handleAnalyze} disabled={!reviewText.trim()} className="btn-primary w-full">
                Analyze & Generate Response →
              </button>
            </div>
          </div>
        )}

        {step === 2 && result && (
          <div className="space-y-6">
            {/* Analysis */}
            <div className="card">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Analysis</h3>
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`tone-badge ${
                  result.analysis.sentiment === 'negative' ? 'bg-red-900/50 text-red-300' :
                  result.analysis.sentiment === 'positive' ? 'bg-green-900/50 text-green-300' :
                  'bg-yellow-900/50 text-yellow-300'
                }`}>{result.analysis.sentiment.toUpperCase()} ({result.analysis.sentimentScore})</span>
                <span className={`tone-badge ${
                  result.analysis.urgency === 'critical' ? 'bg-red-900/50 text-red-300' :
                  result.analysis.urgency === 'high' ? 'bg-orange-900/50 text-orange-300' :
                  'bg-yellow-900/50 text-yellow-300'
                }`}>{result.analysis.urgency} urgency</span>
                <span className="tone-badge bg-slate-700 text-slate-300">Tone: {result.analysis.tone}</span>
                {result.analysis.complaints.map((c, i) => (
                  <span key={i} className="tone-badge bg-red-900/30 text-red-300">{c.category}: {c.severity}</span>
                ))}
              </div>
            </div>

            {/* Generated response */}
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Generated Response</h3>
                <div className="flex gap-2">
                  <button onClick={() => navigator.clipboard.writeText(result.response.response)} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition">📋 Copy</button>
                  <span className="text-xs text-slate-500">{result.response.tone} · {result.response.wordCount} words</span>
                </div>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-4 text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                {result.response.response}
              </div>
            </div>

            {/* Alternative tones */}
            {result.response.alternativeResponses.length > 0 && (
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Alternative Tones</h3>
                <div className="space-y-3">
                  {result.response.alternativeResponses.map((alt, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="tone-badge bg-indigo-900/50 text-indigo-300 text-xs">{alt.tone}</span>
                        <button onClick={() => navigator.clipboard.writeText(alt.response)} className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded transition">📋 Copy</button>
                      </div>
                      <p className="text-sm text-slate-300 whitespace-pre-line">{alt.response}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action items */}
            {result.response.actionItems.length > 0 && (
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">⚡ Internal Action Items</h3>
                <div className="space-y-2">
                  {result.response.actionItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 bg-slate-800/50 rounded-lg p-3">
                      <span className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${
                        item.priority === 'high' ? 'bg-red-400' : item.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                      }`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{item.department}</span>
                          <span className={`tone-badge text-xs ${
                            item.priority === 'high' ? 'bg-red-900/50 text-red-300' : item.priority === 'medium' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-green-900/50 text-green-300'
                          }`}>{item.priority}</span>
                          <span className="text-xs text-slate-500 ml-auto">⏱ {item.deadline}</span>
                        </div>
                        <p className="text-sm text-slate-300">{item.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Edit Review</button>
              {!saved ? (
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : '💾 Save to Dashboard'}
                </button>
              ) : (
                <Link href="/dashboard" className="btn-primary flex-1 text-center">✓ Saved — Go to Dashboard</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
