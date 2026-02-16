'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Results {
    overallScore: number;
    categoryScores: {
        communication: number;
        clarity: number;
        confidence: number;
        technical: number;
    };
    strengths: string[];
    suggestions: string[];
    detailedFeedback: string;
}

export default function ResultsPage() {
    const router = useRouter();
    const [results, setResults] = useState<Results | null>(null);
    const [role, setRole] = useState('');
    const [topic, setTopic] = useState('');

    useEffect(() => {
        // Get results from sessionStorage
        const storedResults = sessionStorage.getItem('interviewResults');
        const storedRole = sessionStorage.getItem('interviewRole');
        const storedTopic = sessionStorage.getItem('interviewTopic');

        if (!storedResults) {
            // If no results, redirect to home
            router.push('/');
            return;
        }

        setResults(JSON.parse(storedResults));
        setRole(storedRole || '');
        setTopic(storedTopic || '');
    }, [router]);

    if (!results) {
        return (
            <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-400">Loading results...</p>
                </div>
            </main>
        );
    }

    const getScoreColor = (score: number) => {
        if (score >= 85) return 'text-green-400';
        if (score >= 70) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <main className="min-h-screen bg-slate-950 text-white px-6 py-20">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <a 
                        href="/roles" 
                        className="text-blue-400 hover:text-blue-300 mb-4 inline-block"
                    >
                        ← Back to Practice
                    </a>
                </div>

                <div className="bg-slate-900 p-10 rounded-2xl border border-slate-800">
                    <div className="mb-6">
                        <h1 className="text-4xl font-bold mb-2">
                            Interview Report
                        </h1>
                        {role && topic && (
                            <p className="text-slate-400">
                                {topic} • {role}
                            </p>
                        )}
                    </div>

                    <div className={`text-6xl font-bold mb-8 ${getScoreColor(results.overallScore)}`}>
                        {results.overallScore} / 100
                    </div>

                    <div className="space-y-4 mb-10">
                        <ScoreItem 
                            label="Communication" 
                            value={`${results.categoryScores.communication}%`}
                            score={results.categoryScores.communication}
                        />
                        <ScoreItem 
                            label="Clarity" 
                            value={`${results.categoryScores.clarity}%`}
                            score={results.categoryScores.clarity}
                        />
                        <ScoreItem 
                            label="Confidence" 
                            value={`${results.categoryScores.confidence}%`}
                            score={results.categoryScores.confidence}
                        />
                        <ScoreItem 
                            label="Technical Depth" 
                            value={`${results.categoryScores.technical}%`}
                            score={results.categoryScores.technical}
                        />
                    </div>

                    <div className="mb-10">
                        <h2 className="text-xl font-semibold mb-4 text-green-400">
                            Strengths
                        </h2>
                        <ul className="list-disc pl-6 text-slate-300 space-y-2">
                            {results.strengths.map((strength, index) => (
                                <li key={index}>{strength}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="mb-10">
                        <h2 className="text-xl font-semibold mb-4 text-yellow-400">
                            Suggestions for Improvement
                        </h2>
                        <ul className="list-disc pl-6 text-slate-300 space-y-2">
                            {results.suggestions.map((suggestion, index) => (
                                <li key={index}>{suggestion}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                        <h2 className="text-lg font-semibold mb-3 text-blue-400">
                            Detailed Feedback
                        </h2>
                        <p className="text-slate-300 leading-relaxed">
                            {results.detailedFeedback}
                        </p>
                    </div>

                    <div className="mt-10 flex gap-4">
                        <a
                            href="/roles"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
                        >
                            Practice Again
                        </a>
                        <a
                            href="/"
                            className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-semibold transition"
                        >
                            Back to Home
                        </a>
                    </div>
                </div>
            </div>
        </main>
    );
}

function ScoreItem({ label, value, score }: { label: string; value: string; score: number }) {
    const getScoreColor = (score: number) => {
        if (score >= 85) return 'text-green-400';
        if (score >= 70) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="bg-slate-800 px-6 py-4 rounded-xl">
            <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{label}</span>
                <span className={`font-semibold ${getScoreColor(score)}`}>{value}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                    className={`h-2 rounded-full transition-all ${
                        score >= 85 ? 'bg-green-500' : score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${score}%` }}
                ></div>
            </div>
        </div>
    );
}
