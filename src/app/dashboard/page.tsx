'use client';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import { analyzeReview, generateResponse, DEMO_REVIEWS } from '@/lib/review-engine';
import type { Review } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const seedDemoData = useCallback(async (userId: string) => {
    const demoData = DEMO_REVIEWS.map((demo) => {
      const analysis = analyzeReview(demo.text, demo.stars);
      const response = generateResponse(demo.text, analysis, demo.businessType, 'The Management Team', demo.reviewerName.split(' ')[0]);
      return {
        user_id: userId,
        platform: demo.platform,
        reviewer_name: demo.reviewerName,
        stars: demo.stars,
        review_text: demo.text,
        review_date: demo.date,
        business_type: demo.businessType,
        analysis: analysis as unknown as Record<string, unknown>,
        response: response as unknown as Record<string, unknown>,
        response_posted: false,
      };
    });
    await supabase.from('reviews').insert(demoData);
    const { data } = await supabase.from('reviews').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (data) setReviews(data);
  }, [supabase]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/auth/login'); return; }
      setUser(user);
      
      const { data: existingReviews } = await supabase.from('reviews').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (existingReviews && existingReviews.length > 0) {
        setReviews(existingReviews);
      } else {
        await seedDemoData(user.id);
      }
      setLoading(false);
    }
    init();
  }, [router, supabase, seedDemoData]);

  const stats = {
    total: reviews.length,
    negative: reviews.filter(r => r.stars <= 2).length,
    responded: reviews.filter(r => r.response_posted).length,
    avgStars: reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1) : '0',
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">Loading...</div></div>;

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold"><span className="gradient-text">ReviewReply</span></Link>
          <Link href="/dashboard" className="text-sm text-white font-medium">Dashboard</Link>
          <Link href="/dashboard/respond" className="text-sm text-slate-400 hover:text-white transition">New Response</Link>
          <Link href="/dashboard/analytics" className="text-sm text-slate-400 hover:text-white transition">Analytics</Link>
          <Link href="/dashboard/settings" className="text-sm text-slate-400 hover:text-white transition">Settings</Link>
        </div>
        <div className="text-sm text-slate-400">{user?.email}</div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-slate-400">Your review response overview</p>
          </div>
          <Link href="/dashboard/respond" className="btn-primary text-sm !py-2 !px-4">+ New Response</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="card !py-4 text-center">
            <div className="text-3xl font-bold">{stats.total}</div>
            <div className="text-xs text-slate-400 mt-1">Total Reviews</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-3xl font-bold text-red-400">{stats.negative}</div>
            <div className="text-xs text-slate-400 mt-1">Need Attention</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-3xl font-bold text-green-400">{stats.responded}</div>
            <div className="text-xs text-slate-400 mt-1">Responded</div>
          </div>
          <div className="card !py-4 text-center">
            <div className="text-3xl font-bold text-yellow-400">{stats.avgStars}★</div>
            <div className="text-xs text-slate-400 mt-1">Avg Rating</div>
          </div>
        </div>

        {/* Reviews list */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Reviews</h2>
          <div className="space-y-3">
            {reviews.map((review) => {
              const analysis = review.analysis as unknown as { sentiment: string; urgency: string; complaints: { category: string }[] } | null;
              return (
                <Link key={review.id} href={`/dashboard/reviews/${review.id}`} className="block bg-slate-800/50 hover:bg-slate-700/50 rounded-lg p-4 transition">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-sm">{review.reviewer_name || 'Anonymous'}</span>
                      <span className="text-yellow-400 text-sm">{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</span>
                      <span className="text-xs text-slate-500">{review.platform}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {analysis && (
                        <span className={`tone-badge text-xs ${
                          analysis.sentiment === 'negative' ? 'bg-red-900/50 text-red-300' :
                          analysis.sentiment === 'positive' ? 'bg-green-900/50 text-green-300' :
                          'bg-yellow-900/50 text-yellow-300'
                        }`}>
                          {analysis.sentiment}
                        </span>
                      )}
                      <span className={`tone-badge text-xs ${review.response_posted ? 'bg-green-900/50 text-green-300' : 'bg-slate-700 text-slate-400'}`}>
                        {review.response_posted ? '✓ Responded' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-2">{review.review_text}</p>
                  {analysis && analysis.complaints && analysis.complaints.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {analysis.complaints.map((c: { category: string }, i: number) => (
                        <span key={i} className="text-xs bg-slate-700/50 text-slate-400 px-2 py-0.5 rounded">{c.category}</span>
                      ))}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
