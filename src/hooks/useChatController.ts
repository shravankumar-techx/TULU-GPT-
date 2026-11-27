import { useState, useEffect, useRef, useCallback } from 'react';
import { Message, ChatSession, WebhookEnvironment } from '../types/chat';
import {
  sendTextMessage,
  sendVoiceMessage,
  getOrCreateSessionId,
  createNewSessionId,
  setActiveSessionId,
  getStoredEnvironment,
  setStoredEnvironment,
  SESSIONS_LIST_STORAGE_KEY,
  generateUUID,
} from '../services/n8nApi';
import { playAudioSafely } from '../utils/audio';

export interface ToastError {
  message: string;
  showTestHint?: boolean;
}

/**
 * Manages TULU GPT conversation state, persistent localStorage sessions,
 * webhook environment toggling, and text/voice request lifecycles.
 */
export function useChatController() {
  const [activeSessionId, setActiveSessionIdState] = useState<string>(() =>
    getOrCreateSessionId()
  );
  const [environment, setEnvironment] = useState<WebhookEnvironment>(() =>
    getStoredEnvironment()
  );
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(SESSIONS_LIST_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
    return [];
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingType, setLoadingType] = useState<'text' | 'voice'>('text');
  const [toastError, setToastError] = useState<ToastError | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const current = sessions.find((s) => s.id === activeSessionId);
    setMessages(current ? current.messages : []);
  }, [activeSessionId, sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_LIST_STORAGE_KEY, JSON.stringify(sessions));
    } catch (err) {
      console.error('Failed to save sessions:', err);
    }
  }, [sessions]);

  const handleToggleEnvironment = useCallback((env: WebhookEnvironment) => {
    setEnvironment(env);
    setStoredEnvironment(env);
  }, []);

  const syncEnvironmentFromStorage = useCallback(() => {
    setEnvironment(getStoredEnvironment());
  }, []);

  const updateSessionWithMessages = useCallback(
    (sessionId: string, newMessages: Message[], firstUserPrompt?: string) => {
      setSessions((prev) => {
        const index = prev.findIndex((s) => s.id === sessionId);
        const now = Date.now();

        if (index >= 0) {
          const copy = [...prev];
          copy[index] = {
            ...copy[index],
            updatedAt: now,
            messages: newMessages,
            title:
              copy[index].title ||
              (firstUserPrompt ? firstUserPrompt.slice(0, 36) : 'Chat'),
          };
          return copy;
        }

        const newSession: ChatSession = {
          id: sessionId,
          title: firstUserPrompt ? firstUserPrompt.slice(0, 36) : 'Chat',
          createdAt: now,
          updatedAt: now,
          messages: newMessages,
        };
        return [newSession, ...prev];
      });
    },
    []
  );

  const handleNewChat = useCallback(() => {
    if (isLoading && abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const newSessionId = createNewSessionId();
    setActiveSessionIdState(newSessionId);
    setMessages([]);
    setInputValue('');
    setToastError(null);
  }, [isLoading]);

  const handleSelectSession = useCallback(
    (id: string) => {
      if (isLoading && abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      setActiveSessionId(id);
      setActiveSessionIdState(id);
      setToastError(null);
    },
    [isLoading]
  );

  const handleDeleteSession = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const updated = sessions.filter((s) => s.id !== id);
      setSessions(updated);

      if (activeSessionId === id) {
        if (updated.length > 0) {
          handleSelectSession(updated[0].id);
        } else {
          handleNewChat();
        }
      }
    },
    [sessions, activeSessionId, handleSelectSession, handleNewChat]
  );

  const handleRenameSession = useCallback((id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, title: newTitle, updatedAt: Date.now() } : s
      )
    );
  }, []);

  const handleClearAllSessions = useCallback(() => {
    if (window.confirm('Delete all saved conversations?')) {
      setSessions([]);
      handleNewChat();
    }
  }, [handleNewChat]);

  const handleSendTextMessage = useCallback(
    async (customText?: string) => {
      const text = (customText !== undefined ? customText : inputValue).trim();
      if (!text || isLoading) return;

      setInputValue('');
      setToastError(null);

      const userMsg: Message = {
        id: generateUUID(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
        inputType: 'text',
      };

      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      updateSessionWithMessages(activeSessionId, nextMessages, userMsg.content);

      setIsLoading(true);
      setLoadingType('text');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await sendTextMessage(text, {
          env: environment,
          sessionId: activeSessionId,
          signal: controller.signal,
        });

        const audioUrl = res.audio?.base64
          ? playAudioSafely(res.audio.mimeType, res.audio.base64)
          : undefined;

        const assistantMsg: Message = {
          id: generateUUID(),
          role: 'assistant',
          content: res.reply,
          timestamp: Date.now(),
          inputType: res.inputType || 'text',
          audio: res.audio,
          audioUrl,
        };

        const finalMessages = [...nextMessages, assistantMsg];
        setMessages(finalMessages);
        updateSessionWithMessages(activeSessionId, finalMessages);
      } catch (err: unknown) {
        if ((err as Error)?.message?.includes('cancelled')) return;

        const errorText =
          (err as Error)?.message || 'Failed to communicate with TULU GPT.';
        setToastError({
          message: errorText,
          showTestHint: environment === 'test',
        });

        const errorMsg: Message = {
          id: generateUUID(),
          role: 'assistant',
          content: errorText,
          timestamp: Date.now(),
          isError: true,
        };

        const finalMessages = [...nextMessages, errorMsg];
        setMessages(finalMessages);
        updateSessionWithMessages(activeSessionId, finalMessages);
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [inputValue, isLoading, messages, activeSessionId, environment, updateSessionWithMessages]
  );

  const handleSendVoiceMessage = useCallback(
    async (audioBlob: Blob) => {
      if (isLoading) return;
      setToastError(null);

      const userMsgId = generateUUID();
      const userVoiceMsg: Message = {
        id: userMsgId,
        role: 'user',
        content: 'Voice message...',
        timestamp: Date.now(),
        inputType: 'voice',
        isVoicePending: true,
      };

      const nextMessages = [...messages, userVoiceMsg];
      setMessages(nextMessages);
      updateSessionWithMessages(activeSessionId, nextMessages, '🎤 Voice Message');

      setIsLoading(true);
      setLoadingType('voice');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await sendVoiceMessage(audioBlob, {
          env: environment,
          sessionId: activeSessionId,
          signal: controller.signal,
        });

        const updatedMessages = nextMessages.map((msg) =>
          msg.id === userMsgId
            ? {
                ...msg,
                isVoicePending: false,
                transcript: res.transcript || msg.transcript,
                content: res.transcript || 'Voice message',
              }
            : msg
        );

        const audioUrl = res.audio?.base64
          ? playAudioSafely(res.audio.mimeType, res.audio.base64)
          : undefined;

        const assistantMsg: Message = {
          id: generateUUID(),
          role: 'assistant',
          content: res.reply,
          timestamp: Date.now(),
          inputType: res.inputType || 'voice',
          audio: res.audio,
          audioUrl,
        };

        const finalMessages = [...updatedMessages, assistantMsg];
        setMessages(finalMessages);
        updateSessionWithMessages(activeSessionId, finalMessages);
      } catch (err: unknown) {
        if ((err as Error)?.message?.includes('cancelled')) return;

        const errorText =
          (err as Error)?.message || 'Failed to process voice request.';
        setToastError({
          message: errorText,
          showTestHint: environment === 'test',
        });

        const updatedMessages = nextMessages.map((msg) =>
          msg.id === userMsgId ? { ...msg, isVoicePending: false } : msg
        );

        const errorMsg: Message = {
          id: generateUUID(),
          role: 'assistant',
          content: errorText,
          timestamp: Date.now(),
          isError: true,
        };

        const finalMessages = [...updatedMessages, errorMsg];
        setMessages(finalMessages);
        updateSessionWithMessages(activeSessionId, finalMessages);
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [isLoading, messages, activeSessionId, environment, updateSessionWithMessages]
  );

  const handleCancelRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }
  }, []);

  const handleRetryLastMessage = useCallback(() => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      handleSendTextMessage(lastUserMsg.content);
    }
  }, [messages, handleSendTextMessage]);

  const dismissError = useCallback(() => setToastError(null), []);
  const reportError = useCallback((message: string) => setToastError({ message }), []);

  return {
    activeSessionId,
    environment,
    sessions,
    messages,
    inputValue,
    setInputValue,
    isLoading,
    loadingType,
    toastError,
    dismissError,
    reportError,
    handleToggleEnvironment,
    syncEnvironmentFromStorage,
    handleNewChat,
    handleSelectSession,
    handleDeleteSession,
    handleRenameSession,
    handleClearAllSessions,
    handleSendTextMessage,
    handleSendVoiceMessage,
    handleCancelRequest,
    handleRetryLastMessage,
  };
}
