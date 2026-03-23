"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Copy,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  ArrowLeft,
  Zap,
} from "lucide-react";
import {
  generateResponse,
  type Tone,
  type BusinessType,
  type GenerateResult,
} from "@/lib/response-engine";

interface UsageData {
  month: string;
  count: number;
  responses: Array<{
    id: string;
    reviewSnippet: string;
    responseSnippet: string;
    timestamp: number;
    sentiment: string;
  }>;
}

const FREE_LIMIT = 5;
const STORAGE_KEY = "reviewreply_usage";

function getCurrentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function getUsage(): UsageData {
  if (typeof window === "undefined") return { month: getCurrentMonth(), count: 0, responses: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { month: getCurrentMonth(), count: 0, responses: [] };
    const data: UsageData = JSON.parse(raw);
    if (data.month !== getCurrentMonth()) {
      return { month: getCurrentMonth(), count: 0, responses: [] };
    }
    return data;
  } catch {
    return { month: getCurrentMonth(), count: 0, responses: [] };
  }
}

function saveUsage(data: UsageData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const sentimentColors: Record<string, { bg: string; text: string; label: string }> = {
  positive: { bg: "#dcfce7", text: "#166534", label: "Positive" },
  negative: { bg: "#fee2e2", text: "#991b1b", label: "Negative" },
  mixed: { bg: "#fef9c3", text: "#713f12", label: "Mixed" },
};

export default function RespondPage() {
  const [review, setReview] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("restaurant");
  const [tone, setTone] = useState<Tone>("professional");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [variantIndex, setVariantIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [usage, setUsage] = useState<UsageData>({ month: getCurrentMonth(), count: 0, responses: [] });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setUsage(getUsage());
  }, []);

  const atLimit = usage.count >= FREE_LIMIT;

  const handleGenerate = useCallback(
    (indexOverride?: number) => {
      if (!review.trim() || !businessName.trim()) return;
      if (atLimit && indexOverride === undefined) return;

      setIsLoading(true);
      setTimeout(() => {
        const idx = indexOverride !== undefined ? indexOverride : variantIndex;
        const generated = generateResponse({
          review,
          businessName,
          businessType,
          tone,
          templateIndex: idx,
        });
        setResult(generated);

        if (indexOverride === undefined) {
          const currentUsage = getUsage();
          const newUsage: UsageData = {
            ...currentUsage,
            count: currentUsage.count + 1,
            responses: [
              {
                id: Date.now().toString(),
                reviewSnippet: review.slice(0, 60),
                responseSnippet: generated.response.slice(0, 80),
                timestamp: Date.now(),
                sentiment: generated.sentiment,
              },
              ...currentUsage.responses,
            ].slice(0, 50),
          };
          saveUsage(newUsage);
          setUsage(newUsage);
        }
        setIsLoading(false);
      }, 400);
    },
    [review, businessName, businessType, tone, variantIndex, atLimit]
  );

  const handleRegenerate = () => {
    if (!result) return;
    const nextIndex = variantIndex + 1;
    setVariantIndex(nextIndex);
    const generated = generateResponse({
      review,
      businessName,
      businessType,
      tone,
      templateIndex: nextIndex,
    });
    setResult(generated);
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tips = [
    "Respond within 24–48 hours — timing signals how much you care",
    "Never argue or get defensive — even when the review is unfair",
    "Keep it under 150 words — shorter responses get read",
    "Take detailed disputes offline — invite them to call or email",
    "Thank every reviewer — positive AND negative",
  ];

  const topicLabels: Record<string, string> = {
    wait_time: "Wait Time",
    staff_rudeness: "Staff Conduct",
    pricing: "Pricing",
    quality: "Quality",
    cleanliness: "Cleanliness",
    food: "Food",
    communication: "Communication",
    booking: "Booking",
    policy: "Policy",
    noise: "Noise",
    parking: "Parking",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft size={18} />
            <span className="text-2xl font-bold" style={{ color: "#1e3a5f" }}>ReviewReply</span>
          </Link>
          <Link href="/pricing" className="text-sm font-medium underline" style={{ color: "#1e3a5f" }}>
            Upgrade to Pro
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: "#1e3a5f" }}>
            Generate Your Review Response
          </h1>
          <p className="text-gray-600">
            Paste a customer review and get a professional response in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column — Input */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              {/* Review Textarea */}
              <div className="mb-5">
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1e3a5f" }}>
                  Paste the customer review here
                </label>
                <textarea
                  rows={6}
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Copy and paste the customer's review here..."
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:border-transparent"
                  style={{ focusRingColor: "#1e3a5f" } as React.CSSProperties}
                />
              </div>

              {/* Business Name */}
              <div className="mb-5">
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1e3a5f" }}>
                  Your Business Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., The Golden Fork Restaurant"
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2"
                />
              </div>

              {/* Business Type */}
              <div className="mb-5">
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1e3a5f" }}>
                  Business Type
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 bg-white"
                >
                  <option value="restaurant">Restaurant</option>
                  <option value="hotel">Hotel</option>
                  <option value="retail">Retail</option>
                  <option value="medical">Medical</option>
                  <option value="salon">Salon / Spa</option>
                  <option value="auto">Auto Service</option>
                  <option value="legal">Legal</option>
                  <option value="realestate">Real Estate</option>
                  <option value="fitness">Fitness</option>
                  <option value="home_services">Home Services</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Tone */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1e3a5f" }}>
                  Response Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as Tone)}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 bg-white"
                >
                  <option value="professional">Professional</option>
                  <option value="empathetic">Empathetic</option>
                  <option value="assertive">Assertive</option>
                  <option value="apologetic">Apologetic</option>
                  <option value="appreciative">Appreciative</option>
                </select>
              </div>

              {/* Generate Button or Upgrade */}
              {atLimit ? (
                <div className="rounded-xl p-4 text-center" style={{ backgroundColor: "#fef3c7" }}>
                  <p className="font-semibold text-sm mb-3" style={{ color: "#92400e" }}>
                    You have used all 5 free responses this month.
                  </p>
                  <Link
                    href="/pricing"
                    className="inline-block px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: "#1e3a5f" }}
                  >
                    Upgrade to Pro — Unlimited Responses
                  </Link>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setVariantIndex(0);
                    handleGenerate(0);
                  }}
                  disabled={!review.trim() || !businessName.trim() || isLoading}
                  className="w-full py-4 rounded-xl text-white font-bold text-base transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#f59e0b" }}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Zap size={18} />
                      Generate Response
                    </>
                  )}
                </button>
              )}

              {/* Usage Indicator */}
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500">
                  {usage.count} of {FREE_LIMIT} free responses used this month
                </p>
                <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(usage.count / FREE_LIMIT) * 100}%`,
                      backgroundColor: atLimit ? "#ef4444" : "#f59e0b",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Output */}
          <div className="space-y-6">
            {!result ? (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: "#eff6ff" }}
                >
                  <Zap size={28} style={{ color: "#1e3a5f" }} />
                </div>
                <h3 className="font-semibold text-lg mb-2" style={{ color: "#1e3a5f" }}>
                  Your response will appear here
                </h3>
                <p className="text-gray-500 text-sm">
                  Fill in the form on the left and click Generate Response.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                {/* Sentiment + Topics */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: sentimentColors[result.sentiment].bg,
                      color: sentimentColors[result.sentiment].text,
                    }}
                  >
                    {sentimentColors[result.sentiment].label}
                  </span>
                  {result.topics.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: "#f0f4ff", color: "#1e3a5f" }}
                    >
                      {topicLabels[t] ?? t}
                    </span>
                  ))}
                </div>

                {/* Response Text */}
                <div
                  className="rounded-xl p-4 mb-4 text-sm leading-relaxed text-gray-800"
                  style={{ backgroundColor: "#f8faff" }}
                >
                  {result.response}
                </div>

                {/* Character Count */}
                <p className="text-xs text-gray-400 mb-4">
                  {result.response.length} characters
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <button
                    onClick={handleCopy}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "#1e3a5f", color: "white" }}
                  >
                    {copied ? (
                      <>
                        <CheckCircle size={16} />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        Copy to Clipboard
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleRegenerate}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm border-2 transition-colors hover:bg-gray-50"
                    style={{ borderColor: "#1e3a5f", color: "#1e3a5f" }}
                  >
                    <RefreshCw size={16} />
                    Regenerate ({result.templateVariant} of {result.totalVariants})
                  </button>
                </div>

                {/* Upgrade Banner */}
                <div
                  className="rounded-xl p-4 flex items-start gap-3"
                  style={{ backgroundColor: "#fef3c7" }}
                >
                  <AlertCircle size={18} style={{ color: "#92400e" }} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: "#92400e" }}>
                      Upgrade to AI Pro
                    </p>
                    <p className="text-xs" style={{ color: "#92400e" }}>
                      Get unlimited AI-powered responses, tone fine-tuning, and brand voice training.{" "}
                      <Link href="/pricing" className="underline font-semibold">
                        See plans →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tips Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb size={18} style={{ color: "#f59e0b" }} />
                <h3 className="font-bold text-sm" style={{ color: "#1e3a5f" }}>
                  Response Best Practices
                </h3>
              </div>
              <ul className="space-y-3">
                {tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                      style={{ backgroundColor: "#f59e0b", color: "white" }}
                    >
                      {i + 1}
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
