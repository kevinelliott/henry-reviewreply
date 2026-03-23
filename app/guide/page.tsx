import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";

export default function GuidePage() {
  const toc = [
    { id: "why-respond", title: "Why Every Review Deserves a Response" },
    { id: "timing", title: "Response Timing: The 24–48 Hour Rule" },
    { id: "anatomy", title: "The Anatomy of a Perfect Negative Review Response" },
    { id: "never-say", title: "What Never to Say (and What to Say Instead)" },
    { id: "fake-reviews", title: "Handling Fake or Malicious Reviews" },
    { id: "one-star", title: "Turning a 1-Star into a 5-Star Experience" },
    { id: "templates", title: "Response Templates for Different Business Types" },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 sticky top-0 bg-white z-40">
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero */}
        <div className="mb-12">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ backgroundColor: "#eff6ff", color: "#1e3a5f" }}
          >
            <BookOpen size={14} />
            Complete Guide
          </div>
          <h1 className="text-4xl font-extrabold mb-4 leading-tight" style={{ color: "#1e3a5f" }}>
            The Ultimate Guide to Responding to Online Reviews
          </h1>
          <p className="text-xl text-gray-600">
            Everything you need to know to manage your online reputation with confidence, professionalism, and speed.
          </p>
        </div>

        {/* Table of Contents */}
        <div
          className="rounded-2xl p-6 mb-12"
          style={{ backgroundColor: "#f0f4ff" }}
        >
          <h2 className="font-bold text-lg mb-4" style={{ color: "#1e3a5f" }}>
            Table of Contents
          </h2>
          <ol className="space-y-2">
            {toc.map((item, i) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="flex items-center gap-2 text-sm hover:underline"
                  style={{ color: "#1e3a5f" }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ backgroundColor: "#1e3a5f", color: "white" }}
                  >
                    {i + 1}
                  </span>
                  {item.title}
                </a>
              </li>
            ))}
          </ol>
        </div>

        {/* Article Content */}
        <article className="prose-content space-y-14">

          {/* Section 1 */}
          <section id="why-respond">
            <SectionHeader number="1" title="Why Every Review Deserves a Response" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Online reviews have fundamentally changed how consumers choose businesses. According to BrightLocal research,{" "}
                <strong>88% of consumers trust online reviews as much as personal recommendations</strong> from friends and family.
                This means the conversation happening on Google, Yelp, and TripAdvisor about your business is just as powerful —
                and in many cases more powerful — than word-of-mouth.
              </p>
              <p>
                But here is what many business owners miss: it is not just the review itself that matters. It is your response.
                When you respond to a review — positive or negative — you are not just talking to the reviewer.
                You are talking to <em>every future customer</em> who reads that page.
              </p>
              <StatBox
                stat="88%"
                text="of consumers trust online reviews as much as personal recommendations"
              />
              <p>
                Responding shows three things: that you are actively engaged with your customers, that you take feedback seriously,
                and that you are the kind of business worth trusting. A thoughtful response to a 1-star review can actually
                <em> convert</em> prospective customers who see the exchange — because it demonstrates professionalism, empathy, and accountability.
              </p>
              <p>
                Ignoring reviews, on the other hand, signals that you either do not care or you are not paying attention.
                Neither is a message you want to send.
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="timing">
            <SectionHeader number="2" title="Response Timing: The 24–48 Hour Rule" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Speed matters more than most business owners realize.{" "}
                <strong>53% of customers expect a response within 7 days</strong> — but research consistently shows that
                responding within 24 hours dramatically improves perception and the likelihood of the reviewer updating their rating.
              </p>
              <StatBox
                stat="53%"
                text="of customers expect a response within 7 days"
              />
              <p>
                The 24–48 hour window is what we call the <strong>golden response period</strong>. Within this timeframe:
              </p>
              <ul className="space-y-2 pl-4">
                <BulletPoint text="The reviewer is still emotionally invested and open to dialogue" />
                <BulletPoint text="Future readers see a business that moves quickly" />
                <BulletPoint text="The review is still fresh on review platforms (algorithm benefit)" />
                <BulletPoint text="Your response is more likely to be read by the original reviewer" />
              </ul>
              <p>
                To stay within this window, set up email notifications for new reviews on every platform where your business is listed.
                Google Business Profile, Yelp for Business, and TripAdvisor all offer notification settings.
                Consider assigning review response to a specific team member as a daily task — not something done when time permits.
              </p>
              <Callout>
                <strong>Pro tip:</strong> Block 15 minutes every morning to check and respond to new reviews.
                Done consistently, this habit alone can dramatically improve your overall rating within 90 days.
              </Callout>
            </div>
          </section>

          {/* Section 3 */}
          <section id="anatomy">
            <SectionHeader number="3" title="The Anatomy of a Perfect Negative Review Response" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Not all negative review responses are created equal. The best ones follow a simple structure that we call the <strong>5 A Framework</strong>:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 my-6">
                {[
                  { letter: "A", word: "Acknowledge", desc: "Recognize the reviewer's experience without dismissing it." },
                  { letter: "A", word: "Apologize", desc: "Express genuine regret, even if the situation was outside your control." },
                  { letter: "A", word: "Address", desc: "Speak directly to the specific complaint they raised." },
                  { letter: "A", word: "Act", desc: "Tell them what you are doing about it — specifically." },
                  { letter: "A", word: "Invite", desc: "Take it offline — ask them to contact you directly." },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl p-4 text-center"
                    style={{ backgroundColor: "#eff6ff" }}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-lg mx-auto mb-2"
                      style={{ backgroundColor: "#1e3a5f", color: "white" }}
                    >
                      {item.letter}
                    </div>
                    <div className="font-bold text-sm mb-1" style={{ color: "#1e3a5f" }}>
                      {item.word}
                    </div>
                    <div className="text-xs text-gray-600">{item.desc}</div>
                  </div>
                ))}
              </div>
              <p>
                Notice that &ldquo;Defend yourself&rdquo; is not in the framework. This is intentional.
                Even when a review is factually incorrect, leading with defense almost always backfires publicly.
                Future readers see a business that argues with customers — and they move on.
              </p>
              <p>
                The goal of a negative response is not to win the argument. It is to demonstrate to every future reader
                that you are the kind of business that handles problems gracefully.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="never-say">
            <SectionHeader number="4" title="What Never to Say (and What to Say Instead)" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Certain phrases are guaranteed to make a bad situation worse. Here are the most common mistakes
                — and the exact replacements that work:
              </p>
              <div className="space-y-4 mt-4">
                <SwapCard
                  never="The customer is lying."
                  say="This does not match our records, but we would love to learn more about what happened."
                />
                <SwapCard
                  never="You get what you pay for."
                  say="We want to ensure everyone gets excellent value for their experience with us."
                />
                <SwapCard
                  never="This was your fault."
                  say="We want to understand what happened so we can make sure it does not happen again."
                />
                <SwapCard
                  never="We get great reviews all the time."
                  say="Your experience does not reflect our usual standard, and that matters to us."
                />
                <SwapCard
                  never="There is nothing we can do."
                  say="We would really like to make this right — please reach out to us directly."
                />
              </div>
              <Callout>
                Every word of your public response will be read by future customers. Write for the audience,
                not for the reviewer.
              </Callout>
            </div>
          </section>

          {/* Section 5 */}
          <section id="fake-reviews">
            <SectionHeader number="5" title="Handling Fake or Malicious Reviews" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Fake reviews are a real problem. Whether from a competitor, a disgruntled former employee,
                or someone who never set foot in your business — they can damage your reputation unfairly.
              </p>
              <p>Here is the correct three-step process:</p>
              <ol className="space-y-4 pl-0">
                <StepItem
                  number="1"
                  title="Flag the review on the platform"
                  description="Use the report/flag feature on Google, Yelp, or TripAdvisor. Document your case with as much specificity as possible: dates, records showing no transaction, evidence of suspicious account behavior."
                />
                <StepItem
                  number="2"
                  title="Respond professionally anyway"
                  description="Even if you know the review is fake, write a calm, professional response. Future customers are watching. A response like 'We have no record of this visit, but we take all feedback seriously and would love to connect' signals credibility without escalating."
                />
                <StepItem
                  number="3"
                  title="Report to the platform with evidence"
                  description="Submit a formal dispute with transaction records, employee schedules, or any other evidence. Google and Yelp do review flagged content, though timelines vary. For persistent fake reviews, consult a reputation management professional."
                />
              </ol>
              <Callout>
                Never accuse the reviewer of lying publicly. Even if you are 100% right, it looks unprofessional to future readers.
              </Callout>
            </div>
          </section>

          {/* Section 6 */}
          <section id="one-star">
            <SectionHeader number="6" title="Turning a 1-Star into a 5-Star Experience" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                This is not a myth — it happens more often than you think. A thoughtful, personal response to a negative review
                can prompt the reviewer to update their rating. More importantly, going above and beyond offline
                can transform your harshest critic into your most loyal advocate.
              </p>
              <div
                className="rounded-2xl p-6 my-6"
                style={{ backgroundColor: "#f0f4ff", borderLeft: "4px solid #1e3a5f" }}
              >
                <h3 className="font-bold mb-3" style={{ color: "#1e3a5f" }}>
                  Case Study: How One Restaurant Owner Turned Things Around
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  A family-owned Italian restaurant received a 1-star review citing cold pasta, slow service, and a rude waiter.
                  The owner called the reviewer personally after reaching out via email. She apologized, explained they had been
                  short-staffed that night, and invited the family back for a complimentary dinner. The family returned.
                  They had a perfect experience. The reviewer updated their 1-star to 5 stars and wrote a new paragraph
                  about how impressed they were by the owner&rsquo;s personal follow-up. That updated review became the restaurant&rsquo;s
                  most-read review for months.
                </p>
              </div>
              <p>
                The power of going above and beyond offline cannot be overstated. A public response gets you credit for effort.
                A personal phone call or a handwritten note gets you loyalty.
              </p>
            </div>
          </section>

          {/* Section 7 */}
          <section id="templates">
            <SectionHeader number="7" title="Response Templates for Different Business Types" />
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Different industries have different language norms. Here are example frameworks for three of the most common:
              </p>

              <TemplateExample
                type="Restaurant"
                scenario="Negative — cold food complaint"
                response="Thank you for sharing your feedback about your dining experience at [Name]. We are truly sorry the food was not served at the right temperature — that is a standard we take seriously, and we clearly missed the mark. Our kitchen team will hear this directly. We would love to invite you back for a better experience — please reach out to speak with our manager personally."
              />
              <TemplateExample
                type="Medical Office"
                scenario="Negative — long wait time"
                response="We sincerely apologize for the wait time you experienced during your appointment at [Name]. Your time is valuable, and we understand how frustrating a long wait can be, especially in a healthcare setting. We are actively reviewing our scheduling process to reduce delays. Please contact our patient care coordinator directly — we want to make sure your next appointment reflects the standard of care you deserve."
              />
              <TemplateExample
                type="Retail Store"
                scenario="Positive — great staff"
                response="Thank you so much for this wonderful review! Our team at [Name] works hard every day to create a genuinely helpful shopping experience, and hearing that it made a difference for you is the best possible reward. We will be sure to pass your kind words along — they mean everything to our staff. We look forward to serving you again soon!"
              />

              <div className="mt-8 p-6 rounded-2xl text-center" style={{ backgroundColor: "#eff6ff" }}>
                <h3 className="font-bold text-lg mb-3" style={{ color: "#1e3a5f" }}>
                  Ready to generate perfect responses instantly?
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  ReviewReply has 40+ templates across every sentiment, topic, and business type.
                  Generate your first response in seconds — free, no credit card required.
                </p>
                <Link
                  href="/respond"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: "#f59e0b" }}
                >
                  Try It Free <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}

