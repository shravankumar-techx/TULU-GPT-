import React from 'react';
import { Menu, Plus, FlaskConical, Radio, Settings } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';
import { WebhookEnvironment } from '../../types/chat';
import { useMagnetic } from '../../hooks/useMotion';

interface HeaderProps {
  environment: WebhookEnvironment;
  isLoading: boolean;
  onOpenSidebar: () => void;
  onOpenSettings: () => void;
  onNewChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  environment,
  isLoading,
  onOpenSidebar,
  onOpenSettings,
  onNewChat,
}) => {
  const newChatMagnetic = useMagnetic<HTMLButtonElement>(0.2, 4);
  const settingsMagnetic = useMagnetic<HTMLButtonElement>(0.2, 3);

  return (
    <header className="h-14 px-4 sm:px-6 border-b border-[#2C2D2E]/90 bg-[#131314]/80 backdrop-blur-xl flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenSidebar}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white md:hidden transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size={30} glow={true} active={isLoading} />
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-sm sm:text-base tracking-tight text-white truncate">
              TULU <span className="text-gemini-gradient">GPT</span>
            </span>

            {environment === 'test' ? (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30 transition-colors">
                <FlaskConical className="w-3 h-3 text-amber-400" />
                Test Mode
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 transition-colors">
                <Radio className="w-3 h-3 text-emerald-400" />
                Production
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          ref={settingsMagnetic.ref}
          {...settingsMagnetic.magneticProps}
          onClick={onOpenSettings}
          className="magnetic-btn p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-[#1E1F20] border border-transparent hover:border-[#3C4043]"
          title="Open Settings"
          aria-label="Open Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <button
          ref={newChatMagnetic.ref}
          {...newChatMagnetic.magneticProps}
          onClick={onNewChat}
          className="magnetic-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-gray-300 hover:text-white bg-[#1E1F20]/90 hover:bg-[#282A2C] border border-[#2C2D2E] hover:border-cyan-400/40 hover:shadow-[0_0_16px_-4px_rgba(56,189,248,0.28)]"
          title="Start a new conversation"
        >
          <Plus className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">New chat</span>
        </button>
      </div>
    </header>
  );
};
