import Link from "next/link";
import {
  Star,
  Zap,
  FileText,
  Globe,
  Copy,
  ChevronRight,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navigation */}
      <nav className="border-b border-gray-100 sticky top-0 bg-white z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-2xl font-bold" style={{ color: "#1e3a5f" }}>
              ReviewReply
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="/guide" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Guide
              </Link>
              <Link href="/pricing" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Pricing
              </Link>
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                Dashboard
              </Link>
              <Link
                href="/respond"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#f59e0b" }}
              >
                Try Free
              </Link>
            </div>
            <div className="md:hidden">
              <Link
                href="/respond"
                className="px-3 py-1.5 rounded-lg text-sm font-semibold text-white"
                style={{ backgroundColor: "#f59e0b" }}
              >
                Try Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <div
            className="inline-block px-3 py-1 rounded-full text-sm font-semibold mb-6"
            style={{ backgroundColor: "#fef3c7", color: "#92400e" }}
          >
            Reputation Management Made Simple
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6" style={{ color: "#1e3a5f" }}>
            Never Lose a Customer to a Bad Review Response Again
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Professional, empathetic review responses in seconds. Not tomorrow — right now.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/respond"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold text-lg transition-opacity hover:opacity-90 shadow-lg"
              style={{ backgroundColor: "#f59e0b" }}
            >
              Try It Free — Paste Your First Review
              <ArrowRight size={20} />
            </Link>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            No credit card required • 5 free responses/month
          </p>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 px-4" style={{ backgroundColor: "#1e3a5f" }}>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white">
          <div>
            <div className="text-3xl font-extrabold mb-1" style={{ color: "#f59e0b" }}>53%</div>
            <div className="text-sm opacity-80">of customers expect a response within 7 days</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold mb-1" style={{ color: "#f59e0b" }}>22%</div>
            <div className="text-sm opacity-80">of customers lost from one negative review</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold mb-1" style={{ color: "#f59e0b" }}>5M+</div>
            <div className="text-sm opacity-80">local businesses need this tool</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4" style={{ color: "#1e3a5f" }}>
            Everything You Need to Respond With Confidence
          </h2>
          <p className="text-center text-gray-600 mb-14 max-w-2xl mx-auto">
            Built for business owners who do not have time to agonize over the perfect response.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Zap size={24} style={{ color: "#f59e0b" }} />}
              title="Instant Professional Responses"
              description="Generate in seconds, not hours. Paste a review and get a polished response immediately."
            />
            <FeatureCard
              icon={<FileText size={24} style={{ color: "#f59e0b" }} />}
              title="40+ Handcrafted Templates"
              description="Organized by sentiment, topic, and business type. Crafted by reputation management experts."
            />
            <FeatureCard
              icon={<Globe size={24} style={{ color: "#f59e0b" }} />}
              title="Works for Any Business"
              description="Restaurant, hotel, retail, medical, salon, and more. Customized language for every industry."
            />
            <FeatureCard
              icon={<Copy size={24} style={{ color: "#f59e0b" }} />}
              title="Copy & Paste Ready"
              description="Formatted responses ready to post immediately to Google, Yelp, TripAdvisor, and more."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-14" style={{ color: "#1e3a5f" }}>
            Three Steps to a Perfect Response
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <Step number="1" title="Paste Review" description="Copy and paste the customer review directly into the text field." />
            <Step number="2" title="Choose Settings" description="Select your business type, tone of voice, and business name." />
            <Step number="3" title="Copy Response" description="Get a professional response instantly. Copy and post it anywhere." />
          </div>
          <div className="mt-12 text-center">
            <Link
              href="/respond"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold text-lg hover:opacity-90 transition-opacity"
              style={{ backgroundColor: "#1e3a5f" }}
            >
              Start Generating Responses <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-14" style={{ color: "#1e3a5f" }}>
            Business Owners Love ReviewReply
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Testimonial
              quote="I used to dread responding to bad reviews. Now I handle them in 30 seconds."
              name="Sarah M."
              role="Restaurant Owner"
            />
            <Testimonial
              quote="Our response rate went from 20% to 100% in one week. My team is actually excited to respond now."
              name="James T."
              role="Hotel Manager"
            />
            <Testimonial
              quote="The responses actually sound like me, not a robot. My clients even comment on them."
              name="Linda K."
              role="Salon Owner"
            />
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4" style={{ color: "#1e3a5f" }}>
            Simple, Transparent Pricing
          </h2>
          <p className="text-center text-gray-600 mb-14">
            Start free. Upgrade when you are ready.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <PricingCard
              tier="Free"
              price="$0"
              period="/mo"
              features={["5 responses/month", "Template-based", "All business types", "Copy & paste ready"]}
              cta="Get Started"
              href="/respond"
              highlighted={false}
            />
            <PricingCard
              tier="Pro"
              price="$14.99"
              period="/mo"
              features={[
                "Unlimited responses",
                "AI-powered (Claude)",
                "Tone fine-tuning",
                "Response history",
                "Multi-platform formatting",
                "Brand voice training",
              ]}
              cta="Start Pro"
              href="/pricing"
              highlighted={true}
            />
            <PricingCard
              tier="Business"
              price="$39.99"
              period="/mo"
              features={[
                "Everything in Pro",
                "Team accounts (up to 10)",
                "Approval workflow",
                "Analytics dashboard",
                "API access",
                "White-label options",
              ]}
              cta="Contact Us"
              href="/pricing"
              highlighted={false}
            />
          </div>
          <div className="text-center mt-8">
            <Link href="/pricing" className="text-sm font-medium underline" style={{ color: "#1e3a5f" }}>
              See full pricing details →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: "#1e3a5f" }}>
        <div className="max-w-3xl mx-auto text-center text-white">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Review Management?
          </h2>
          <p className="text-lg opacity-80 mb-10">
            Join thousands of business owners responding to every review with confidence and professionalism.
          </p>
          <Link
            href="/respond"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#f59e0b", color: "#1e3a5f" }}
          >
            Try ReviewReply Free <ArrowRight size={20} />
          </Link>
          <p className="mt-4 text-sm opacity-60">No credit card required</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <span className="text-xl font-bold" style={{ color: "#1e3a5f" }}>ReviewReply</span>
              <p className="text-sm text-gray-500 mt-1">Professional review responses in seconds.</p>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-gray-500">
              <Link href="/respond" className="hover:text-gray-900">Try Free</Link>
              <Link href="/pricing" className="hover:text-gray-900">Pricing</Link>
              <Link href="/guide" className="hover:text-gray-900">Guide</Link>
              <Link href="/dashboard" className="hover:text-gray-900">Dashboard</Link>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} ReviewReply. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="mb-4">{icon}</div>
      <h3 className="font-bold text-lg mb-2" style={{ color: "#1e3a5f" }}>
        {title}
      </h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4"
        style={{ backgroundColor: "#f59e0b" }}
      >
        {number}
      </div>
      <h3 className="font-bold text-xl mb-2" style={{ color: "#1e3a5f" }}>
        {title}
      </h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}

