# Interview Zone

A comprehensive interview practice platform where candidates can choose their profession, select topics, and take AI-powered mock interviews with real-time evaluation and detailed feedback.

## Features

- **Role Selection**: Choose from multiple professions (Software Developer, Data Analyst, MBA/Management, Marketing, HR)
- **Topic-Based Tests**: Select specific topics within your chosen profession for focused practice
- **AI-Powered Interviews**: Interactive AI assistant that asks questions and evaluates answers in real-time
- **Camera & Audio Recording**: Answer questions using your camera and microphone - speak naturally like a real interview
- **Speech-to-Text**: Automatic transcription of your spoken answers using Web Speech API
- **Quick Results**: Get instant feedback after each question and comprehensive results at the end
- **Detailed Analytics**: Receive scores across multiple categories (Communication, Clarity, Confidence, Technical Depth)
- **Personalized Feedback**: Get strengths, improvement suggestions, and detailed feedback tailored to your performance
- **Dashboard**: Track your interview history, scores, and progress over time

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, pnpm, or bun

### Installation

1. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

2. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
interview-zone/
├── app/
│   ├── api/
│   │   └── interview/
│   │       ├── start/route.ts      # Start new interview session
│   │       ├── answer/route.ts     # Submit and evaluate answers
│   │       └── finish/route.ts     # Generate final results
│   ├── interview/
│   │   └── page.tsx                # Main interview interface
│   ├── topics/
│   │   └── page.tsx                # Topic selection page
│   ├── roles/
│   │   └── page.tsx                # Role selection page
│   ├── results/
│   │   └── page.tsx                # Results and feedback page
│   └── page.tsx                    # Landing page
```

## How It Works

1. **Select Role**: Choose your target profession from the roles page
2. **Choose Topic**: Select a specific topic within that profession
3. **Start Interview**: The AI assistant begins asking questions (camera/microphone access will be requested)
4. **Answer Questions**: Click "Start Recording" and speak your answers naturally - your speech will be transcribed automatically
5. **Get Feedback**: Receive instant evaluation after each answer
6. **View Results**: See comprehensive results with scores and suggestions
7. **Track Progress**: View your interview history and statistics on the Dashboard

## AI Integration

The application currently uses mock AI responses for demonstration. To integrate with a real AI service (e.g., OpenAI):

1. Add your API key to environment variables:
```bash
OPENAI_API_KEY=your_api_key_here
```

2. Update the API routes in `app/api/interview/` to use the actual AI service:
   - `start/route.ts`: Use AI to generate initial questions
   - `answer/route.ts`: Use AI to evaluate answers
   - `finish/route.ts`: Use AI to generate comprehensive results

Example integration with OpenAI:
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Use in your route handlers
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [
    { role: "system", content: "You are an interview assistant..." },
    { role: "user", content: "Generate a question about..." }
  ]
});
```

## Technologies Used

- **Next.js 16**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React 19**: Latest React features
- **Web Speech API**: Browser-based speech recognition for audio transcription
- **MediaRecorder API**: Audio/video recording capabilities
- **getUserMedia API**: Camera and microphone access

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Browser Compatibility

- **Camera & Microphone**: Requires HTTPS (or localhost) and user permission
- **Speech Recognition**: 
  - Chrome/Edge: Full support via Web Speech API
  - Firefox: Limited support (may require fallback)
  - Safari: Limited support
  - Mobile browsers: Varies by platform

Note: If speech recognition is not available, users can still record audio which can be transcribed server-side.

## Future Enhancements

- Server-side audio transcription for better accuracy
- Database integration for storing interview history
- User authentication and profiles
- Video recording playback
- More detailed analytics and insights
- Integration with multiple AI providers
- Export results as PDF
- Offline mode support

## License

This project is a starter package for building interview practice platforms.
