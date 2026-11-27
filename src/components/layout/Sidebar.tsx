import React, { useState } from 'react';
import {
  MessageSquare,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Radio,
} from 'lucide-react';
import { ChatSession, WebhookEnvironment } from '../../types/chat';
import { BrandLogo } from '../brand/BrandLogo';
import { useMagnetic } from '../../hooks/useMotion';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onRenameSession?: (id: string, newTitle: string) => void;
  onClearAllSessions: () => void;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  environment: WebhookEnvironment;
  onToggleEnvironment: (env: WebhookEnvironment) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  onClearAllSessions,
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
  environment,
  onToggleEnvironment,
}) => {
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const newChatMagnetic = useMagnetic<HTMLButtonElement>(0.18, 4);

  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const sevenDays = 7 * oneDay;

  const todaySessions = sessions.filter((s) => now - s.updatedAt < oneDay);
  const previousSevenDaysSessions = sessions.filter(
    (s) => now - s.updatedAt >= oneDay && now - s.updatedAt < sevenDays
  );
  const olderSessions = sessions.filter((s) => now - s.updatedAt >= sevenDays);

  const startRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditTitle(currentTitle);
  };

  const saveRename = (id: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (editTitle.trim() && onRenameSession) {
      onRenameSession(id, editTitle.trim());
    }
    setEditingSessionId(null);
  };

  const renderSessionItem = (session: ChatSession) => {
    const isActive = session.id === activeSessionId;
    const isEditing = editingSessionId === session.id;

    if (isEditing) {
      return (
        <form
          key={session.id}
          onSubmit={(e) => saveRename(session.id, e)}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 px-3 py-1.5 my-1 rounded-lg bg-[#282A2C] border border-cyan-400/40"
        >
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-xs text-[#E3E3E3] focus:outline-none"
          />
          <button
            type="submit"
            className="p-1 rounded text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            title="Save title"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditingSessionId(null)}
            className="p-1 rounded text-gray-400 hover:bg-white/10 transition-colors"
            title="Cancel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      );
    }

    return (
      <div
        key={session.id}
        onClick={() => {
          onSelectSession(session.id);
          onClose();
        }}
        className={`group relative flex items-center justify-between px-3 py-2.5 my-0.5 rounded-xl cursor-pointer text-xs transition-all duration-200 ${
          isActive
            ? 'bg-[#282A2C]/90 text-[#E3E3E3] font-medium border border-[#3C4043] shadow-[0_2px_12px_rgba(0,0,0,0.3)]'
            : 'text-gray-400 hover:text-[#E3E3E3] hover:bg-[#242529]/70 border border-transparent hover:translate-x-0.5'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 pr-3">
          <MessageSquare
            className={`w-3.5 h-3.5 shrink-0 transition-colors ${
              isActive ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'
            }`}
          />
          <span className="truncate">{session.title || 'Untitled conversation'}</span>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          {onRenameSession && (
            <button
              onClick={(e) => startRename(session.id, session.title || 'Untitled', e)}
              title="Rename chat"
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={(e) => onDeleteSession(session.id, e)}
            title="Delete chat"
            className="p-1 rounded text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-[#1A1B1E]/92 backdrop-blur-xl border-r border-[#2C2D2E] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-16' : 'w-72 md:w-80'}`}
      >
        <div className="h-14 px-4 border-b border-[#2C2D2E] flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size={30} />
              <div className="min-w-0">
                <span className="font-semibold text-sm tracking-tight text-white block">
                  TULU <span className="text-gemini-gradient">GPT</span>
                </span>
                <span className="text-[10px] text-gray-400 block -mt-0.5">
                  Tulu–Kannada–English Voice AI
                </span>
              </div>
            </div>
          )}

          {isCollapsed && (
            <div className="mx-auto">
              <BrandLogo size={30} />
            </div>
          )}

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white md:hidden transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleCollapse}
            className="hidden md:flex p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#282A2C] transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="p-3">
          <button
            ref={newChatMagnetic.ref}
            {...newChatMagnetic.magneticProps}
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className={`magnetic-btn w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full bg-[#131314] hover:bg-[#24262B] border border-[#2C2D2E] hover:border-cyan-400/40 hover:shadow-[0_0_20px_-6px_rgba(56,189,248,0.3)] text-[#E3E3E3] text-xs font-medium shadow-sm group ${
              isCollapsed ? 'px-0' : ''
            }`}
            title="Start fresh conversation"
          >
            <div className="p-1 rounded-full bg-gradient-to-tr from-cyan-400 via-[#4E82EE] to-[#9B72CF] text-white group-hover:scale-110 transition-transform duration-200">
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            {!isCollapsed && (
              <span className="group-hover:text-white transition-colors">New chat</span>
            )}
          </button>
        </div>

        {!isCollapsed && (
          <div className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
            {sessions.length === 0 ? (
              <div className="text-center py-12 px-3 text-xs text-gray-500 animate-fluid">
                <p>No recent conversations</p>
                <p className="mt-1 text-[11px] text-gray-600">
                  Your chat history is saved locally in this browser.
                </p>
              </div>
            ) : (
              <>
                {todaySessions.length > 0 && (
                  <div>
                    <div className="px-3 mb-1 text-[11px] font-mono uppercase tracking-wider text-gray-500 font-medium">
                      Today
                    </div>
                    <div className="space-y-0.5">{todaySessions.map(renderSessionItem)}</div>
                  </div>
                )}

                {previousSevenDaysSessions.length > 0 && (
                  <div>
                    <div className="px-3 mb-1 text-[11px] font-mono uppercase tracking-wider text-gray-500 font-medium">
                      Previous 7 Days
                    </div>
                    <div className="space-y-0.5">
                      {previousSevenDaysSessions.map(renderSessionItem)}
                    </div>
                  </div>
                )}

                {olderSessions.length > 0 && (
                  <div>
                    <div className="px-3 mb-1 text-[11px] font-mono uppercase tracking-wider text-gray-500 font-medium">
                      Earlier
                    </div>
                    <div className="space-y-0.5">{olderSessions.map(renderSessionItem)}</div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {isCollapsed && <div className="flex-1" />}

        <div className="p-3 border-t border-[#2C2D2E] bg-[#16171A]/90 space-y-2.5">
          {!isCollapsed ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400 font-medium flex items-center gap-1.5">
                  {environment === 'test' ? (
                    <FlaskConical className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Radio className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  Webhook Target:
                </span>

                {environment === 'test' ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 motion-safe:animate-pulse" />
                    Test Mode
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Live Prod
                  </span>
                )}
              </div>

              <div className="bg-[#131314] p-1 rounded-xl border border-[#2C2D2E] flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => onToggleEnvironment('test')}
                  className={`magnetic-btn flex-1 py-1.5 px-2 rounded-lg font-medium text-center ${
                    environment === 'test'
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Test Mode webhook"
                >
                  Test
                </button>
                <button
                  type="button"
                  onClick={() => onToggleEnvironment('production')}
                  className={`magnetic-btn flex-1 py-1.5 px-2 rounded-lg font-medium text-center ${
                    environment === 'production'
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Live Production webhook"
                >
                  Production
                </button>
              </div>

              {environment === 'test' && (
                <p className="text-[10px] text-amber-400/80 leading-tight">
                  ⚡ Click <span className="underline font-medium">"Listen for test event"</span> in n8n before sending.
                </p>
              )}

              {sessions.length > 0 && (
                <button
                  onClick={onClearAllSessions}
                  className="w-full flex items-center justify-center gap-1.5 pt-1 text-[11px] text-gray-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear all chats</span>
                </button>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onToggleEnvironment(environment === 'test' ? 'production' : 'test')
                }
                className="magnetic-btn p-2 rounded-lg bg-[#131314] hover:bg-[#282A2C] border border-[#2C2D2E]"
                title={`Current: ${environment === 'test' ? 'Test Mode' : 'Live Production'}. Click to toggle.`}
              >
                {environment === 'test' ? (
                  <FlaskConical className="w-4 h-4 text-amber-400" />
                ) : (
                  <Radio className="w-4 h-4 text-emerald-400" />
                )}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
