"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, ArrowLeft, Zap } from "lucide-react";

const FREE_FEATURES = [
  "5 responses/month",
  "Template-based responses",
  "All business types",
  "All 5 tone options",
  "Copy & paste ready",
];

const PRO_FEATURES = [
  "Unlimited responses",
  "AI-powered (Claude)",
  "Advanced tone fine-tuning",
  "Full response history",
  "Multi-platform formatting (Google, Yelp, TripAdvisor)",
  "Brand voice training",
  "Priority support",
];

const BUSINESS_FEATURES = [
  "Everything in Pro",
  "Team accounts (up to 10 users)",
  "Response approval workflow",
  "Analytics dashboard",
  "API access",
  "White-label options",
  "Dedicated account manager",
];

export default function PricingPage() {
  const [loadingPro, setLoadingPro] = useState(false);
  const [loadingBusiness, setLoadingBusiness] = useState(false);
  const [proError, setProError] = useState<string | null>(null);

  const handleProCheckout = async () => {
    setLoadingPro(true);
    setProError(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (data.error) {
        if (res.status === 503) {
          setProError("coming_soon");
        } else {
          setProError(data.error);
        }
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setProError("Something went wrong. Please try again.");
    } finally {
      setLoadingPro(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft size={18} className="text-gray-500" />
            <span className="text-2xl font-bold" style={{ color: "#1e3a5f" }}>ReviewReply</span>
          </Link>
          <Link
            href="/respond"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "#f59e0b" }}
          >
            Try Free
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-14">
          <h1 className="text-4xl font-extrabold mb-4" style={{ color: "#1e3a5f" }}>
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Start free. Upgrade when you need more power. No surprise charges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Free */}
          <div className="bg-white rounded-2xl p-8 border-2 border-gray-100 shadow-sm">
            <div className="mb-2 text-lg font-bold" style={{ color: "#1e3a5f" }}>Free</div>
            <div className="mb-6">
              <span className="text-4xl font-extrabold" style={{ color: "#1e3a5f" }}>$0</span>
              <span className="text-gray-500">/month</span>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Perfect for small business owners getting started with review management.
            </p>
            <ul className="space-y-3 mb-8">
              {FREE_FEATURES.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle size={16} style={{ color: "#f59e0b" }} />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/respond"
              className="block text-center py-3 rounded-xl font-semibold text-sm border-2 hover:bg-gray-50 transition-colors"
              style={{ borderColor: "#1e3a5f", color: "#1e3a5f" }}
            >
              Get Started Free
            </Link>
          </div>

          {/* Pro */}
          <div
            className="rounded-2xl p-8 border-2 shadow-xl"
            style={{ borderColor: "#f59e0b", backgroundColor: "#fffbeb" }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="text-lg font-bold" style={{ color: "#1e3a5f" }}>Pro</div>
              <span
                className="text-xs font-bold px-3 py-1 rounded-full"
                style={{ backgroundColor: "#f59e0b", color: "#1e3a5f" }}
              >
                MOST POPULAR
              </span>
            </div>
            <div className="mb-6">
              <span className="text-4xl font-extrabold" style={{ color: "#1e3a5f" }}>$14.99</span>
              <span className="text-gray-500">/month</span>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              For business owners who respond to reviews regularly and want unlimited power.
            </p>
            <ul className="space-y-3 mb-8">
              {PRO_FEATURES.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle size={16} style={{ color: "#f59e0b" }} />
                  {f}
                </li>
              ))}
            </ul>

            {proError === "coming_soon" ? (
              <div className="text-center">
                <div
                  className="py-3 rounded-xl font-semibold text-sm mb-2 opacity-60 cursor-not-allowed"
                  style={{ backgroundColor: "#f59e0b", color: "#1e3a5f" }}
                >
                  Coming Soon
                </div>
                <p className="text-xs text-gray-500">
                  Stripe payments are not configured yet. Check back soon!
                </p>
              </div>
            ) : (
              <>
                <button
                  onClick={handleProCheckout}
                  disabled={loadingPro}
                  className="w-full py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#f59e0b", color: "#1e3a5f" }}
                >
                  {loadingPro ? (
                    <>
                      <Zap size={16} className="animate-pulse" />
                      Redirecting...
                    </>
                  ) : (
                    "Start Pro — $14.99/mo"
                  )}
                </button>
                {proError && proError !== "coming_soon" && (
                  <p className="text-xs text-red-600 mt-2 text-center">{proError}</p>
                )}
              </>
            )}
          </div>

          {/* Business */}
          <div className="bg-white rounded-2xl p-8 border-2 border-gray-100 shadow-sm">
            <div className="mb-2 text-lg font-bold" style={{ color: "#1e3a5f" }}>Business</div>
            <div className="mb-6">
              <span className="text-4xl font-extrabold" style={{ color: "#1e3a5f" }}>$39.99</span>
              <span className="text-gray-500">/month</span>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              For agencies and multi-location businesses managing reviews at scale.
            </p>
            <ul className="space-y-3 mb-8">
              {BUSINESS_FEATURES.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle size={16} style={{ color: "#f59e0b" }} />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setLoadingBusiness(true)}
              disabled={loadingBusiness}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white hover:opacity-90 transition-opacity disabled:opacity-60"
              style={{ backgroundColor: "#1e3a5f" }}
            >
              {loadingBusiness ? "Loading..." : "Contact Us"}
            </button>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-center mb-10" style={{ color: "#1e3a5f" }}>
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <FAQ
              q="Can I cancel anytime?"
              a="Yes. Cancel anytime from your account settings. You will retain access through the end of your billing period."
            />
            <FAQ
              q="What counts as a response?"
              a="Each time you click Generate Response, it counts as one use. Regenerating variations of the same response does not count."
            />
            <FAQ
              q="What platforms can I post responses to?"
              a="ReviewReply generates copy-paste text. You can post it to Google, Yelp, TripAdvisor, Facebook, or any review platform."
            />
            <FAQ
              q="Is there a free trial for Pro?"
              a="The free plan gives you 5 responses per month indefinitely. Upgrade to Pro when you need unlimited access."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FAQ({ q, a }: { q: string; a: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="font-semibold text-sm mb-2" style={{ color: "#1e3a5f" }}>
        {q}
      </h3>
      <p className="text-sm text-gray-600">{a}</p>
    </div>
  );
}
