import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { interviewId, questionIndex, answer, role, topic } = await request.json();

        if (!interviewId || questionIndex === undefined || !answer) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Validate that answer is not empty or placeholder text
        const answerText = answer.trim();
        if (!answerText || answerText.length < 3) {
            return NextResponse.json(
                { error: 'Answer is too short or empty. Please provide a valid answer.' },
                { status: 400 }
            );
        }

        // Reject placeholder text
        const placeholderTexts = ['audio recorded answer', 'audio recorded', 'recording...', 'no answer'];
        if (placeholderTexts.some(placeholder => answerText.toLowerCase().includes(placeholder))) {
            return NextResponse.json(
                { error: 'No valid answer detected. Please record your answer again.' },
                { status: 400 }
            );
        }

        // Evaluate the answer using AI
        // In production, this would call an AI service like OpenAI
        const evaluation = await evaluateAnswer(answer, role, topic);

        // Generate next question or mark as complete
        const isComplete = questionIndex >= 4; // 5 questions total (0-4)
        const nextQuestion = isComplete 
            ? null 
            : generateNextQuestion(role, topic, questionIndex + 1);

        return NextResponse.json({
            evaluation,
            nextQuestion,
            isComplete,
            questionIndex: questionIndex + 1
        });
    } catch (error) {
        console.error('Error processing answer:', error);
        return NextResponse.json(
            { error: 'Failed to process answer' },
            { status: 500 }
        );
    }
}

async function evaluateAnswer(answer: string, role: string, topic: string) {
    // Mock evaluation - replace with AI service in production
    // This would typically call OpenAI API to evaluate the answer
    
    // Simulate AI evaluation
    const score = Math.floor(Math.random() * 20) + 70; // 70-90 range
    const strengths = [
        'Clear explanation of concepts',
        'Good use of examples',
        'Well-structured response'
    ];
    const improvements = [
        'Could provide more specific examples',
        'Consider explaining the "why" behind your approach',
        'Add more technical depth where applicable'
    ];

    return {
        score,
        strengths: strengths.slice(0, Math.floor(Math.random() * 2) + 1),
        improvements: improvements.slice(0, Math.floor(Math.random() * 2) + 1),
        feedback: `Your answer demonstrates understanding of ${topic}. ${improvements[0]}.`
    };
}

function generateNextQuestion(role: string, topic: string, questionIndex: number): string {
    // Mock question generation - replace with AI service in production
    const questionTemplates: Record<string, Record<string, string[]>> = {
        'Software Developer': {
            'JavaScript Fundamentals': [
                'Explain the difference between let, const, and var in JavaScript.',
                'What is closure in JavaScript? Can you provide an example?',
                'How does the event loop work in JavaScript?',
                'What are promises and how do they differ from callbacks?',
                'Explain async/await and when you would use it.'
            ],
            'React & Frontend': [
                'What are the key differences between class components and functional components in React?',
                'Explain the React component lifecycle and hooks.',
                'How would you optimize a React application for performance?',
                'What is the virtual DOM and how does React use it?',
                'How do you manage state in a large React application?'
            ]
        }
    };

    const questions = questionTemplates[role]?.[topic] || [
        `Tell me about your experience with ${topic}.`,
        `What are the key concepts you should know about ${topic}?`,
        `How would you approach a problem related to ${topic}?`,
        `Can you provide an example of ${topic} in practice?`,
        `What challenges have you faced with ${topic}?`
    ];

    return questions[questionIndex] || questions[questionIndex % questions.length];
}

