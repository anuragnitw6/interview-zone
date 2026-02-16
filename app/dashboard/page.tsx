'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface InterviewHistory {
    id: string;
    role: string;
    topic: string;
    date: string;
    score: number;
}

export default function DashboardPage() {
    const router = useRouter();
    const [interviewHistory, setInterviewHistory] = useState<InterviewHistory[]>([]);
    const [stats, setStats] = useState({
        totalInterviews: 0,
        averageScore: 0,
        bestScore: 0,
        topicsPracticed: 0
    });

    useEffect(() => {
        // Load interview history from localStorage (in production, this would come from a database)
        const storedHistory = localStorage.getItem('interviewHistory');
        if (storedHistory) {
            const history = JSON.parse(storedHistory);
            setInterviewHistory(history);
            
            // Calculate stats
            if (history.length > 0) {
                const scores = history.map((h: InterviewHistory) => h.score);
                const avgScore = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
                const bestScore = Math.max(...scores);
                const uniqueTopics = new Set(history.map((h: InterviewHistory) => h.topic)).size;
                
                setStats({
                    totalInterviews: history.length,
                    averageScore: avgScore,
                    bestScore: bestScore,
                    topicsPracticed: uniqueTopics
                });
            }
        }
    }, []);

    const clearHistory = () => {
        if (confirm('Are you sure you want to clear all interview history?')) {
            localStorage.removeItem('interviewHistory');
            setInterviewHistory([]);
            setStats({
                totalInterviews: 0,
                averageScore: 0,
                bestScore: 0,
                topicsPracticed: 0
            });
        }
    };

    return (
        <main className="min-h-screen bg-slate-950 text-white px-6 py-20">
            <div className="max-w-6xl mx-auto">
                <div className="mb-10">
                    <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
                    <p className="text-slate-400">Track your interview practice progress</p>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-4 gap-6 mb-10">
                    <StatCard
                        title="Total Interviews"
                        value={stats.totalInterviews.toString()}
                        icon="📊"
                    />
                    <StatCard
                        title="Average Score"
                        value={`${stats.averageScore}%`}
                        icon="📈"
                    />
                    <StatCard
                        title="Best Score"
                        value={`${stats.bestScore}%`}
                        icon="🏆"
                    />
                    <StatCard
                        title="Topics Practiced"
                        value={stats.topicsPracticed.toString()}
                        icon="📚"
                    />
                </div>

                {/* Quick Actions */}
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 mb-10">
                    <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                    <div className="flex gap-4">
                        <a
                            href="/roles"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
                        >
                            Start New Interview
                        </a>
                        {interviewHistory.length > 0 && (
                            <button
                                onClick={clearHistory}
                                className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-semibold transition"
                            >
                                Clear History
                            </button>
                        )}
                    </div>
                </div>

                {/* Interview History */}
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                    <h2 className="text-xl font-semibold mb-6">Recent Interviews</h2>
                    
                    {interviewHistory.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-slate-400 mb-4">No interview history yet</p>
                            <a
                                href="/roles"
                                className="text-blue-400 hover:text-blue-300 font-semibold"
                            >
                                Start your first interview →
                            </a>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {interviewHistory.slice(0, 10).map((interview) => (
                                <div
                                    key={interview.id}
                                    className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex justify-between items-center"
                                >
                                    <div>
                                        <h3 className="font-semibold mb-1">{interview.topic}</h3>
                                        <p className="text-sm text-slate-400">
                                            {interview.role} • {new Date(interview.date).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-2xl font-bold ${
                                            interview.score >= 85 ? 'text-green-400' :
                                            interview.score >= 70 ? 'text-yellow-400' :
                                            'text-red-400'
                                        }`}>
                                            {interview.score}%
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: string }) {
    return (
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
            <div className="text-3xl mb-3">{icon}</div>
            <div className="text-3xl font-bold mb-2">{value}</div>
            <div className="text-sm text-slate-400">{title}</div>
        </div>
    );
}

