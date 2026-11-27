import React, { useState, useEffect } from 'react';
import {
  X,
  Settings,
  Link,
  RotateCcw,
  Check,
  Key,
  Copy,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Radio,
} from 'lucide-react';
import {
  N8N_TEST_WEBHOOK_URL,
  N8N_PROD_WEBHOOK_URL,
  N8N_CHAT_URL,
  getActiveWebhookUrl,
  setActiveWebhookUrl,
  resetWebhookUrl,
  getOrCreateSessionId,
  sendChatMessage,
  getStoredEnvironment,
  setStoredEnvironment,
} from '../../services/n8nApi';
import { WebhookEnvironment } from '../../types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUrlUpdated?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onUrlUpdated,
}) => {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [env, setEnv] = useState<WebhookEnvironment>('test');
  const [copiedSession, setCopiedSession] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: 'success' | 'error';
    message: string;
  } | null>(null);

  const sessionId = getOrCreateSessionId();

  useEffect(() => {
    if (isOpen) {
      setWebhookUrl(getActiveWebhookUrl());
      setEnv(getStoredEnvironment());
      setSavedSuccess(false);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setActiveWebhookUrl(webhookUrl);
    setStoredEnvironment(env);
    setSavedSuccess(true);
    if (onUrlUpdated) onUrlUpdated();
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleResetDefault = () => {
    resetWebhookUrl();
    const defaultUrl = env === 'production' ? N8N_PROD_WEBHOOK_URL : N8N_TEST_WEBHOOK_URL;
    setWebhookUrl(defaultUrl);
    setSavedSuccess(true);
    if (onUrlUpdated) onUrlUpdated();
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleCopySessionId = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCopiedSession(true);
      setTimeout(() => setCopiedSession(false), 2000);
    } catch (err) {
      console.error('Failed to copy session ID:', err);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    setActiveWebhookUrl(webhookUrl);

    try {
      const res = await sendChatMessage('ping', {
        url: webhookUrl.trim(),
        sessionId,
      });
      setTestResult({
        status: 'success',
        message: `Connected successfully! Response preview: "${(res.reply || '').slice(0, 80)}..."`,
      });
      if (onUrlUpdated) onUrlUpdated();
    } catch (err: unknown) {
      setTestResult({
        status: 'error',
        message: (err as Error)?.message || 'Failed to connect to the webhook URL.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const isCustomUrl =
    webhookUrl.trim() !== N8N_TEST_WEBHOOK_URL &&
    webhookUrl.trim() !== N8N_PROD_WEBHOOK_URL &&
    webhookUrl.trim() !== N8N_CHAT_URL;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="modal-panel-enter relative w-full max-w-xl rounded-2xl bg-[#1E1F20]/95 backdrop-blur-xl border border-[#2C2D2E] shadow-2xl overflow-hidden z-10 text-[#E3E3E3]">
        <div className="px-6 py-4 border-b border-[#2C2D2E] flex items-center justify-between bg-[#18191B]/90">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-gradient-to-tr from-cyan-400 via-[#4E82EE] to-[#9B72CF] text-white shadow-cyan-glow">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                TULU GPT Settings
              </h2>
              <p className="text-xs text-gray-400">
                Configure n8n Webhook & Persistent Session Memory
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="magnetic-btn p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#282A2C]"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-amber-400" />
              Webhook Environment
            </label>
            <div className="grid grid-cols-2 gap-2 bg-[#131314] p-1.5 rounded-xl border border-[#2C2D2E]">
              <button
                type="button"
                onClick={() => {
                  setEnv('test');
                  setWebhookUrl(N8N_TEST_WEBHOOK_URL);
                }}
                className={`magnetic-btn flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium ${
                  env === 'test'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Test Mode</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEnv('production');
                  setWebhookUrl(N8N_PROD_WEBHOOK_URL);
                }}
                className={`magnetic-btn flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium ${
                  env === 'production'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Live Production</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="webhook-url"
                className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5"
              >
                <Link className="w-3.5 h-3.5 text-cyan-400" />
                n8n Webhook Endpoint URL
              </label>

              {isCustomUrl && (
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-cyan-400 transition-colors"
                  title="Reset to default URL"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset to default
                </button>
              )}
            </div>

            <div className="relative">
              <input
                id="webhook-url"
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://akhilesh2006.app.n8n.cloud/webhook/..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131314] border border-[#2C2D2E] text-xs font-mono text-[#E3E3E3] placeholder-gray-600 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all"
              />
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed">
              Default Test Mode:{' '}
              <span className="text-gray-300 font-mono text-[10px] break-all">
                {N8N_TEST_WEBHOOK_URL}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting || !webhookUrl.trim()}
              className="magnetic-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#282A2C] hover:bg-[#323438] text-white border border-[#3C4043] hover:border-cyan-400/40 disabled:opacity-50"
            >
              {isTesting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>Testing connection...</span>
                </>
              ) : (
                <>
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Test Connection</span>
                </>
              )}
            </button>

            {savedSuccess && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium animate-fluid">
                <Check className="w-3.5 h-3.5" />
                Saved to localStorage!
              </span>
            )}
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-xl text-xs flex items-start gap-2.5 animate-fluid ${
                testResult.status === 'success'
                  ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-200'
                  : 'bg-rose-950/40 border border-rose-500/30 text-rose-200'
              }`}
            >
              {testResult.status === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed font-mono">{testResult.message}</span>
            </div>
          )}

          <div className="pt-2 border-t border-[#2C2D2E] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[#9B72CF]" />
                Persistent Session Memory
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Session ID
              </span>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed">
              This UUID is stored in <span className="font-mono text-gray-300">localStorage (tulu_session)</span> and passed with every text and voice request.
            </p>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-[#131314] border border-[#2C2D2E]">
              <span className="text-xs font-mono text-gray-300 truncate flex-1 px-1">
                {sessionId}
              </span>
              <button
                type="button"
                onClick={handleCopySessionId}
                className="magnetic-btn p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#282A2C]"
                title="Copy Session ID"
              >
                {copiedSession ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#2C2D2E] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="magnetic-btn px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-[#282A2C]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="magnetic-btn px-5 py-2 rounded-xl text-xs font-semibold bg-white text-gray-950 hover:bg-gray-200 hover:shadow-[0_0_20px_rgba(56,189,248,0.3)]"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
