'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import type { Review } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';

export default function ReviewDetailPage() {
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth/login'); return; }
      const { data } = await supabase.from('reviews').select('*').eq('id', params.id).eq('user_id', user.id).single();
      if (!data) { router.push('/dashboard'); return; }
      setReview(data);
      setLoading(false);
    }
    load();
  }, [params.id, router, supabase]);

  const markAsPosted = async () => {
    if (!review) return;
    await supabase.from('reviews').update({ response_posted: true }).eq('id', review.id);
    setReview({ ...review, response_posted: true });
  };

  if (loading || !review) return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">Loading...</div></div>;

  const analysis = review.analysis as unknown as { sentiment: string; sentimentScore: number; urgency: string; tone: string; complaints: { category: string; severity: string; detail: string }[]; praises: string[]; customerType: string } | null;
  const response = review.response as unknown as { response: string; tone: string; wordCount: number; actionItems: { priority: string; department: string; action: string; deadline: string }[]; alternativeResponses: { tone: string; response: string }[] } | null;

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold"><span className="gradient-text">ReviewReply</span></Link>
          <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition">← Dashboard</Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Review header */}
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="font-semibold">{review.reviewer_name || 'Anonymous'}</span>
              <span className="text-yellow-400">{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</span>
              <span className="text-xs text-slate-500">{review.platform}</span>
            </div>
            <div className="flex items-center gap-2">
              {analysis && (
                <>
                  <span className={`tone-badge text-xs ${
                    analysis.sentiment === 'negative' ? 'bg-red-900/50 text-red-300' :
                    analysis.sentiment === 'positive' ? 'bg-green-900/50 text-green-300' :
                    'bg-yellow-900/50 text-yellow-300'
                  }`}>{analysis.sentiment} ({analysis.sentimentScore})</span>
                  <span className={`tone-badge text-xs ${
                    analysis.urgency === 'critical' ? 'bg-red-900/50 text-red-300' :
                    analysis.urgency === 'high' ? 'bg-orange-900/50 text-orange-300' :
                    'bg-yellow-900/50 text-yellow-300'
                  }`}>{analysis.urgency} urgency</span>
                </>
              )}
            </div>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{review.review_text}</p>
          {analysis && analysis.complaints.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-700">
              <h4 className="text-xs font-semibold text-slate-400 uppercase mb-2">Detected Issues</h4>
              <div className="grid grid-cols-2 gap-2">
                {analysis.complaints.map((c, i) => (
                  <div key={i} className="bg-slate-800/50 rounded p-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium">{c.category}</span>
                      <span className={`tone-badge text-xs ${c.severity === 'severe' ? 'bg-red-900/50 text-red-300' : c.severity === 'moderate' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-slate-700 text-slate-300'}`}>{c.severity}</span>
                    </div>
                    <p className="text-xs text-slate-400 italic">&ldquo;{c.detail}&rdquo;</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Response */}
        {response && (
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Your Response</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">{response.tone} · {response.wordCount} words</span>
                <button onClick={() => navigator.clipboard.writeText(response.response)} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition">📋 Copy</button>
              </div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-sm text-slate-200 whitespace-pre-line leading-relaxed">
              {response.response}
            </div>
            <div className="mt-4 flex items-center justify-between">
              {!review.response_posted ? (
                <button onClick={markAsPosted} className="btn-primary text-sm !py-2 !px-4">✓ Mark as Posted</button>
              ) : (
                <span className="tone-badge bg-green-900/50 text-green-300">✓ Response Posted</span>
              )}
            </div>
          </div>
        )}

        {/* Alternative responses */}
        {response && response.alternativeResponses.length > 0 && (
          <div className="card mb-6">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Alternative Tones</h3>
            <div className="space-y-3">
              {response.alternativeResponses.map((alt, i) => (
                <div key={i} className="bg-slate-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="tone-badge bg-indigo-900/50 text-indigo-300 text-xs">{alt.tone}</span>
                    <button onClick={() => navigator.clipboard.writeText(alt.response)} className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded transition">📋</button>
                  </div>
                  <p className="text-sm text-slate-300 whitespace-pre-line">{alt.response}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action items */}
        {response && response.actionItems.length > 0 && (
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">⚡ Action Items</h3>
            <div className="space-y-2">
              {response.actionItems.map((item, i) => (
                <div key={i} className="flex items-start gap-3 bg-slate-800/50 rounded-lg p-3">
                  <span className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${
                    item.priority === 'high' ? 'bg-red-400' : item.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{item.department}</span>
                      <span className="text-xs text-slate-500">⏱ {item.deadline}</span>
                    </div>
                    <p className="text-sm text-slate-300">{item.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
