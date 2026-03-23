import Link from "next/link";
import { CheckCircle, ArrowRight } from "lucide-react";

const PRO_FEATURES = [
  "Unlimited AI-powered review responses",
  "Advanced tone fine-tuning across 5 voice styles",
  "Full response history — never lose a response",
  "Multi-platform formatting (Google, Yelp, TripAdvisor)",
  "Brand voice training for consistent messaging",
  "Priority support from the ReviewReply team",
];

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Confetti / Success visual */}
        <div className="text-6xl mb-6">🎉</div>

        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ backgroundColor: "#dcfce7" }}
        >
          <CheckCircle size={32} style={{ color: "#166534" }} />
        </div>

        <h1 className="text-3xl font-extrabold mb-3" style={{ color: "#1e3a5f" }}>
          You&apos;re now on ReviewReply Pro!
        </h1>
        <p className="text-gray-600 mb-8">
          Welcome to the Pro plan. Your account has been upgraded and all Pro features are now unlocked.
        </p>

        {/* Features Unlocked */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-left mb-8">
          <h2 className="font-bold text-sm mb-4" style={{ color: "#1e3a5f" }}>
            Pro features now unlocked:
          </h2>
          <ul className="space-y-3">
            {PRO_FEATURES.map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-gray-700">
                <CheckCircle size={16} style={{ color: "#f59e0b" }} className="shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <Link
          href="/respond"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold text-base hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "#f59e0b" }}
        >
          Start Generating Responses <ArrowRight size={18} />
        </Link>

        <p className="mt-4 text-sm text-gray-500">
          Questions?{" "}
          <Link href="/" className="underline" style={{ color: "#1e3a5f" }}>
            Return to home
          </Link>
        </p>
      </div>
    </div>
  );
}
