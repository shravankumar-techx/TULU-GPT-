import { N8nChatResponse, WebhookEnvironment } from '../types/chat';

export const N8N_TEST_WEBHOOK_URL =
  'https://akhilesh2006.app.n8n.cloud/webhook-test/tulugpt-voice-text-chat';
export const N8N_PROD_WEBHOOK_URL =
  'https://akhilesh2006.app.n8n.cloud/webhook/tulugpt-voice-text-chat';

// Backward compatibility alias for single-URL consumers
export const N8N_CHAT_URL = N8N_PROD_WEBHOOK_URL;

export const SESSION_STORAGE_KEY = 'tulu_session';
export const ENV_STORAGE_KEY = 'tulu_env';
export const CUSTOM_URL_STORAGE_KEY = 'tulu_custom_webhook_url';
export const SESSIONS_LIST_STORAGE_KEY = 'tulu_chat_sessions';

/**
 * Generate a standard UUID v4
 */
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Persist sessionId in localStorage.getItem("tulu_session")
 * (create with crypto.randomUUID() if missing) and send it with every request.
 */
export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.trim()) {
      return existing.trim();
    }
    const newId = generateUUID();
    localStorage.setItem(SESSION_STORAGE_KEY, newId);
    return newId;
  } catch (err) {
    console.warn('Error accessing sessionId from localStorage:', err);
    return generateUUID();
  }
}

/**
 * Set active sessionId
 */
export function setActiveSessionId(sessionId: string): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  } catch (err) {
    console.error('Error saving sessionId to localStorage:', err);
  }
}

/**
 * Top "New Chat" button: generates fresh sessionId via crypto.randomUUID(),
 * saves it to localStorage (tulu_session), and returns it.
 */
export function createNewSessionId(): string {
  const newId = generateUUID();
  setActiveSessionId(newId);
  return newId;
}

/**
 * Get active webhook environment (defaults to test mode)
 */
export function getStoredEnvironment(): WebhookEnvironment {
  try {
    const saved = localStorage.getItem(ENV_STORAGE_KEY);
    if (saved === 'production' || saved === 'test') {
      return saved;
    }
  } catch {
    // fallback
  }
  return 'test';
}

/**
 * Save active webhook environment
 */
export function setStoredEnvironment(env: WebhookEnvironment): void {
  try {
    localStorage.setItem(ENV_STORAGE_KEY, env);
  } catch (err) {
    console.error('Error saving environment setting:', err);
  }
}

/**
 * Get active webhook URL taking into account environment and custom overrides
 */
export function getActiveWebhookUrl(): string {
  try {
    const custom = localStorage.getItem(CUSTOM_URL_STORAGE_KEY);
    if (custom && custom.trim()) {
      return custom.trim();
    }
  } catch {
    // ignore
  }
  const env = getStoredEnvironment();
  return env === 'production' ? N8N_PROD_WEBHOOK_URL : N8N_TEST_WEBHOOK_URL;
}

/**
 * Set custom webhook URL override
 */
export function setActiveWebhookUrl(url: string): void {
  try {
    if (url && url.trim()) {
      localStorage.setItem(CUSTOM_URL_STORAGE_KEY, url.trim());
    } else {
      localStorage.removeItem(CUSTOM_URL_STORAGE_KEY);
    }
  } catch (err) {
    console.error('Error saving custom webhook URL:', err);
  }
}

/**
 * Reset custom webhook URL override
 */
export function resetWebhookUrl(): void {
  try {
    localStorage.removeItem(CUSTOM_URL_STORAGE_KEY);
  } catch (err) {
    console.error('Error resetting custom webhook URL:', err);
  }
}

/**
 * Get webhook URL for specified environment
 */
export function getWebhookUrl(env: WebhookEnvironment): string {
  return env === 'production' ? N8N_PROD_WEBHOOK_URL : N8N_TEST_WEBHOOK_URL;
}

/**
 * Robust parsing of n8n webhook response JSON:
 * Expected contract: { reply, sessionId, inputType, transcript, audio: { mimeType, base64 } | null }
 */
