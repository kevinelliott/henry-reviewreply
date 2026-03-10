'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import type { Review } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function AnalyticsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth/login'); return; }
      const { data } = await supabase.from('reviews').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (data) setReviews(data);
      setLoading(false);
    }
    load();
  }, [router, supabase]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">Loading...</div></div>;

  // Compute analytics
  const total = reviews.length;
  const negative = reviews.filter(r => r.stars <= 2).length;
  const positive = reviews.filter(r => r.stars >= 4).length;
  const neutral = total - negative - positive;
  const responded = reviews.filter(r => r.response_posted).length;
  const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0;

  // Complaint frequency
  const complaintCounts: Record<string, number> = {};
  reviews.forEach(r => {
    const analysis = r.analysis as unknown as { complaints?: { category: string }[] } | null;
    if (analysis?.complaints) {
      analysis.complaints.forEach(c => {
        complaintCounts[c.category] = (complaintCounts[c.category] || 0) + 1;
      });
    }
  });
  const topComplaints = Object.entries(complaintCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxComplaintCount = topComplaints.length > 0 ? topComplaints[0][1] : 1;

  // Star distribution
  const starDist = [1,2,3,4,5].map(s => reviews.filter(r => r.stars === s).length);
  const maxStarCount = Math.max(...starDist, 1);

  // Platform distribution
  const platforms: Record<string, number> = {};
  reviews.forEach(r => { platforms[r.platform] = (platforms[r.platform] || 0) + 1; });

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold"><span className="gradient-text">ReviewReply</span></Link>
          <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition">Dashboard</Link>
          <Link href="/dashboard/analytics" className="text-sm text-white font-medium">Analytics</Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-8">Analytics</h1>

        {/* Overview cards */}
        <div className="grid grid-cols-5 gap-4 mb-8">
          <div className="card !py-4 text-center">
            <div className="text-2xl font-bold">{total}</div>
            <div className="text-xs text-slate-400">Total</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-2xl font-bold text-green-400">{positive}</div>
            <div className="text-xs text-slate-400">Positive</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-2xl font-bold text-yellow-400">{neutral}</div>
            <div className="text-xs text-slate-400">Neutral</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-2xl font-bold text-red-400">{negative}</div>
            <div className="text-xs text-slate-400">Negative</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-2xl font-bold text-cyan-400">{responseRate}%</div>
            <div className="text-xs text-slate-400">Response Rate</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Star distribution */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Star Distribution</h3>
            <div className="space-y-3">
              {[5,4,3,2,1].map(star => (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-sm text-yellow-400 w-12">{star} ★</span>
                  <div className="flex-1 h-6 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{
                      width: `${(starDist[star-1] / maxStarCount) * 100}%`,
                      background: star >= 4 ? '#34d399' : star === 3 ? '#fbbf24' : '#f87171',
                    }} />
                  </div>
                  <span className="text-sm text-slate-400 w-8 text-right">{starDist[star-1]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top complaints */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Top Complaint Categories</h3>
            {topComplaints.length > 0 ? (
              <div className="space-y-3">
                {topComplaints.map(([category, count]) => (
                  <div key={category} className="flex items-center gap-3">
                    <span className="text-sm w-32 truncate">{category}</span>
                    <div className="flex-1 h-6 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500/60 rounded-full transition-all" style={{ width: `${(count / maxComplaintCount) * 100}%` }} />
                    </div>
                    <span className="text-sm text-slate-400 w-8 text-right">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No complaints detected yet!</p>
            )}
          </div>

          {/* Platform breakdown */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Reviews by Platform</h3>
            <div className="space-y-2">
              {Object.entries(platforms).map(([platform, count]) => (
                <div key={platform} className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3">
                  <span className="text-sm font-medium">{platform}</span>
                  <span className="text-sm text-slate-400">{count} review{count !== 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Response rate insight */}
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Response Insights</h3>
            <div className="space-y-4">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <div className="text-3xl font-bold text-center mb-2">{responseRate}%</div>
                <div className="text-sm text-slate-400 text-center">Response rate</div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div className="bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full h-3 transition-all" style={{ width: `${responseRate}%` }} />
                </div>
              </div>
              <div className="text-sm text-slate-400">
                {responseRate < 50 && <p>⚠️ Your response rate is below 50%. Responding to reviews—especially negative ones—can increase customer trust by 45%.</p>}
                {responseRate >= 50 && responseRate < 80 && <p>📈 Good response rate! Aim for 80%+ to maximize your reputation benefit.</p>}
                {responseRate >= 80 && <p>🌟 Excellent response rate! You&apos;re among the top 10% of businesses on review platforms.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
