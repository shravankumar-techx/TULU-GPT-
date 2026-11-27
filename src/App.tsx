import React, { useState, useEffect, useRef } from 'react';
import {
  IntroSplash,
  InteractiveBackground,
  Sidebar,
  Header,
  ErrorToastBanner,
  WelcomeScreen,
  ChatMessage,
  ThinkingIndicator,
  ChatInput,
  SettingsModal,
} from './components';
import { useChatController } from './hooks';

export const App: React.FC = () => {
  const [introDone, setIntroDone] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const {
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
  } = useChatController();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const handleChatScroll = (e: React.UIEvent<HTMLElement>) => {
    const target = e.currentTarget;
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const maxScroll = Math.max(1, target.scrollHeight - target.clientHeight);
      const ratio = Math.min(1, Math.max(0, target.scrollTop / maxScroll));
      document.documentElement.style.setProperty('--scroll-depth', ratio.toFixed(3));
    });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#131314] text-[#E3E3E3] font-sans antialiased relative">
      {!introDone && <IntroSplash onComplete={() => setIntroDone(true)} />}

      <InteractiveBackground />

      <div
        className={`flex w-full h-full relative z-10 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          introDone ? 'opacity-100 scale-100' : 'opacity-90 scale-[0.985]'
        }`}
      >
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelectSession={handleSelectSession}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
          onRenameSession={handleRenameSession}
          onClearAllSessions={handleClearAllSessions}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          environment={environment}
          onToggleEnvironment={handleToggleEnvironment}
        />

        <div className="flex-1 flex flex-col h-full min-w-0 relative z-10">
          <Header
            environment={environment}
            isLoading={isLoading}
            onOpenSidebar={() => setIsSidebarOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onNewChat={handleNewChat}
          />

          <ErrorToastBanner error={toastError} onDismiss={dismissError} />

          <main
            onScroll={handleChatScroll}
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col relative scroll-smooth"
          >
            <div key={activeSessionId} className="flex-1 flex flex-col animate-fluid">
              {messages.length === 0 ? (
                <WelcomeScreen
                  onSelectPrompt={(prompt) => handleSendTextMessage(prompt)}
                />
              ) : (
                <div className="w-full max-w-3xl mx-auto flex-1 pb-4">
                  {messages.map((message, index) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      onRetry={handleRetryLastMessage}
                      isLastAssistant={
                        index === messages.length - 1 && message.role === 'assistant'
                      }
                    />
                  ))}

                  {isLoading && <ThinkingIndicator loadingType={loadingType} />}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </main>

          <footer className="shrink-0 bg-gradient-to-t from-[#131314] via-[#131314]/88 to-transparent pt-2 pb-1">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSendText={() => handleSendTextMessage()}
              onSendVoice={(blob) => handleSendVoiceMessage(blob)}
              onCancelRequest={handleCancelRequest}
              onError={reportError}
              isLoading={isLoading}
            />
          </footer>
        </div>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onUrlUpdated={syncEnvironmentFromStorage}
      />
    </div>
  );
};

export default App;
