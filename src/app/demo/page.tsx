'use client';
import Link from 'next/link';
import { useState } from 'react';
import { analyzeReview, generateResponse, DEMO_REVIEWS, type ReviewAnalysis, type GeneratedResponse } from '@/lib/review-engine';

export default function DemoPage() {
  const [selectedDemo, setSelectedDemo] = useState<number | null>(null);
  const [customReview, setCustomReview] = useState('');
  const [customStars, setCustomStars] = useState(2);
  const [customBizType, setCustomBizType] = useState('restaurant');
  const [result, setResult] = useState<{ analysis: ReviewAnalysis; response: GeneratedResponse } | null>(null);
  const [activeTab, setActiveTab] = useState<'response' | 'analysis' | 'actions' | 'alternatives'>('response');
  const [isProcessing, setIsProcessing] = useState(false);

  const processReview = (text: string, stars: number, bizType: string, reviewerName?: string) => {
    setIsProcessing(true);
    setTimeout(() => {
      const analysis = analyzeReview(text, stars);
      const response = generateResponse(text, analysis, bizType, 'The Management Team', reviewerName);
      setResult({ analysis, response });
      setIsProcessing(false);
    }, 600);
  };

  const handleDemoClick = (index: number) => {
    setSelectedDemo(index);
    setCustomReview('');
    const demo = DEMO_REVIEWS[index];
    processReview(demo.text, demo.stars, demo.businessType, demo.reviewerName.split(' ')[0]);
  };

  const handleCustomSubmit = () => {
    if (!customReview.trim()) return;
    setSelectedDemo(null);
    processReview(customReview, customStars, customBizType);
  };

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <Link href="/" className="text-xl font-bold">
          <span className="gradient-text">ReviewReply</span>
        </Link>
        <Link href="/auth/signup" className="btn-primary text-sm !py-2 !px-4">Start Free →</Link>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold mb-2 text-center">Interactive Demo</h1>
        <p className="text-slate-400 text-center mb-10">Try with sample reviews or paste your own</p>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left: Input */}
          <div className="lg:col-span-2 space-y-4">
            {/* Sample reviews */}
            <div className="card">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Sample Reviews</h3>
              <div className="space-y-2">
                {DEMO_REVIEWS.map((demo, i) => (
                  <button
                    key={i}
                    onClick={() => handleDemoClick(i)}
                    className={`w-full text-left p-3 rounded-lg text-sm transition ${
                      selectedDemo === i ? 'bg-cyan-900/30 border border-cyan-500/30' : 'bg-slate-800/50 hover:bg-slate-700/50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{demo.reviewerName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">{demo.platform}</span>
                        <span className="text-yellow-400 text-xs">{'★'.repeat(demo.stars)}{'☆'.repeat(5 - demo.stars)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{demo.text}</p>
                    <span className="text-xs text-slate-600 mt-1 inline-block">{demo.businessType} · {demo.date}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom input */}
            <div className="card">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Or paste your own</h3>
              <textarea
                value={customReview}
                onChange={(e) => setCustomReview(e.target.value)}
                className="w-full h-32 bg-slate-900/50 border border-slate-600 rounded-lg p-3 text-sm text-slate-200 resize-none focus:outline-none focus:border-cyan-500 mb-3"
                placeholder="Paste a real review here..."
              />
              <div className="flex gap-3 mb-3">
                <div className="flex-1">
                  <label className="text-xs text-slate-500 block mb-1">Stars</label>
                  <select value={customStars} onChange={(e) => setCustomStars(Number(e.target.value))} className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm">
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-slate-500 block mb-1">Business Type</label>
                  <select value={customBizType} onChange={(e) => setCustomBizType(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm">
                    {['restaurant','hotel','salon','dentist','default'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={handleCustomSubmit} disabled={!customReview.trim() || isProcessing} className="btn-primary w-full">
                {isProcessing ? 'Analyzing...' : 'Analyze & Generate →'}
              </button>
            </div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-3">
            {result ? (
              <div className="space-y-4">
                {/* Analysis summary bar */}
                <div className="card !py-3 flex items-center gap-4 flex-wrap">
                  <span className={`tone-badge ${
                    result.analysis.sentiment === 'negative' ? 'bg-red-900/50 text-red-300' :
                    result.analysis.sentiment === 'positive' ? 'bg-green-900/50 text-green-300' :
                    'bg-yellow-900/50 text-yellow-300'
                  }`}>
                    {result.analysis.sentiment.toUpperCase()} ({result.analysis.sentimentScore})
                  </span>
                  <span className={`tone-badge ${
                    result.analysis.urgency === 'critical' ? 'bg-red-900/50 text-red-300' :
                    result.analysis.urgency === 'high' ? 'bg-orange-900/50 text-orange-300' :
                    result.analysis.urgency === 'medium' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-slate-700 text-slate-300'
                  }`}>
                    {result.analysis.urgency} urgency
                  </span>
                  <span className="tone-badge bg-slate-700 text-slate-300">
                    Tone: {result.analysis.tone}
                  </span>
                  {result.analysis.customerType !== 'unknown' && (
                    <span className="tone-badge bg-indigo-900/50 text-indigo-300">
                      {result.analysis.customerType}
                    </span>
                  )}
                  <span className="text-xs text-slate-500 ml-auto">
                    {result.analysis.complaints.length} complaint{result.analysis.complaints.length !== 1 ? 's' : ''} found
                  </span>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1">
                  {(['response', 'analysis', 'actions', 'alternatives'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition ${
                        activeTab === tab ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab === 'response' ? '✍️ Response' : tab === 'analysis' ? '🔍 Analysis' : tab === 'actions' ? '📋 Actions' : '🎨 Alt. Tones'}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="card min-h-[300px]">
                  {activeTab === 'response' && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs text-slate-500">
                          Tone: <span className="text-cyan-400">{result.response.tone}</span> · {result.response.wordCount} words
                        </div>
                        <button
                          onClick={() => navigator.clipboard.writeText(result.response.response)}
                          className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition"
                        >
                          📋 Copy
                        </button>
                      </div>
                      <div className="bg-slate-900/50 rounded-lg p-4 text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                        {result.response.response}
                      </div>
                    </div>
                  )}

                  {activeTab === 'analysis' && (
                    <div className="space-y-6">
                      {/* Sentiment gauge */}
                      <div>
                        <h4 className="text-sm font-semibold text-slate-400 mb-2">Sentiment Score</h4>
                        <div className="relative h-6 bg-slate-800 rounded-full overflow-hidden">
                          <div className="absolute inset-0 flex">
                            <div className="flex-1 bg-gradient-to-r from-red-900/30 to-red-700/10" />
                            <div className="flex-1 bg-gradient-to-r from-yellow-700/10 to-yellow-700/10" />
                            <div className="flex-1 bg-gradient-to-r from-green-700/10 to-green-900/30" />
                          </div>
                          <div
                            className="absolute top-0 h-full w-1 bg-white rounded"
                            style={{ left: `${((result.analysis.sentimentScore + 100) / 200) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                          <span>-100 (Very Negative)</span>
                          <span>0 (Neutral)</span>
                          <span>+100 (Very Positive)</span>
                        </div>
                      </div>

                      {/* Complaints */}
                      {result.analysis.complaints.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-400 mb-2">Detected Complaints</h4>
                          <div className="space-y-2">
                            {result.analysis.complaints.map((c, i) => (
                              <div key={i} className="bg-slate-800/50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium">{c.category}</span>
                                  <span className={`tone-badge text-xs ${
                                    c.severity === 'severe' ? 'bg-red-900/50 text-red-300' :
                                    c.severity === 'moderate' ? 'bg-yellow-900/50 text-yellow-300' :
                                    'bg-slate-700 text-slate-300'
                                  }`}>{c.severity}</span>
                                </div>
                                <p className="text-xs text-slate-400 italic">&ldquo;{c.detail}&rdquo;</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Praises */}
                      {result.analysis.praises.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-400 mb-2">Detected Praises</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.analysis.praises.map((p, i) => (
                              <span key={i} className="tone-badge bg-green-900/30 text-green-300 text-xs">&ldquo;{p}&rdquo;</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Key phrases */}
                      {result.analysis.keyPhrases.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-400 mb-2">Key Phrases</h4>
                          <div className="space-y-1">
                            {result.analysis.keyPhrases.map((phrase, i) => (
                              <p key={i} className="text-xs text-slate-300 bg-slate-800/50 rounded px-3 py-2">{phrase}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'actions' && (
                    <div>
                      {result.response.actionItems.length > 0 ? (
                        <div className="space-y-3">
                          <p className="text-sm text-slate-400 mb-4">Internal action items generated from the review analysis. Share these with your team — don&apos;t just respond, actually fix the problem.</p>
                          {result.response.actionItems.map((item, i) => (
                            <div key={i} className="bg-slate-800/50 rounded-lg p-4">
                              <div className="flex items-center gap-3 mb-2">
                                <span className={`w-3 h-3 rounded-full flex-shrink-0 ${
                                  item.priority === 'high' ? 'bg-red-400' : item.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                                }`} />
                                <span className="text-sm font-medium">{item.department}</span>
                                <span className={`tone-badge text-xs ${
                                  item.priority === 'high' ? 'bg-red-900/50 text-red-300' :
                                  item.priority === 'medium' ? 'bg-yellow-900/50 text-yellow-300' :
                                  'bg-green-900/50 text-green-300'
                                }`}>{item.priority} priority</span>
                                <span className="text-xs text-slate-500 ml-auto">⏱ {item.deadline}</span>
                              </div>
                              <p className="text-sm text-slate-300">{item.action}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-slate-500 py-12">
                          <div className="text-4xl mb-2">✨</div>
                          <p>No action items needed — this is a positive review!</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'alternatives' && (
                    <div>
                      {result.response.alternativeResponses.length > 0 ? (
                        <div className="space-y-4">
                          <p className="text-sm text-slate-400 mb-4">Same review, different approach. Pick the tone that fits your brand.</p>
                          {result.response.alternativeResponses.map((alt, i) => (
                            <div key={i} className="bg-slate-800/50 rounded-lg p-4">
                              <div className="flex items-center justify-between mb-2">
                                <span className="tone-badge bg-indigo-900/50 text-indigo-300 text-xs">{alt.tone}</span>
                                <button
                                  onClick={() => navigator.clipboard.writeText(alt.response)}
                                  className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded transition"
                                >
                                  📋 Copy
                                </button>
                              </div>
                              <p className="text-sm text-slate-200 whitespace-pre-line">{alt.response}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-slate-500 py-12">
                          <p>Alternative tones available on Pro plan</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* CTA */}
                <div className="card text-center !bg-gradient-to-r !from-cyan-900/20 !to-indigo-900/20 !border-cyan-500/20">
                  <p className="text-sm text-slate-300 mb-3">Like what you see? Get 50 responses/month with full analysis.</p>
                  <Link href="/auth/signup" className="btn-primary text-sm !py-2 !px-6">Start Free Trial — $19/mo →</Link>
                </div>
              </div>
            ) : (
              <div className="card min-h-[400px] flex items-center justify-center text-center">
                <div>
                  <div className="text-6xl mb-4">👈</div>
                  <h3 className="text-xl font-bold mb-2">Select a review to analyze</h3>
                  <p className="text-slate-400 text-sm">Pick a sample review or paste your own to see ReviewReply in action</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