export function parseN8nResponse(data: unknown): N8nChatResponse {
  if (!data) {
    return {
      reply: 'Received empty response from TULU GPT.',
      inputType: 'text',
      audio: null,
    };
  }

  // If string, try parsing as JSON
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        return parseN8nResponse(parsed);
      } catch {
        return { reply: trimmed, inputType: 'text', audio: null };
      }
    }
    return { reply: trimmed, inputType: 'text', audio: null };
  }

  // If array, unpack first element
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return { reply: 'Received empty response from TULU GPT.', inputType: 'text', audio: null };
    }
    return parseN8nResponse(data[0]);
  }

  // If object
  if (typeof data === 'object' && data !== null) {
    const record = data as Record<string, unknown>;

    // Check for nested data property
    if (record.data && typeof record.data === 'object') {
      return parseN8nResponse(record.data);
    }

    // Direct reply extraction
    const rawReply =
      record.reply ??
      record.output ??
      record.text ??
      record.message ??
      record.response ??
      record.result ??
      record.content;

    let reply = '';
    if (typeof rawReply === 'string') {
      reply = rawReply.trim();
    } else if (rawReply !== undefined && rawReply !== null) {
      reply = JSON.stringify(rawReply, null, 2);
    } else if (record.error) {
      reply = `Error: ${typeof record.error === 'string' ? record.error : JSON.stringify(record.error)}`;
    } else {
      reply = 'Completed successfully.';
    }

    // Extract inputType
    const inputType = (record.inputType as 'text' | 'voice') || 'text';

    // Extract transcript
    const transcript =
      typeof record.transcript === 'string' && record.transcript.trim().length > 0
        ? record.transcript.trim()
        : undefined;

    // Extract audio: { mimeType, base64 } | null
    let audio: { mimeType: string; base64: string } | null = null;
    if (record.audio && typeof record.audio === 'object') {
      const audioObj = record.audio as Record<string, unknown>;
      if (typeof audioObj.base64 === 'string' && audioObj.base64.trim()) {
        audio = {
          mimeType: typeof audioObj.mimeType === 'string' ? audioObj.mimeType : 'audio/webm',
          base64: audioObj.base64.trim(),
        };
      }
    }

    const sessionId = typeof record.sessionId === 'string' ? record.sessionId : undefined;

    return {
      reply,
      sessionId,
      inputType,
      transcript,
      audio,
    };
  }

  return {
    reply: String(data),
    inputType: 'text',
    audio: null,
  };
}

export interface SendTextOptions {
  env?: WebhookEnvironment;
  url?: string;
  sessionId?: string;
  signal?: AbortSignal;
}

export interface SendVoiceOptions {
  env?: WebhookEnvironment;
  url?: string;
  sessionId?: string;
  signal?: AbortSignal;
}

/**
 * Text Request (POST):
 * Headers: { "Content-Type": "application/json" }
 * Body: JSON.stringify({ chatInput: message, sessionId })
 */
