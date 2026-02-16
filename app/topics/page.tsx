'use client';

import { useSearchParams, useRouter } from 'next/navigation';

export default function TopicsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const role = searchParams.get('role') || 'General';

    const topics = {
        'Software Developer': [
            'JavaScript Fundamentals',
            'React & Frontend',
            'Node.js & Backend',
            'System Design',
            'Data Structures & Algorithms',
            'Database Design',
            'API Development',
            'Testing & QA'
        ],
        'Data Analyst': [
            'SQL Queries',
            'Data Visualization',
            'Statistical Analysis',
            'Python for Data Science',
            'Excel & Spreadsheets',
            'Machine Learning Basics',
            'Data Cleaning',
            'Business Intelligence'
        ],
        'MBA / Management': [
            'Leadership & Team Management',
            'Strategic Planning',
            'Financial Analysis',
            'Business Case Studies',
            'Project Management',
            'Stakeholder Management',
            'Decision Making',
            'Change Management'
        ],
        'Marketing': [
            'Digital Marketing Strategy',
            'SEO & SEM',
            'Social Media Marketing',
            'Content Marketing',
            'Brand Management',
            'Marketing Analytics',
            'Campaign Planning',
            'Customer Acquisition'
        ],
        'HR': [
            'Recruitment & Selection',
            'Employee Relations',
            'Performance Management',
            'Compensation & Benefits',
            'Talent Development',
            'HR Policies & Compliance',
            'Organizational Development',
            'HR Analytics'
        ]
    };

    const roleTopics = topics[role as keyof typeof topics] || topics['Software Developer'];

    const handleTopicSelect = (topic: string) => {
        router.push(`/interview?role=${encodeURIComponent(role)}&topic=${encodeURIComponent(topic)}`);
    };

    return (
        <main className="min-h-screen bg-slate-950 text-white px-6 py-20">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <a 
                        href="/roles" 
                        className="text-blue-400 hover:text-blue-300 mb-4 inline-block"
                    >
                        ← Back to Roles
                    </a>
                    <h1 className="text-4xl font-bold mb-2">
                        Select a Topic for {role}
                    </h1>
                    <p className="text-slate-400">
                        Choose a topic to start your quick test. The AI assistant will ask questions and evaluate your answers.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {roleTopics.map((topic) => (
                        <button
                            key={topic}
                            onClick={() => handleTopicSelect(topic)}
                            className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-blue-500 transition text-left group"
                        >
                            <h3 className="text-lg font-semibold mb-2 group-hover:text-blue-400 transition">
                                {topic}
                            </h3>
                            <p className="text-sm text-slate-400">
                                Quick test • AI evaluation
                            </p>
                        </button>
                    ))}
                </div>

                <div className="mt-12 bg-blue-900/20 border border-blue-500/30 p-6 rounded-2xl">
                    <h3 className="text-lg font-semibold mb-2 text-blue-400">
                        How it works
                    </h3>
                    <ul className="text-slate-300 space-y-2 text-sm">
                        <li>• AI assistant will ask 3-5 questions based on your selected topic</li>
                        <li>• Answer each question naturally - the AI will evaluate your responses</li>
                        <li>• Get instant feedback and detailed results at the end</li>
                        <li>• Track your improvement over time</li>
                    </ul>
                </div>
            </div>
        </main>
    );
}