function SectionHeader({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-start gap-3 mb-6">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 mt-1"
        style={{ backgroundColor: "#f59e0b", color: "white" }}
      >
        {number}
      </div>
      <h2 className="text-2xl font-bold" style={{ color: "#1e3a5f" }}>
        {title}
      </h2>
    </div>
  );
}

function StatBox({ stat, text }: { stat: string; text: string }) {
  return (
    <div
      className="flex items-center gap-4 p-5 rounded-2xl my-4"
      style={{ backgroundColor: "#1e3a5f" }}
    >
      <div className="text-4xl font-extrabold shrink-0" style={{ color: "#f59e0b" }}>
        {stat}
      </div>
      <div className="text-white text-sm leading-relaxed">{text}</div>
    </div>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl p-4 text-sm"
      style={{ backgroundColor: "#fef9c3", borderLeft: "4px solid #f59e0b" }}
    >
      {children}
    </div>
  );
}

function BulletPoint({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2">
      <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ backgroundColor: "#f59e0b" }} />
      {text}
    </li>
  );
}

function SwapCard({ never, say }: { never: string; say: string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="p-4 rounded-xl" style={{ backgroundColor: "#fee2e2" }}>
        <div className="text-xs font-bold mb-1" style={{ color: "#991b1b" }}>
          NEVER SAY
        </div>
        <div className="text-sm text-gray-700">&ldquo;{never}&rdquo;</div>
      </div>
      <div className="p-4 rounded-xl" style={{ backgroundColor: "#dcfce7" }}>
        <div className="text-xs font-bold mb-1" style={{ color: "#166534" }}>
          INSTEAD SAY
        </div>
        <div className="text-sm text-gray-700">&ldquo;{say}&rdquo;</div>
      </div>
    </div>
  );
}

function StepItem({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm shrink-0 mt-0.5"
        style={{ backgroundColor: "#1e3a5f", color: "white" }}
      >
        {number}
      </span>
      <div>
        <strong style={{ color: "#1e3a5f" }}>{title}:</strong>{" "}
        <span className="text-gray-700">{description}</span>
      </div>
    </li>
  );
}

function TemplateExample({
  type,
  scenario,
  response,
}: {
  type: string;
  scenario: string;
  response: string;
}) {
  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden my-4">
      <div className="px-4 py-3 flex items-center gap-3" style={{ backgroundColor: "#1e3a5f" }}>
        <span className="text-white font-bold text-sm">{type}</span>
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: "#f59e0b", color: "#1e3a5f" }}>
          {scenario}
        </span>
      </div>
      <div className="p-4 bg-gray-50">
        <p className="text-sm text-gray-700 leading-relaxed italic">&ldquo;{response}&rdquo;</p>
      </div>
    </div>
  );
}
