import React, { useRef, useEffect, useState } from 'react';
import { ArrowUp, Mic, X, Check, Square } from 'lucide-react';
import { useMagnetic } from '../../hooks/useMotion';
import { formatDuration } from '../../utils/format';

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSendText: () => void;
  onSendVoice: (blob: Blob) => void;
  onCancelRequest?: () => void;
  onError: (errorMsg: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSendText,
  onSendVoice,
  onCancelRequest,
  onError,
  isLoading,
  disabled = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const micMagnetic = useMagnetic<HTMLButtonElement>(0.22, 4);
  const sendMagnetic = useMagnetic<HTMLButtonElement>(0.22, 4);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${Math.min(Math.max(scrollHeight, 24), 160)}px`;
    }
  }, [value]);

  useEffect(() => {
    return () => {
      stopTracksAndTimer();
    };
  }, []);

  const stopTracksAndTimer = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const handleStartRecording = async () => {
    if (isLoading || disabled) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError('Audio recording is not supported in this browser. Please use Google Chrome, Edge, or Firefox.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined' && !MediaRecorder.isTypeSupported('audio/webm')) {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
          mimeType = 'audio/ogg;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        }
      }

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onerror = (e) => {
        console.error('MediaRecorder error:', e);
        onError('An error occurred during microphone recording.');
        handleCancelRecording();
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordingDuration(0);

      timerRef.current = window.setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (err: unknown) {
      console.error('Microphone access denied or error:', err);
      const errName = (err as Error)?.name;
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        onError('Microphone permission was denied. Please allow microphone access in your browser settings.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        onError('No microphone hardware was detected on this device.');
      } else {
        onError(`Microphone error: ${(err as Error)?.message || 'Unable to access microphone.'}`);
      }
      stopTracksAndTimer();
      setIsRecording(false);
    }
  };

  const handleCancelRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {
        // ignore
      }
    }
    stopTracksAndTimer();
    audioChunksRef.current = [];
    mediaRecorderRef.current = null;
    setIsRecording(false);
    setRecordingDuration(0);
  };

  const handleSendRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      handleCancelRecording();
      return;
    }

    recorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      stopTracksAndTimer();
      setIsRecording(false);
      setRecordingDuration(0);
      mediaRecorderRef.current = null;

      if (audioBlob.size > 0) {
        onSendVoice(audioBlob);
      } else {
        onError('Recorded audio was empty. Please try speaking again.');
      }
    };

    try {
      recorder.stop();
    } catch (err) {
      console.error('Failed to stop recorder cleanly:', err);
      handleCancelRecording();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSendText();
      }
    }
  };

  const hasContent = value.trim().length > 0;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 pt-1">
      <div
        className={`relative rounded-3xl bg-[#1E1F20]/95 backdrop-blur-md border transition-all duration-300 shadow-pill-dock ${
          isRecording
            ? 'border-purple-500/60 glow-mic-active'
            : 'border-[#2C2D2E] hover:border-[#3C4043] focus-within:border-cyan-400/50 focus-within:ring-2 focus-within:ring-cyan-400/15 focus-within:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.9),0_0_24px_-4px_rgba(56,189,248,0.2)]'
        }`}
      >
        {isRecording ? (
          <div className="flex items-center justify-between px-5 py-3.5 min-h-[58px] animate-fluid">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500" />
              </span>
              <span className="font-mono text-sm font-semibold text-rose-300 tabular-nums">
                {formatDuration(recordingDuration)}
              </span>
              <span className="hidden sm:inline text-xs text-gray-400">
                Listening in Tulu / Kannada / English...
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 h-6 px-2">
              {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50].map((h, i) => (
                <span
                  key={i}
                  className="wave-bar w-1 rounded-full bg-gradient-to-t from-rose-500 via-purple-500 to-cyan-400 motion-safe:animate-wave"
                  style={{
                    height: `${h}%`,
                    animationDuration: `${0.8 + (i % 4) * 0.25}s`,
                  }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelRecording}
                className="magnetic-btn p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
                title="Discard recording"
                aria-label="Discard recording"
              >
                <X className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleSendRecording}
                className="magnetic-btn p-2 rounded-full bg-gradient-to-r from-purple-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white shadow-mic-glow"
                title="Send voice message"
                aria-label="Send voice message"
              >
                <Check className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-end gap-2 px-4 py-2.5 min-h-[56px]">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask TULU GPT..."
              rows={1}
              disabled={isLoading || disabled}
              className="flex-1 py-1 px-2 bg-transparent resize-none text-[15px] sm:text-base text-[#E3E3E3] placeholder-gray-500 focus:outline-none disabled:opacity-50 max-h-[160px] overflow-y-auto leading-relaxed transition-[height] duration-150 ease-out"
            />

            <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
              <button
                ref={micMagnetic.ref}
                {...micMagnetic.magneticProps}
                type="button"
                onClick={handleStartRecording}
                disabled={isLoading || disabled}
                className="magnetic-btn p-2.5 rounded-full text-gray-400 hover:text-white hover:bg-[#282A2C] hover:shadow-[0_0_16px_rgba(155,114,207,0.28)] disabled:opacity-40 disabled:cursor-not-allowed group relative"
                title="Record voice message"
                aria-label="Record voice message"
              >
                <div className="group-hover:scale-110 transition-transform duration-200">
                  <Mic className="w-5 h-5 group-hover:text-cyan-400 transition-colors" />
                </div>
              </button>

              {isLoading && onCancelRequest ? (
                <button
                  type="button"
                  onClick={onCancelRequest}
                  className="magnetic-btn p-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-md"
                  title="Stop generation"
                  aria-label="Stop generation"
                >
                  <Square className="w-4 h-4 fill-white" />
                </button>
              ) : (
                <button
                  ref={sendMagnetic.ref}
                  {...sendMagnetic.magneticProps}
                  type="button"
                  onClick={onSendText}
                  disabled={!hasContent || isLoading || disabled}
                  className={`magnetic-btn p-2.5 rounded-full flex items-center justify-center ${
                    hasContent && !isLoading
                      ? 'bg-gradient-to-tr from-white to-gray-100 text-gray-950 hover:shadow-[0_0_20px_rgba(56,189,248,0.4)] cursor-pointer scale-100'
                      : 'bg-[#282A2C] text-gray-500 cursor-not-allowed opacity-50 scale-95'
                  }`}
                  title="Send message"
                  aria-label="Send message"
                >
                  <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="text-center mt-2">
        <span className="text-[11px] text-gray-500 font-normal">
          TULU GPT may display helpful information. Verify important coastal or language details.
        </span>
      </div>
    </div>
  );
};
