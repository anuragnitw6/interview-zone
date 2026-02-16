export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h1 className="text-5xl font-bold mb-6 text-gray-900">
          Practice Interviews Like It's Real
        </h1>
        <p className="text-gray-600 text-lg mb-8">
          AI-powered mock interviews. Choose your profession, pick a topic, and get instant feedback.
        </p>

        <a
          href="/roles"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow"
        >
          Start Mock Interview
        </a>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <FeatureCard
            title="AI-Powered Assistant"
            desc="Get intelligent questions and real-time evaluation from an AI assistant."
          />
          <FeatureCard
            title="Topic-Based Tests"
            desc="Choose specific topics within your profession for focused practice."
          />
          <FeatureCard
            title="Instant Feedback"
            desc="Receive detailed scores, strengths, and improvement suggestions immediately."
          />
        </div>
      </div>
    </main>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-slate-400">{desc}</p>
    </div>
  );
}
