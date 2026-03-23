"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, TrendingUp } from "lucide-react";

interface ResponseRecord {
  id: string;
  reviewSnippet: string;
  responseSnippet: string;
  timestamp: number;
  sentiment: string;
}

interface UsageData {
  month: string;
  count: number;
  responses: ResponseRecord[];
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

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

const sentimentColors: Record<string, { bg: string; text: string; label: string }> = {
  positive: { bg: "#dcfce7", text: "#166534", label: "Positive" },
  negative: { bg: "#fee2e2", text: "#991b1b", label: "Negative" },
  mixed: { bg: "#fef9c3", text: "#713f12", label: "Mixed" },
};

export default function DashboardPage() {
  const [usage, setUsage] = useState<UsageData>({ month: getCurrentMonth(), count: 0, responses: [] });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setUsage(getUsage());
    setMounted(true);
  }, []);

  const pct = Math.min((usage.count / FREE_LIMIT) * 100, 100);
  const atLimit = usage.count >= FREE_LIMIT;
  const recentResponses = usage.responses.slice(0, 5);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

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
            Generate Response
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold mb-8" style={{ color: "#1e3a5f" }}>
          Your Dashboard
        </h1>

        {/* Usage Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#eff6ff" }}
            >
              <TrendingUp size={20} style={{ color: "#1e3a5f" }} />
            </div>
            <div>
              <h2 className="font-bold" style={{ color: "#1e3a5f" }}>Monthly Usage</h2>
              <p className="text-sm text-gray-500">Free plan — resets each month</p>
            </div>
          </div>

          <div className="flex items-end gap-3 mb-3">
            <span className="text-4xl font-extrabold" style={{ color: "#1e3a5f" }}>
              {usage.count}
            </span>
            <span className="text-gray-500 mb-1">of {FREE_LIMIT} responses used this month</span>
          </div>

          {/* Progress Bar */}
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor: atLimit ? "#ef4444" : "#f59e0b",
              }}
            />
          </div>

          {/* Donut-like visual */}
          <div className="flex items-center gap-6 mb-6">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="#f3f4f6"
                  strokeWidth="3.8"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke={atLimit ? "#ef4444" : "#f59e0b"}
                  strokeWidth="3.8"
                  strokeDasharray={`${pct} ${100 - pct}`}
                  strokeLinecap="round"
                />
              </svg>
              <span
                className="absolute inset-0 flex items-center justify-center text-sm font-bold"
                style={{ color: "#1e3a5f" }}
              >
                {usage.count}/{FREE_LIMIT}
              </span>
            </div>
            <div>
              {atLimit ? (
                <p className="text-sm text-red-600 font-semibold">
                  Monthly limit reached. Upgrade to continue.
                </p>
              ) : (
                <p className="text-sm text-gray-600">
                  {FREE_LIMIT - usage.count} response{FREE_LIMIT - usage.count === 1 ? "" : "s"} remaining this month.
                </p>
              )}
            </div>
          </div>

          {atLimit && (
            <Link
              href="/pricing"
              className="inline-block px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#1e3a5f" }}
            >
              Upgrade to Pro — Unlimited Responses
            </Link>
          )}
        </div>

        {/* Recent Responses */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "#eff6ff" }}
            >
              <MessageSquare size={20} style={{ color: "#1e3a5f" }} />
            </div>
            <h2 className="font-bold" style={{ color: "#1e3a5f" }}>Recent Responses</h2>
          </div>

          {recentResponses.length === 0 ? (
            <div className="text-center py-12">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: "#eff6ff" }}
              >
                <MessageSquare size={28} style={{ color: "#1e3a5f" }} />
              </div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: "#1e3a5f" }}>
                No responses yet
              </h3>
              <p className="text-gray-500 text-sm mb-6">
                Generate your first review response to see it here.
              </p>
              <Link
                href="/respond"
                className="inline-block px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#f59e0b" }}
              >
                Generate Your First Response
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentResponses.map((r) => {
                const s = sentimentColors[r.sentiment] ?? sentimentColors.mixed;
                return (
                  <div
                    key={r.id}
                    className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-bold shrink-0"
                        style={{ backgroundColor: s.bg, color: s.text }}
                      >
                        {s.label}
                      </span>
                      <span className="text-xs text-gray-400 shrink-0">{timeAgo(r.timestamp)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1 italic">
                      &ldquo;{r.reviewSnippet}{r.reviewSnippet.length >= 60 ? "..." : ""}&rdquo;
                    </p>
                    <p className="text-sm text-gray-700">
                      {r.responseSnippet}{r.responseSnippet.length >= 80 ? "..." : ""}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
