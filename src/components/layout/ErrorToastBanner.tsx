import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { ToastError } from '../../hooks/useChatController';

interface ErrorToastBannerProps {
  error: ToastError | null;
  onDismiss: () => void;
}

export const ErrorToastBanner: React.FC<ErrorToastBannerProps> = ({
  error,
  onDismiss,
}) => {
  if (!error) return null;

  return (
    <div className="bg-rose-950/75 backdrop-blur-md border-b border-rose-500/30 px-4 py-2.5 flex items-start justify-between gap-3 text-xs text-rose-200 animate-fluid">
      <div className="flex items-start gap-2 min-w-0">
        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-medium">{error.message}</p>
          {error.showTestHint && (
            <p className="text-[11px] text-amber-300/90 mt-0.5">
              💡 Tip: In Test Mode, remember to open your n8n workflow and click{' '}
              <span className="underline font-semibold">
                "Listen for test event"
              </span>{' '}
              before sending, or switch to Live Production Mode in the sidebar.
            </p>
          )}
        </div>
      </div>
      <button
        onClick={onDismiss}
        className="p-1 rounded text-rose-300 hover:text-white hover:bg-rose-900/50 transition-colors"
        aria-label="Dismiss error banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
