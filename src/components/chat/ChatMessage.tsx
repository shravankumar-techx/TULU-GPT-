import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Copy,
  Check,
  Play,
  Pause,
  Mic,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Message } from '../../types/chat';
import { BrandLogo } from '../brand/BrandLogo';
import { useMagnetic, useScrollReveal } from '../../hooks/useMotion';
import { formatDuration, formatMessageTime } from '../../utils/format';

interface ChatMessageProps {
  message: Message;
  onRetry?: () => void;
  isLastAssistant?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onRetry,
  isLastAssistant = false,
}) => {
  const isUser = message.role === 'user';
  const isError = message.isError;
  const isVoice = message.inputType === 'voice';

  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { ref: revealRef, isVisible } = useScrollReveal<HTMLDivElement>(0);
  const copyMagnetic = useMagnetic<HTMLButtonElement>(0.2, 3);
  const playMagnetic = useMagnetic<HTMLButtonElement>(0.18, 3);

  const attachAudioListeners = (audio: HTMLAudioElement) => {
    audio.onplay = () => setIsPlayingAudio(true);
    audio.onpause = () => setIsPlayingAudio(false);
    audio.onended = () => {
      setIsPlayingAudio(false);
      setAudioCurrentTime(0);
    };
    audio.ontimeupdate = () => setAudioCurrentTime(audio.currentTime);
    audio.onloadedmetadata = () => {
      if (!Number.isNaN(audio.duration) && Number.isFinite(audio.duration)) {
        setAudioDuration(audio.duration);
      }
    };
  };

  useEffect(() => {
    const audioData = message.audio;
    const audioSrc =
      message.audioUrl ||
      (audioData?.base64
        ? `data:${audioData.mimeType || 'audio/webm'};base64,${audioData.base64}`
        : null);

    if (audioSrc && !audioRef.current) {
      const audio = new Audio(audioSrc);
      audioRef.current = audio;
      attachAudioListeners(audio);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [message.audio, message.audioUrl]);

  const toggleAudioPlayback = () => {
    if (!audioRef.current) {
      const audioData = message.audio;
      const audioSrc =
        message.audioUrl ||
        (audioData?.base64
          ? `data:${audioData.mimeType || 'audio/webm'};base64,${audioData.base64}`
          : null);
      if (!audioSrc) return;

      const audio = new Audio(audioSrc);
      audioRef.current = audio;
      attachAudioListeners(audio);
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlayingAudio) {
      audio.pause();
    } else {
      audio.play().catch((err) => {
        console.warn('Playback error or interaction required:', err);
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  if (isUser) {
    const displayText = message.isVoicePending
      ? '🎤 Voice message...'
      : message.transcript || message.content;

    return (
      <div
        ref={revealRef}
        className={`flex justify-end items-end gap-2.5 my-5 group transition-opacity duration-300 ${
          isVisible ? 'animate-msg-user opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex flex-col items-end max-w-[85%] md:max-w-[75%]">
          <div className="bg-[#282A2C]/95 backdrop-blur-sm text-[#E3E3E3] px-5 py-3 rounded-2xl sm:rounded-3xl rounded-br-sm border border-[#3C4043]/90 hover:border-[#4E82EE]/40 shadow-sm hover:shadow-[0_6px_22px_-6px_rgba(78,130,238,0.18)] transition-all duration-200 text-[15px] sm:text-base leading-relaxed break-words whitespace-pre-wrap font-normal">
            {isVoice && (
              <div className="flex items-center gap-1.5 text-xs text-purple-300 mb-1 font-medium">
                <Mic className="w-3.5 h-3.5 text-cyan-400" />
                <span>Voice input</span>
                {message.isVoicePending && (
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 motion-safe:animate-pulse ml-1" />
                )}
              </div>
            )}
            <p className={message.isVoicePending ? 'italic text-gray-400' : ''}>
              {displayText}
            </p>
          </div>
          <span className="text-[11px] font-mono text-gray-500 mt-1 mr-2">
            {formatMessageTime(message.timestamp)}
          </span>
        </div>
      </div>
    );
  }

  const hasAudio = !!(message.audio?.base64 || message.audioUrl);

  return (
    <div
      ref={revealRef}
      className={`flex items-start gap-3.5 my-7 group transition-opacity duration-300 ${
        isVisible ? 'animate-msg-ai opacity-100' : 'opacity-0'
      }`}
    >
      <div className="shrink-0 mt-1 relative">
        {isError ? (
          <div className="w-7 h-7 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AlertCircle className="w-4 h-4" />
          </div>
        ) : (
          <BrandLogo size={32} glow={true} active={isLastAssistant || isPlayingAudio} />
        )}
      </div>

      <div className="flex-1 min-w-0 max-w-full">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-semibold text-xs sm:text-sm text-white">
            {isError ? 'Notice' : 'TULU GPT'}
          </span>
          <span className="text-[11px] font-mono text-gray-500">
            {formatMessageTime(message.timestamp)}
          </span>
        </div>

        {isError ? (
          <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-rose-200 text-sm space-y-2.5">
            <p className="leading-relaxed font-mono text-xs">{message.content}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="magnetic-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-rose-600 hover:bg-rose-500 text-white hover:shadow-md transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry request
              </button>
            )}
          </div>
        ) : (
          <div className="text-[#E3E3E3]">
            <div className="prose-gemini overflow-x-auto">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ node, ...props }) => (
                    <a
                      {...props}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-[#9B72CF] underline font-medium transition-colors"
                    />
                  ),
                  code: ({ node, className, children, ...props }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    const isInline = !match && !String(children).includes('\n');
                    if (isInline) {
                      return (
                        <code
                          {...props}
                          className="bg-[#282A2C] text-[#C3ECF6] px-1.5 py-0.5 rounded font-mono text-xs sm:text-sm border border-[#3C4043]"
                        >
                          {children}
                        </code>
                      );
                    }
                    return (
                      <div className="relative my-3 rounded-xl overflow-hidden border border-[#2C2D2E] bg-[#18191B] shadow-md">
                        <div className="bg-[#242527] text-gray-400 px-3.5 py-1.5 text-xs font-mono flex justify-between items-center select-none border-b border-[#2C2D2E]">
                          <span>{match ? match[1] : 'code'}</span>
                        </div>
                        <pre className="p-4 text-[#E3E3E3] overflow-x-auto text-xs sm:text-sm font-mono">
                          <code {...props}>{children}</code>
                        </pre>
                      </div>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#2C2D2E]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              {hasAudio ? (
                <div className="flex items-center gap-2">
                  <button
                    ref={playMagnetic.ref}
                    {...playMagnetic.magneticProps}
                    type="button"
                    onClick={toggleAudioPlayback}
                    className={`magnetic-btn inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium ${
                      isPlayingAudio
                        ? 'bg-gradient-to-r from-[#38BDF8] via-[#4E82EE] to-[#9B72CF] text-white shadow-gemini-glow'
                        : 'bg-[#282A2C] hover:bg-[#323438] text-gray-200 border border-[#3C4043] hover:border-cyan-400/40'
                    }`}
                    title={isPlayingAudio ? 'Pause audio' : 'Play audio response'}
                  >
                    {isPlayingAudio ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Pause voice</span>
                        <span className="inline-flex items-end gap-0.5 h-3 ml-0.5" aria-hidden="true">
                          <span className="w-0.5 h-3 bg-white rounded-full eq-bar eq-bar-1" />
                          <span className="w-0.5 h-3 bg-white rounded-full eq-bar eq-bar-2" />
                          <span className="w-0.5 h-3 bg-white rounded-full eq-bar eq-bar-3" />
                        </span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
                        <span>Replay voice</span>
                      </>
                    )}
                  </button>

                  {audioDuration > 0 && (
                    <span className="text-[11px] font-mono text-gray-400 tabular-nums">
                      {formatDuration(audioCurrentTime)} / {formatDuration(audioDuration)}
                    </span>
                  )}
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  ref={copyMagnetic.ref}
                  {...copyMagnetic.magneticProps}
                  type="button"
                  onClick={handleCopy}
                  className="magnetic-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-gray-400 hover:text-white hover:bg-[#282A2C] hover:border-[#3C4043] border border-transparent text-xs"
                  title="Copy reply text"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400 scale-110 transition-transform" />
                      <span className="text-emerald-400 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
