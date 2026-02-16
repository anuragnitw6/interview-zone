import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { role, topic } = await request.json();

        if (!role || !topic) {
            return NextResponse.json(
                { error: 'Role and topic are required' },
                { status: 400 }
            );
        }

        // Generate initial question based on role and topic
        // In production, this would call an AI service like OpenAI
        const initialQuestion = generateInitialQuestion(role, topic);

        return NextResponse.json({
            interviewId: `interview_${Date.now()}`,
            role,
            topic,
            currentQuestion: initialQuestion,
            questionIndex: 0,
            totalQuestions: 5,
            answers: []
        });
    } catch (error) {
        console.error('Error starting interview:', error);
        return NextResponse.json(
            { error: 'Failed to start interview' },
            { status: 500 }
        );
    }
}

function generateInitialQuestion(role: string, topic: string): string {
    // Mock question generation - replace with AI service in production
    const questionTemplates: Record<string, Record<string, string[]>> = {
        'Software Developer': {
            'JavaScript Fundamentals': [
                'Explain the difference between let, const, and var in JavaScript.',
                'What is closure in JavaScript? Can you provide an example?',
                'How does the event loop work in JavaScript?'
            ],
            'React & Frontend': [
                'What are the key differences between class components and functional components in React?',
                'Explain the React component lifecycle and hooks.',
                'How would you optimize a React application for performance?'
            ],
            'Node.js & Backend': [
                'Explain the difference between blocking and non-blocking I/O in Node.js.',
                'How do you handle errors in an asynchronous Node.js application?',
                'What is middleware in Express.js and how would you use it?'
            ]
        }
    };

    const questions = questionTemplates[role]?.[topic] || [
        `Tell me about your experience with ${topic}.`,
        `What are the key concepts you should know about ${topic}?`,
        `How would you approach a problem related to ${topic}?`
    ];

    return questions[0] || `Tell me about ${topic} in the context of ${role}.`;
}

