'use client';
import Link from 'next/link';
import { useState } from 'react';
import { analyzeReview, generateResponse, DEMO_REVIEWS } from '@/lib/review-engine';

export default function LandingPage() {
  const [demoReview, setDemoReview] = useState(DEMO_REVIEWS[0].text);
  const [demoResult, setDemoResult] = useState<{ analysis: ReturnType<typeof analyzeReview>; response: ReturnType<typeof generateResponse> } | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleDemo = () => {
    setProcessing(true);
    setTimeout(() => {
      const analysis = analyzeReview(demoReview, 1);
      const response = generateResponse(demoReview, analysis, 'restaurant', 'The Management Team', 'Sarah');
      setDemoResult({ analysis, response });
      setProcessing(false);
    }, 800);
  };

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="text-xl font-bold">
          <span className="gradient-text">ReviewReply</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/demo" className="text-sm text-slate-400 hover:text-white transition">Live Demo</Link>
          <Link href="#pricing" className="text-sm text-slate-400 hover:text-white transition">Pricing</Link>
          <Link href="/auth/login" className="text-sm text-slate-400 hover:text-white transition">Log In</Link>
          <Link href="/auth/signup" className="btn-primary text-sm !py-2 !px-4">Start Free →</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-block px-4 py-1 rounded-full text-xs font-medium mb-6" style={{ background: 'rgba(34,211,238,0.1)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.2)' }}>
          🛡️ Trusted by 200+ local businesses
        </div>
        <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
          Turn negative reviews into<br />
          <span className="gradient-text">loyal customers</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
          AI-powered responses that sound human, save hours, and protect your reputation.
          Paste a review. Get a professional response in seconds. Not months.
        </p>
        <div className="flex items-center justify-center gap-4 mb-12">
          <Link href="/auth/signup" className="btn-primary text-lg !py-3 !px-8">Start Free Trial →</Link>
          <Link href="/demo" className="btn-secondary text-lg !py-3 !px-8">Try Demo</Link>
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-8 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400">★★★★★</span>
            <span>4.9/5 avg response quality</span>
          </div>
          <div>•</div>
          <div>12,000+ responses generated</div>
          <div>•</div>
          <div>3.2 min avg time saved per review</div>
        </div>
      </section>

      {/* Live Demo Section */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-2">See it in action</h2>
        <p className="text-slate-400 text-center mb-10">Paste any review and watch ReviewReply analyze it instantly</p>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm text-slate-400 uppercase tracking-wider">Review Input</h3>
              <div className="flex gap-2">
                {DEMO_REVIEWS.slice(0, 3).map((r, i) => (
                  <button
                    key={i}
                    onClick={() => { setDemoReview(r.text); setDemoResult(null); }}
                    className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 transition"
                  >
                    {r.stars}★ {r.businessType}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={demoReview}
              onChange={(e) => { setDemoReview(e.target.value); setDemoResult(null); }}
              className="w-full h-48 bg-slate-900/50 border border-slate-600 rounded-lg p-4 text-sm text-slate-200 resize-none focus:outline-none focus:border-cyan-500"
              placeholder="Paste a review here..."
            />
            <button onClick={handleDemo} disabled={processing} className="btn-primary w-full mt-4">
              {processing ? 'Analyzing...' : 'Generate Response →'}
            </button>
          </div>

          <div className="card">
            <h3 className="font-semibold text-sm text-slate-400 uppercase tracking-wider mb-4">AI Response</h3>
            {demoResult ? (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`tone-badge ${
                    demoResult.analysis.sentiment === 'negative' ? 'bg-red-900/50 text-red-300' :
                    demoResult.analysis.sentiment === 'positive' ? 'bg-green-900/50 text-green-300' :
                    'bg-yellow-900/50 text-yellow-300'
                  }`}>
                    {demoResult.analysis.sentiment.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-500">Score: {demoResult.analysis.sentimentScore}</span>
                  <span className={`tone-badge ${
                    demoResult.analysis.urgency === 'critical' ? 'bg-red-900/50 text-red-300' :
                    demoResult.analysis.urgency === 'high' ? 'bg-orange-900/50 text-orange-300' :
                    'bg-slate-700 text-slate-300'
                  }`}>
                    {demoResult.analysis.urgency} urgency
                  </span>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-4 text-sm text-slate-200 whitespace-pre-line max-h-64 overflow-y-auto">
                  {demoResult.response.response}
                </div>
                {demoResult.response.actionItems.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-600">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase mb-2">⚡ Internal Action Items</h4>
                    {demoResult.response.actionItems.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-300 mb-2">
                        <span className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                          item.priority === 'high' ? 'bg-red-400' : item.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                        }`} />
                        <span><strong>{item.department}:</strong> {item.action} <span className="text-slate-500">({item.deadline})</span></span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                ← Click &ldquo;Generate Response&rdquo; to see the magic
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Problem/Solution */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card text-center">
            <div className="text-4xl mb-4">⏰</div>
            <h3 className="text-xl font-bold mb-2">15 min per review</h3>
            <p className="text-slate-400 text-sm">That&apos;s how long it takes to craft a thoughtful, professional response. With 10 reviews a week, that&apos;s 13 hours/month wasted.</p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-4">💸</div>
            <h3 className="text-xl font-bold mb-2">$30K lost per bad review</h3>
            <p className="text-slate-400 text-sm">Harvard Business School found that a one-star increase in Yelp rating leads to 5-9% more revenue. Bad reviews are expensive.</p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-bold mb-2">30 seconds with ReviewReply</h3>
            <p className="text-slate-400 text-sm">Paste. Click. Copy. A professional, empathetic, brand-consistent response — plus internal action items so the problem actually gets fixed.</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: '1', title: 'Paste the review', desc: 'Copy any review from Google, Yelp, TripAdvisor, or anywhere else' },
            { step: '2', title: 'AI analyzes it', desc: 'Sentiment, complaints, tone, urgency — broken down in seconds' },
            { step: '3', title: 'Get your response', desc: 'Professional, empathetic, and tailored to your business type' },
            { step: '4', title: 'Post + act on it', desc: 'Copy the response and follow the internal action items' },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4" style={{ background: 'linear-gradient(135deg, #22d3ee, #818cf8)' }}>
                {item.step}
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Not just a response generator</h2>
        <p className="text-slate-400 text-center mb-12">ReviewReply analyzes, responds, and helps you actually fix the problems</p>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { icon: '🔍', title: 'Sentiment Analysis', desc: 'Scores every review from -100 to +100. Identifies specific complaints, praises, tone, and urgency level.' },
            { icon: '🎯', title: 'Complaint Extraction', desc: 'Automatically categorizes issues: wait time, food quality, staff attitude, cleanliness, pricing, and more.' },
            { icon: '✍️', title: 'Multiple Response Tones', desc: 'Get empathetic, concise, or personal responses. Choose the tone that matches your brand.' },
            { icon: '📋', title: 'Internal Action Items', desc: 'Every response comes with prioritized, department-specific action items with deadlines.' },
            { icon: '🏪', title: 'Business Type Aware', desc: 'Responses are tailored for restaurants, hotels, salons, dentists, and more — not generic.' },
            { icon: '🔗', title: 'Webhook Integration', desc: 'Fire a webhook on every response for Slack notifications, CRM updates, or custom workflows.' },
          ].map((feature) => (
            <div key={feature.title} className="card flex gap-4">
              <div className="text-2xl flex-shrink-0">{feature.icon}</div>
              <div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-slate-400">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Why pay 15x more?</h2>
        <p className="text-slate-400 text-center mb-10">Enterprise tools charge enterprise prices. You&apos;re a local business.</p>
        <div className="card overflow-hidden !p-0">
          <div className="grid grid-cols-4 text-sm font-semibold text-slate-400 p-4 border-b border-slate-600">
            <div>Feature</div>
            <div className="text-center">ReviewReply</div>
            <div className="text-center">Birdeye</div>
            <div className="text-center">Podium</div>
          </div>
          {[
            { feature: 'AI Response Generation', us: '✅', b: '✅', p: '✅' },
            { feature: 'Sentiment Analysis', us: '✅', b: '✅', p: '❌' },
            { feature: 'Internal Action Items', us: '✅', b: '❌', p: '❌' },
            { feature: 'Multiple Response Tones', us: '✅', b: '❌', p: '❌' },
            { feature: 'Complaint Categorization', us: '✅', b: 'Basic', p: '❌' },
            { feature: 'Webhook Integration', us: '✅', b: '✅', p: '✅' },
            { feature: 'No Contract Required', us: '✅', b: '❌', p: '❌' },
            { feature: 'Price', us: '$19/mo', b: '$299/mo', p: '$399/mo' },
          ].map((row, i) => (
            <div key={i} className={`grid grid-cols-4 text-sm p-4 ${i % 2 === 0 ? 'bg-slate-800/30' : ''}`}>
              <div className="text-slate-300">{row.feature}</div>
              <div className="text-center text-cyan-400 font-medium">{row.us}</div>
              <div className="text-center text-slate-400">{row.b}</div>
              <div className="text-center text-slate-400">{row.p}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Business Types */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Built for your business</h2>
        <p className="text-slate-400 text-center mb-10">Industry-specific responses that sound like you, not a robot</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { icon: '🍽️', name: 'Restaurants', count: '12 complaint types' },
            { icon: '🏨', name: 'Hotels', count: '10 complaint types' },
            { icon: '💇', name: 'Salons', count: '8 complaint types' },
            { icon: '🦷', name: 'Dentists', count: '9 complaint types' },
            { icon: '🏪', name: 'Retail', count: '7 complaint types' },
          ].map((biz) => (
            <div key={biz.name} className="card text-center !p-4">
              <div className="text-3xl mb-2">{biz.icon}</div>
              <div className="font-semibold text-sm">{biz.name}</div>
              <div className="text-xs text-slate-500 mt-1">{biz.count}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
        <p className="text-slate-400 text-center mb-10">Start free. Upgrade when you&apos;re ready.</p>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="card text-center">
            <h3 className="text-lg font-bold mb-1">Free</h3>
            <div className="text-3xl font-bold mb-1">$0</div>
            <div className="text-sm text-slate-400 mb-6">5 responses/month</div>
            <ul className="text-sm text-slate-300 space-y-2 mb-6 text-left">
              <li>✅ Sentiment analysis</li>
              <li>✅ 1 response tone</li>
              <li>✅ Basic action items</li>
              <li>❌ Response history</li>
              <li>❌ Webhook integration</li>
            </ul>
            <Link href="/auth/signup" className="btn-secondary w-full block text-center">Get Started</Link>
          </div>
          <div className="card text-center relative" style={{ border: '2px solid #22d3ee' }}>
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold" style={{ background: 'linear-gradient(135deg, #22d3ee, #818cf8)' }}>
              MOST POPULAR
            </div>
            <h3 className="text-lg font-bold mb-1">Pro</h3>
            <div className="text-3xl font-bold mb-1">$19<span className="text-lg text-slate-400">/mo</span></div>
            <div className="text-sm text-slate-400 mb-6">50 responses/month</div>
            <ul className="text-sm text-slate-300 space-y-2 mb-6 text-left">
              <li>✅ Everything in Free</li>
              <li>✅ 3 response tones</li>
              <li>✅ Full action items</li>
              <li>✅ Response history</li>
              <li>✅ Webhook integration</li>
            </ul>
            <Link href="/auth/signup" className="btn-primary w-full block text-center">Start Free Trial</Link>
          </div>
          <div className="card text-center">
            <h3 className="text-lg font-bold mb-1">Business</h3>
            <div className="text-3xl font-bold mb-1">$39<span className="text-lg text-slate-400">/mo</span></div>
            <div className="text-sm text-slate-400 mb-6">Unlimited responses</div>
            <ul className="text-sm text-slate-300 space-y-2 mb-6 text-left">
              <li>✅ Everything in Pro</li>
              <li>✅ Multi-location support</li>
              <li>✅ Team members</li>
              <li>✅ Analytics dashboard</li>
              <li>✅ Priority support</li>
            </ul>
            <Link href="/auth/signup" className="btn-secondary w-full block text-center">Start Free Trial</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold mb-4">Stop losing customers to bad review responses</h2>
        <p className="text-slate-400 text-lg mb-8">Join 200+ businesses using ReviewReply to protect their reputation and win back customers.</p>
        <Link href="/auth/signup" className="btn-primary text-lg !py-4 !px-10">Start Your Free Trial →</Link>
        <p className="text-sm text-slate-500 mt-4">No credit card required · 14-day free trial · Cancel anytime</p>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-sm text-slate-500">
          <span>© 2026 ReviewReply. All rights reserved.</span>
          <div className="flex gap-6">
            <Link href="/demo" className="hover:text-white transition">Demo</Link>
            <Link href="#pricing" className="hover:text-white transition">Pricing</Link>
            <Link href="/auth/login" className="hover:text-white transition">Log In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