export async function sendTextMessage(
  message: string,
  options: SendTextOptions = {}
): Promise<N8nChatResponse> {
  const url = options.url || (options.env ? getWebhookUrl(options.env) : getActiveWebhookUrl());
  const env = options.env || getStoredEnvironment();
  const sessionId = options.sessionId || getOrCreateSessionId();

  const payload = {
    chatInput: message,
    sessionId: sessionId,
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
      },
      body: JSON.stringify(payload),
      signal: options.signal,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request was cancelled.');
    }
    const msg = (err as Error)?.message || '';
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      const modeNote =
        env === 'test'
          ? " (In Test Mode, make sure to click 'Listen for test event' in your n8n workflow before sending, or switch to Live Production Mode)."
          : " (Please verify n8n is online and allows CORS from this origin).";
      throw new Error(`Unable to reach TULU GPT webhook${modeNote}`);
    }
    throw new Error(`Connection error: ${msg || 'Unable to reach n8n server.'}`);
  }

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson?.message) errorDetail += ` - ${errJson.message}`;
      else if (errJson?.error)
        errorDetail += ` - ${typeof errJson.error === 'string' ? errJson.error : JSON.stringify(errJson.error)}`;
    } catch {
      try {
        const text = await response.text();
        if (text) errorDetail += ` - ${text.slice(0, 180)}`;
      } catch {
        // ignore
      }
    }

    if (response.status === 404) {
      const tip =
        env === 'test'
          ? " Please ensure the n8n workflow is open and 'Listen for test event' is running."
          : ' Please ensure the workflow is ACTIVE in n8n.';
      throw new Error(`Webhook endpoint not found (404).${tip}`);
    }

    throw new Error(`Server returned error: ${errorDetail}`);
  }

  const contentType = response.headers.get('content-type') || '';
  let rawData: unknown;
  if (contentType.includes('application/json')) {
    rawData = await response.json();
  } else {
    const textData = await response.text();
    try {
      rawData = JSON.parse(textData);
    } catch {
      rawData = textData;
    }
  }

  return parseN8nResponse(rawData);
}

/**
 * Backward compatibility alias for sendTextMessage
 */
export async function sendChatMessage(
  message: string,
  options: SendTextOptions = {}
): Promise<N8nChatResponse> {
  return sendTextMessage(message, options);
}

/**
 * Voice Request (POST):
 * Record microphone audio via navigator.mediaDevices.getUserMedia({ audio: true })
 * and MediaRecorder (mimeType: "audio/webm").
 * Send FormData with exact field names:
 * form.append("audio", blob, "voice.webm")
 * form.append("sessionId", sessionId)
 * Do not manually set Content-Type header.
 */
export async function sendVoiceMessage(
  audioBlob: Blob,
  options: SendVoiceOptions = {}
): Promise<N8nChatResponse> {
  const url = options.url || (options.env ? getWebhookUrl(options.env) : getActiveWebhookUrl());
  const env = options.env || getStoredEnvironment();
  const sessionId = options.sessionId || getOrCreateSessionId();

  const formData = new FormData();
  formData.append('audio', audioBlob, 'voice.webm');
  formData.append('sessionId', sessionId);

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      body: formData,
      signal: options.signal,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Voice request was cancelled.');
    }
    const msg = (err as Error)?.message || '';
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      const modeNote =
        env === 'test'
          ? " (In Test Mode, make sure to click 'Listen for test event' in your n8n workflow before sending, or switch to Live Production Mode)."
          : " (Please verify n8n is online and allows CORS).";
      throw new Error(`Unable to reach TULU GPT voice webhook${modeNote}`);
    }
    throw new Error(`Voice connection error: ${msg || 'Unable to reach server.'}`);
  }

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errJson = await response.json();
      if (errJson?.message) errorDetail += ` - ${errJson.message}`;
      else if (errJson?.error)
        errorDetail += ` - ${typeof errJson.error === 'string' ? errJson.error : JSON.stringify(errJson.error)}`;
    } catch {
      try {
        const text = await response.text();
        if (text) errorDetail += ` - ${text.slice(0, 180)}`;
      } catch {
        // ignore
      }
    }

    if (response.status === 404) {
      const tip =
        env === 'test'
          ? " Please ensure the n8n workflow has 'Listen for test event' active."
          : ' Please ensure the workflow is ACTIVE in n8n.';
      throw new Error(`Webhook not found (404).${tip}`);
    }

    throw new Error(`Server returned error: ${errorDetail}`);
  }

  const contentType = response.headers.get('content-type') || '';
  let rawData: unknown;
  if (contentType.includes('application/json')) {
    rawData = await response.json();
  } else {
    const textData = await response.text();
    try {
      rawData = JSON.parse(textData);
    } catch {
      rawData = textData;
    }
  }

  const parsed = parseN8nResponse(rawData);
  return {
    ...parsed,
    inputType: parsed.inputType || 'voice',
  };
}
