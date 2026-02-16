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
    const [recordingTime, setRecordingTime] = useState(0);
    
    // Camera and audio states
    const [isRecording, setIsRecording] = useState(false);
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    
    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recognitionRef = useRef<any>(null);
    const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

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

    useEffect(() => {
        // Initialize speech recognition if available
        if (typeof window !== 'undefined') {
            const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
            
            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition();
                recognitionRef.current.continuous = true;
                recognitionRef.current.interimResults = true;
                recognitionRef.current.lang = 'en-US';

                recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
                    let finalTranscript = '';

                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const result = event.results[i];
                        if (result.isFinal) {
                            finalTranscript += result[0].transcript + ' ';
                        }
                    }
                    setTranscript(prev => prev + finalTranscript);
                };

                recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
                    console.error('Speech recognition error:', event.error);
                    if (event.error === 'not-allowed') {
                        alert('Microphone access denied. Please allow microphone access to use voice recording.');
                    }
                };
            }
        }

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {
                    // Ignore errors when stopping
                }
            }
        };
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            // Stop MediaRecorder
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                try {
                    mediaRecorderRef.current.stop();
                } catch (e) {
                    // Ignore errors
                }
            }

            // Stop speech recognition
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {
                    // Ignore errors
                }
            }

            // Stop recording timer
            if (recordingIntervalRef.current) {
                clearInterval(recordingIntervalRef.current);
            }

            // Stop all media tracks
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }

            // Stop video tracks
            if (videoRef.current?.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }
        };
    }, []);

    const getSupportedMimeType = (): string | null => {
        const types = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/mp4',
            'audio/ogg;codecs=opus',
            'audio/wav',
            'audio/ogg',
            '' // Empty string means browser default
        ];

        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }
        return null; // Browser will use default
    };

    const requestCameraPermission = async () => {
        try {
            // Stop existing stream if any
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }

            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: true, 
                audio: true 
            });
            
            streamRef.current = stream;
            setHasPermission(true);
            setIsCameraOn(true);
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error('Error accessing camera/microphone:', error);
            setHasPermission(false);
            alert('Please allow camera and microphone access to continue.');
        }
    };

    const startRecording = async () => {
        try {
            // Get or request stream
            let stream = streamRef.current;
            
            if (!stream || stream.getTracks().some(track => track.readyState === 'ended')) {
                // Request new stream if we don't have one or it's ended
                stream = await navigator.mediaDevices.getUserMedia({ 
                    video: true, 
                    audio: true 
                });
                streamRef.current = stream;
                setHasPermission(true);
                setIsCameraOn(true);
            }
            
            // Ensure stream is active
            const audioTracks = stream.getAudioTracks();
            if (audioTracks.length === 0) {
                throw new Error('No audio track available');
            }

            // Check if any audio track is active
            const activeAudioTrack = audioTracks.find(track => track.readyState === 'live');
            if (!activeAudioTrack) {
                throw new Error('Audio track is not active');
            }
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            // Stop and cleanup existing MediaRecorder if any
            if (mediaRecorderRef.current) {
                try {
                    if (mediaRecorderRef.current.state !== 'inactive') {
                        mediaRecorderRef.current.stop();
                    }
                } catch (e) {
                    // Ignore errors when stopping
                }
                mediaRecorderRef.current = null;
            }

            // Create an audio-only stream for MediaRecorder
            // Some browsers have issues with video+audio streams
            const audioOnlyStream = new MediaStream();
            audioTracks.forEach(track => {
                audioOnlyStream.addTrack(track);
            });

            // Wait a bit to ensure stream is fully ready
            await new Promise(resolve => setTimeout(resolve, 100));

            // Get supported MIME type
            const mimeType = getSupportedMimeType();
            
            // Create MediaRecorder with audio-only stream
            let mediaRecorder: MediaRecorder;
            let options: MediaRecorderOptions | undefined;
            
            if (mimeType) {
                options = { mimeType };
            }

            // Try creating MediaRecorder with different approaches
            try {
                if (options) {
                    mediaRecorder = new MediaRecorder(audioOnlyStream, options);
                } else {
                    mediaRecorder = new MediaRecorder(audioOnlyStream);
                }
            } catch (e: any) {
                console.warn('Failed to create MediaRecorder with options, trying default:', e);
                try {
                    // Try with just audio/webm
                    mediaRecorder = new MediaRecorder(audioOnlyStream, { mimeType: 'audio/webm' });
                } catch (e2) {
                    // Last resort: browser default
                    mediaRecorder = new MediaRecorder(audioOnlyStream);
                }
            }
            
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onerror = (event: any) => {
                console.error('MediaRecorder error:', event);
                setIsRecording(false);
                if (recordingIntervalRef.current) {
                    clearInterval(recordingIntervalRef.current);
                }
                alert('An error occurred during recording. Please try again.');
            };

            mediaRecorder.onstop = () => {
                // Cleanup handled in stopRecording
            };

            // Wait a bit more before starting
            await new Promise(resolve => setTimeout(resolve, 50));

            // Start recording with error handling
            try {
                // Check if MediaRecorder is in a valid state to start
                if (mediaRecorder.state === 'inactive') {
                    // Try starting without timeslice first (some browsers prefer this)
                    try {
                        mediaRecorder.start();
                    } catch (e: any) {
                        // If that fails, try with timeslice
                        console.warn('Starting without timeslice failed, trying with timeslice:', e);
                        mediaRecorder.start(1000); // Collect data every second
                    }
                } else {
                    throw new Error(`MediaRecorder is in ${mediaRecorder.state} state`);
                }
            } catch (e: any) {
                console.error('Error starting MediaRecorder:', e);
                console.error('MediaRecorder state:', mediaRecorder.state);
                console.error('Stream tracks:', audioOnlyStream.getTracks().map(t => ({
                    kind: t.kind,
                    readyState: t.readyState,
                    enabled: t.enabled
                })));
                throw new Error(`Failed to start recording: ${e.message}`);
            }

            setIsRecording(true);
            setTranscript('');
            setRecordingTime(0);

            // Start speech recognition
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.start();
                } catch (e: any) {
                    console.warn('Speech recognition already started or error:', e);
                    // Continue without speech recognition if it fails
                }
            }

            // Start recording timer
            recordingIntervalRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (error: any) {
            console.error('Error starting recording:', error);
            setIsRecording(false);
            alert(`Failed to start recording: ${error.message || 'Please check your permissions and try again.'}`);
        }
    };

    const stopRecording = () => {
        if (isRecording) {
            setIsRecording(false);

            // Stop MediaRecorder
            if (mediaRecorderRef.current) {
                try {
                    if (mediaRecorderRef.current.state !== 'inactive') {
                        mediaRecorderRef.current.stop();
                    }
                } catch (e) {
                    console.error('Error stopping MediaRecorder:', e);
                }
            }

            // Stop speech recognition
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {
                    // Ignore errors
                }
            }

            // Stop recording timer
            if (recordingIntervalRef.current) {
                clearInterval(recordingIntervalRef.current);
                recordingIntervalRef.current = null;
            }

            // Note: Don't stop the stream tracks here - keep camera on for next question
            // Only stop tracks when interview ends or component unmounts

            // Use transcript as answer only if there's actual content
            if (transcript.trim()) {
                setAnswer(transcript);
            } else {
                // Clear answer if no transcript - user needs to record again
                setAnswer('');
            }
        }
    };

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
            
            // Request camera permission when interview starts
            await requestCameraPermission();
        } catch (error) {
            console.error('Failed to start interview:', error);
            alert('Failed to start interview. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const submitAnswer = async () => {
        // Get the actual answer from transcript or answer state
        const actualAnswer = (transcript.trim() || answer.trim()).trim();
        
        // Validate that we have a real answer (not empty and not placeholder text)
        if (!actualAnswer || actualAnswer.length < 3 || !interviewId) {
            alert('Please record your answer before submitting. Make sure you speak clearly into the microphone.');
            return;
        }

        // Additional check: reject placeholder text if it somehow got through
        const placeholderTexts = ['audio recorded answer', 'audio recorded', 'recording...'];
        if (placeholderTexts.some(placeholder => actualAnswer.toLowerCase().includes(placeholder))) {
            alert('No valid answer detected. Please record your answer again by clicking "Start Recording" and speaking your response.');
            return;
        }

        setIsLoading(true);
        const currentAnswer = actualAnswer;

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

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to submit answer');
            }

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
                setTranscript('');
                setRecordingTime(0);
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
            
            // Save to interview history
            const historyItem = {
                id: interviewId,
                role,
                topic,
                date: new Date().toISOString(),
                score: data.results.overallScore
            };
            
            const existingHistory = localStorage.getItem('interviewHistory');
            const history = existingHistory ? JSON.parse(existingHistory) : [];
            history.unshift(historyItem);
            localStorage.setItem('interviewHistory', JSON.stringify(history.slice(0, 50))); // Keep last 50
            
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
                        The AI assistant will ask you {totalQuestions} questions. Answer using your camera and microphone - speak naturally and you'll receive instant feedback.
                    </p>
                    <button
                        onClick={startInterview}
                        disabled={isLoading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-semibold text-lg transition"
                    >
                        {isLoading ? 'Starting...' : 'Start Interview'}
                    </button>
                    <p className="text-xs text-slate-500 mt-4">
                        You'll be asked to allow camera and microphone access
                    </p>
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

                    {/* Video & Recording Section */}
                    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
                        <h2 className="text-xl font-semibold mb-4">Your Answer</h2>
                        
                        {/* Video Preview */}
                        <div className="relative mb-6">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="w-full h-64 bg-black rounded-lg object-cover"
                            />
                            {!isCameraOn && (
                                <div className="absolute inset-0 flex items-center justify-center bg-slate-900 rounded-lg">
                                    <div className="text-center">
                                        <div className="text-4xl mb-2">📹</div>
                                        <p className="text-slate-400 text-sm">Camera Preview</p>
                                    </div>
                                </div>
                            )}
                            {isRecording && (
                                <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                    <span className="text-sm font-semibold">Recording</span>
                                </div>
                            )}
                        </div>

                        {/* Recording Timer */}
                        {isRecording && (
                            <div className="text-center mb-4">
                                <div className="text-2xl font-mono text-red-400">
                                    {formatTime(recordingTime)}
                                </div>
                            </div>
                        )}

                        {/* Transcript Display */}
                        {(transcript.trim() || answer.trim()) ? (
                            <div className="mb-6 bg-slate-800 p-4 rounded-lg max-h-32 overflow-y-auto">
                                <p className="text-sm text-slate-400 mb-1">Transcript:</p>
                                <p className="text-slate-200 text-sm">
                                    {transcript.trim() || answer.trim()}
                                </p>
                            </div>
                        ) : (
                            <div className="mb-6 bg-slate-800/50 p-4 rounded-lg border border-slate-700 border-dashed">
                                <p className="text-sm text-slate-500 text-center">
                                    {isRecording ? '🎤 Listening... Speak your answer' : 'No answer recorded yet. Click "Start Recording" to begin.'}
                                </p>
                            </div>
                        )}

                        {/* Recording Controls */}
                        <div className="flex gap-4 mb-6">
                            {!isRecording ? (
                                <button
                                    onClick={startRecording}
                                    disabled={isLoading}
                                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2"
                                >
                                    <span>🎤</span>
                                    Start Recording
                                </button>
                            ) : (
                                <button
                                    onClick={stopRecording}
                                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2"
                                >
                                    <span>⏹️</span>
                                    Stop Recording
                                </button>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            onClick={submitAnswer}
                            disabled={
                                (!answer.trim() && !transcript.trim()) || 
                                (answer.trim().length < 3 && transcript.trim().length < 3) ||
                                isLoading || 
                                isRecording
                            }
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold transition"
                        >
                            {isLoading ? 'Processing...' : questionIndex === totalQuestions - 1 ? 'Submit & Finish' : 'Submit Answer'}
                        </button>

                        <div className="mt-6 text-sm text-slate-400">
                            <p>💡 Tip: Speak clearly and naturally. Your audio will be transcribed and evaluated by the AI assistant.</p>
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
