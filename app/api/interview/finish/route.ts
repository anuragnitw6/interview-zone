import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { interviewId, answers, role, topic } = await request.json();

        if (!interviewId || !answers || !Array.isArray(answers)) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Generate comprehensive results using AI
        // In production, this would call an AI service to analyze all answers
        const results = await generateResults(answers, role, topic);

        return NextResponse.json({
            interviewId,
            results
        });
    } catch (error) {
        console.error('Error finishing interview:', error);
        return NextResponse.json(
            { error: 'Failed to generate results' },
            { status: 500 }
        );
    }
}

async function generateResults(answers: any[], role: string, topic: string) {
    // Mock results generation - replace with AI service in production
    // This would analyze all answers and provide comprehensive feedback
    
    const totalScore = answers.reduce((sum, ans) => sum + (ans.evaluation?.score || 75), 0) / answers.length;
    const roundedScore = Math.round(totalScore);

    // Calculate category scores
    const communication = Math.min(95, roundedScore + Math.floor(Math.random() * 10) - 5);
    const clarity = Math.min(95, roundedScore + Math.floor(Math.random() * 10) - 5);
    const confidence = Math.min(95, roundedScore + Math.floor(Math.random() * 10) - 5);
    const technical = Math.min(95, roundedScore + Math.floor(Math.random() * 10) - 5);

    // Generate suggestions based on all answers
    const allStrengths = answers.flatMap(ans => ans.evaluation?.strengths || []);
    const allImprovements = answers.flatMap(ans => ans.evaluation?.improvements || []);

    const uniqueStrengths = [...new Set(allStrengths)].slice(0, 3);
    const uniqueImprovements = [...new Set(allImprovements)].slice(0, 4);

    return {
        overallScore: roundedScore,
        categoryScores: {
            communication,
            clarity,
            confidence,
            technical
        },
        strengths: uniqueStrengths.length > 0 ? uniqueStrengths : [
            'Good understanding of core concepts',
            'Clear communication style',
            'Well-structured responses'
        ],
        suggestions: uniqueImprovements.length > 0 ? uniqueImprovements : [
            'Provide more specific examples',
            'Elaborate on technical details',
            'Connect answers to real-world scenarios',
            'Practice time management for responses'
        ],
        detailedFeedback: `You demonstrated solid knowledge of ${topic} in the ${role} domain. Your answers showed good understanding, though there's room to add more depth and specific examples. Continue practicing to improve your confidence and technical depth.`
    };
}

