# Interview Zone

A comprehensive interview practice platform where candidates can choose their profession, select topics, and take AI-powered mock interviews with real-time evaluation and detailed feedback.

## Features

- **Role Selection**: Choose from multiple professions (Software Developer, Data Analyst, MBA/Management, Marketing, HR)
- **Topic-Based Tests**: Select specific topics within your chosen profession for focused practice
- **AI-Powered Interviews**: Interactive AI assistant that asks questions and evaluates answers in real-time
- **Quick Results**: Get instant feedback after each question and comprehensive results at the end
- **Detailed Analytics**: Receive scores across multiple categories (Communication, Clarity, Confidence, Technical Depth)
- **Personalized Feedback**: Get strengths, improvement suggestions, and detailed feedback tailored to your performance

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
3. **Start Interview**: The AI assistant begins asking questions
4. **Answer Questions**: Type your answers naturally
5. **Get Feedback**: Receive instant evaluation after each answer
6. **View Results**: See comprehensive results with scores and suggestions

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

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Future Enhancements

- Real-time voice/video recording
- Database integration for storing interview history
- User authentication and profiles
- Progress tracking over time
- More detailed analytics and insights
- Integration with multiple AI providers
- Export results as PDF

## License

This project is a starter package for building interview practice platforms.
