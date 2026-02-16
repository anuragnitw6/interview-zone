'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

interface Answer {
    question: string;
    answer: string;
    evaluation?: {
        score: number;
        strengths: string[];
        improvements: string[];
        feedback: string;
    };
}

export default function InterviewPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [role, setRole] = useState('');
    const [topic, setTopic] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [questionIndex, setQuestionIndex] = useState(0);
    const [totalQuestions] = useState(5);
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [interviewId, setInterviewId] = useState<string | null>(null);
    const [isInterviewStarted, setIsInterviewStarted] = useState(false);
    const [timeElapsed, setTimeElapsed] = useState(0);
    const [isRecording, setIsRecording] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const roleParam = searchParams.get('role');
        const topicParam = searchParams.get('topic');
        
        if (!roleParam || !topicParam) {
            router.push('/roles');
            return;
        }

        setRole(roleParam);
        setTopic(topicParam);
    }, [searchParams, router]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isInterviewStarted && !isLoading) {
            interval = setInterval(() => {
                setTimeElapsed(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isInterviewStarted, isLoading]);

    const startInterview = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/interview/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role, topic })
            });

            const data = await response.json();
            setInterviewId(data.interviewId);
            setCurrentQuestion(data.currentQuestion);
            setIsInterviewStarted(true);
        } catch (error) {
            console.error('Failed to start interview:', error);
            alert('Failed to start interview. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const submitAnswer = async () => {
        if (!answer.trim() || !interviewId) return;

        setIsLoading(true);
        const currentAnswer = answer;

        try {
            const response = await fetch('/api/interview/answer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    interviewId,
                    questionIndex,
                    answer: currentAnswer,
                    role,
                    topic
                })
            });

            const data = await response.json();

            // Save answer with evaluation
            const answerObj: Answer = {
                question: currentQuestion,
                answer: currentAnswer,
                evaluation: data.evaluation
            };
            setAnswers(prev => [...prev, answerObj]);

            if (data.isComplete) {
                // Finish interview and go to results
                finishInterview();
            } else {
                // Move to next question
                setCurrentQuestion(data.nextQuestion);
                setQuestionIndex(data.questionIndex);
                setAnswer('');
                if (textareaRef.current) {
                    textareaRef.current.focus();
                }
            }
        } catch (error) {
            console.error('Failed to submit answer:', error);
            alert('Failed to submit answer. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const finishInterview = async () => {
        if (!interviewId) return;

        setIsLoading(true);
        try {
            const response = await fetch('/api/interview/finish', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    interviewId,
                    answers,
                    role,
                    topic
                })
            });

            const data = await response.json();
            
            // Store results in sessionStorage and navigate
            sessionStorage.setItem('interviewResults', JSON.stringify(data.results));
            sessionStorage.setItem('interviewRole', role);
            sessionStorage.setItem('interviewTopic', topic);
            router.push('/results');
        } catch (error) {
            console.error('Failed to finish interview:', error);
            alert('Failed to generate results. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (!role || !topic) {
        return (
            <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-400">Loading...</p>
                </div>
            </main>
        );
    }

    if (!isInterviewStarted) {
        return (
            <main className="min-h-screen bg-slate-950 text-white px-6 py-20">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl font-bold mb-4">
                        Ready to Start?
                    </h1>
                    <p className="text-slate-400 mb-8">
                        You're about to start a quick test on <span className="text-blue-400 font-semibold">{topic}</span> for <span className="text-blue-400 font-semibold">{role}</span>
                    </p>
                    <p className="text-slate-500 mb-12 text-sm">
                        The AI assistant will ask you {totalQuestions} questions. Answer naturally and you'll receive instant feedback.
                    </p>
                    <button
                        onClick={startInterview}
                        disabled={isLoading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-semibold text-lg transition"
                    >
                        {isLoading ? 'Starting...' : 'Start Interview'}
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-950 text-white px-6 py-16">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">{topic}</h1>
                        <p className="text-slate-400 text-sm">{role}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-mono mb-2">{formatTime(timeElapsed)}</div>
                        <div className="text-sm text-slate-400">
                            Question {questionIndex + 1} of {totalQuestions}
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Question Section */}
                    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                            <h2 className="text-xl font-semibold">AI Assistant</h2>
                        </div>
                        <p className="text-slate-300 text-lg leading-relaxed">
                            {currentQuestion}
                        </p>
                        
                        {answers.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-slate-800">
                                <h3 className="text-sm font-semibold text-slate-400 mb-3">Previous Feedback</h3>
                                {answers[answers.length - 1].evaluation && (
                                    <div className="bg-slate-800 p-4 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-green-400 font-semibold">
                                                Score: {answers[answers.length - 1].evaluation!.score}/100
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-300">
                                            {answers[answers.length - 1].evaluation!.feedback}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Answer Section */}
                    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
                        <h2 className="text-xl font-semibold mb-4">Your Answer</h2>
                        
                        <textarea
                            ref={textareaRef}
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Type your answer here... The AI will evaluate your response."
                            className="w-full h-64 bg-slate-800 border border-slate-700 rounded-lg p-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none mb-6"
                            disabled={isLoading}
                        />

                        <div className="flex gap-4">
                            <button
                                onClick={submitAnswer}
                                disabled={!answer.trim() || isLoading}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold transition"
                            >
                                {isLoading ? 'Processing...' : questionIndex === totalQuestions - 1 ? 'Submit & Finish' : 'Submit Answer'}
                            </button>
                        </div>

                        <div className="mt-6 text-sm text-slate-400">
                            <p>💡 Tip: Be specific and provide examples when possible. The AI evaluates clarity, technical depth, and communication.</p>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-8 bg-slate-900 p-6 rounded-2xl border border-slate-800">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-400">Progress</span>
                        <span className="text-sm text-slate-400">
                            {Math.round(((questionIndex + 1) / totalQuestions) * 100)}%
                        </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-3">
                        <div
                            className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                            style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        </main>
    );
}