function Testimonial({
  quote,
  name,
  role,
}: {
  quote: string;
  name: string;
  role: string;
}) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} size={16} fill="#f59e0b" stroke="none" />
        ))}
      </div>
      <p className="text-gray-700 text-sm mb-4 leading-relaxed">&ldquo;{quote}&rdquo;</p>
      <div>
        <div className="font-semibold text-sm" style={{ color: "#1e3a5f" }}>
          {name}
        </div>
        <div className="text-xs text-gray-500">{role}</div>
      </div>
    </div>
  );
}

function PricingCard({
  tier,
  price,
  period,
  features,
  cta,
  href,
  highlighted,
}: {
  tier: string;
  price: string;
  period: string;
  features: string[];
  cta: string;
  href: string;
  highlighted: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-6 border-2 ${highlighted ? "shadow-xl" : "border-gray-100"}`}
      style={highlighted ? { borderColor: "#f59e0b", backgroundColor: "#fffbeb" } : {}}
    >
      {highlighted && (
        <div
          className="text-xs font-bold px-3 py-1 rounded-full inline-block mb-3"
          style={{ backgroundColor: "#f59e0b", color: "#1e3a5f" }}
        >
          MOST POPULAR
        </div>
      )}
      <div className="font-bold text-xl mb-1" style={{ color: "#1e3a5f" }}>
        {tier}
      </div>
      <div className="mb-6">
        <span className="text-3xl font-extrabold" style={{ color: "#1e3a5f" }}>
          {price}
        </span>
        <span className="text-gray-500 text-sm">{period}</span>
      </div>
      <ul className="space-y-2 mb-8">
        {features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
            <CheckCircle size={16} style={{ color: "#f59e0b" }} />
            {f}
          </li>
        ))}
      </ul>
      <Link
        href={href}
        className="block text-center py-3 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
        style={
          highlighted
            ? { backgroundColor: "#f59e0b", color: "#1e3a5f" }
            : { backgroundColor: "#1e3a5f", color: "white" }
        }
      >
        {cta}
      </Link>
    </div>
  );
}
