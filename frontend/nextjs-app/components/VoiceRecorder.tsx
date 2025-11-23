import React, { useState, useRef, useEffect } from 'react';
import { Button } from './Button';

interface VoiceRecorderProps {
  onTranscriptComplete: (transcript: string) => void;
  onAudioComplete?: (audioBlob: Blob) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onTranscriptComplete,
  onAudioComplete,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioURL, setAudioURL] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);

        if (onAudioComplete) {
          onAudioComplete(blob);
        }

        // For demo purposes, create a mock transcript
        // In production, this would be sent to ElevenLabs for transcription
        const mockTranscript = 'I\'m feeling overwhelmed with work and need to find better balance...';
        onTranscriptComplete(mockTranscript);

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please grant permission and try again.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-xl">
        {/* Recording Indicator */}
        {isRecording ? (
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
                <svg
                  className="w-12 h-12 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="absolute inset-0 w-24 h-24 bg-red-500 rounded-full animate-ping opacity-20"></div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
              {formatTime(recordingTime)}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Recording in progress...
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-24 h-24 bg-lumi-care rounded-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Ready to record
            </p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex justify-center space-x-4">
        {!isRecording ? (
          <Button onClick={startRecording} size="lg" fullWidth>
            🎤 Start Recording
          </Button>
        ) : (
          <Button onClick={stopRecording} variant="danger" size="lg" fullWidth>
            ⏹ Stop Recording
          </Button>
        )}
      </div>

      {/* Audio Playback */}
      {audioURL && !isRecording && (
        <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
            Recording complete
          </p>
          <audio src={audioURL} controls className="w-full" />
        </div>
      )}

      {/* Info */}
      <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
        <p>💡 Click to start recording, then speak your thoughts.</p>
        <p>Your voice will be transcribed and analyzed for emotional support.</p>
      </div>
    </div>
  );
};

export default VoiceRecorder;
