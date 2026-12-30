import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, Compass, Home, Settings } from 'lucide-react';
import { GamePhase, TableTab } from '../types/game';

interface TopBarProps {
  phase: GamePhase;
  activeTab: TableTab;
  setupSubView: 'setup' | 'rules' | 'settings';
  onSelectTab: (tab: TableTab) => void;
  onStartNewSession: () => void;
  onReplayTutorial?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  phase,
  activeTab,
  setupSubView,
  onSelectTab,
  onStartNewSession,
  onReplayTutorial,
}) => {
  const isPlaying =
    phase === 'PLAYING' ||
    phase === 'FINALE_UNLOCKED' ||
    phase === 'AFTERCARE_SUMMARY';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideMenuOpen, setGuideMenuOpen] = useState(false);

  const mobileDropdownRef = useRef<HTMLDivElement>(null);
  const guideDropdownRef = useRef<HTMLDivElement>(null);

  const mobileNavItems: Array<{ id: TableTab; label: string }> = [
    { id: 'table', label: 'Vault Table' },
    { id: 'limits', label: 'Limits & Gear' },
    { id: 'rules', label: 'How to Play' },
    { id: 'settings', label: 'Settings' },
  ];

  const activeItemLabel =
    mobileNavItems.find((item) => item.id === activeTab)?.label ?? 'Menu';

  const isGuideOrSettingsActive = isPlaying
    ? activeTab === 'rules' || activeTab === 'settings'
    : setupSubView === 'rules' || setupSubView === 'settings';

  useEffect(() => {
    setMobileMenuOpen(false);
    setGuideMenuOpen(false);
  }, [activeTab, phase, setupSubView]);

  useEffect(() => {
    if (!mobileMenuOpen && !guideMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        mobileMenuOpen &&
        mobileDropdownRef.current &&
        !mobileDropdownRef.current.contains(target)
      ) {
        setMobileMenuOpen(false);
      }
      if (
        guideMenuOpen &&
        guideDropdownRef.current &&
        !guideDropdownRef.current.contains(target)
      ) {
        setGuideMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setGuideMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen, guideMenuOpen]);

  const handleChooseFromPullDown = (tab: 'table' | 'rules' | 'settings') => {
    setGuideMenuOpen(false);
    onSelectTab(tab);
  };

  const renderPullDownMenu = () => {
    const isHomeActive = isPlaying
      ? activeTab === 'table'
      : setupSubView === 'setup';
    const isRulesActive = isPlaying
      ? activeTab === 'rules'
      : setupSubView === 'rules';
    const isSettingsActive = isPlaying
      ? activeTab === 'settings'
      : setupSubView === 'settings';

    return (
      <div
        role="menu"
        aria-label="Navigation Menu"
        className="absolute right-0 mt-2 w-48 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] shadow-2xl py-1.5 z-50"
      >
        {!isHomeActive && (
          <button
            type="button"
            role="menuitem"
            onClick={() => handleChooseFromPullDown('table')}
            className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2 text-[var(--theme-text)] hover:bg-[var(--theme-btn-muted-bg)] transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[var(--theme-accent-text)] shrink-0" />
            <span>Home</span>
          </button>
        )}

        {!isRulesActive && (
          <button
            type="button"
            role="menuitem"
            onClick={() => handleChooseFromPullDown('rules')}
            className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2 text-[var(--theme-text)] hover:bg-[var(--theme-btn-muted-bg)] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--theme-accent-text)] shrink-0" />
            <span>How to Play</span>
          </button>
        )}

        {!isSettingsActive && (
          <button
            type="button"
            role="menuitem"
            onClick={() => handleChooseFromPullDown('settings')}
            className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2 text-[var(--theme-text)] hover:bg-[var(--theme-btn-muted-bg)] transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--theme-accent-text)] shrink-0" />
            <span>Settings</span>
          </button>
        )}

        {onReplayTutorial && (
          <>
            <div className="my-1 border-t border-[var(--theme-divider)]" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setGuideMenuOpen(false);
                onReplayTutorial();
              }}
              className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2 text-[var(--theme-gold-text)] hover:bg-[var(--theme-btn-muted-bg)] transition-colors"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>Replay Tutorial</span>
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <header className="w-full max-w-full border-b-2 border-[var(--theme-header-border)] bg-[var(--theme-header-bg)] backdrop-blur-md sticky top-0 z-30 shadow-md transition-colors">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('table')}
          className="inline-flex items-center gap-2 font-display text-base sm:text-xl font-semibold tracking-tight text-[var(--theme-heading)] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C653]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--theme-accent-text)] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <circle cx="12" cy="12" r="9.5" />
            <circle cx="12" cy="10" r="2.2" fill="currentColor" stroke="none" />
            <path
              d="M10.8 11.5h2.4l.7 4.7h-3.8l.7-4.7Z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span>The Velvet Vault</span>
        </button>

        {/* Zone 2 (Desktop): Clean single-line typography nav links + How to Play pull-down */}
        {isPlaying ? (
          <>
            <nav
              aria-label="Game Workspace"
              className="hidden md:flex items-center gap-8 text-sm font-medium"
            >
              {(
                [
                  { id: 'table' as const, label: 'Vault Table' },
                  { id: 'limits' as const, label: 'Limits & Gear' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    activeTab === item.id
                      ? 'text-[var(--theme-heading)] border-[#F4C653] font-semibold'
                      : 'text-[var(--theme-text-muted)] border-transparent hover:text-[var(--theme-heading)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {/* Pull-down at the How to Play button */}
              <div
                ref={guideDropdownRef}
                data-tutorial="topbar-menu"
                className="relative"
              >
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={guideMenuOpen}
                  onClick={() => setGuideMenuOpen((v) => !v)}
                  className={`py-1.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isGuideOrSettingsActive
                      ? 'text-[var(--theme-heading)] border-[#F4C653] font-semibold'
                      : 'text-[var(--theme-text-muted)] border-transparent hover:text-[var(--theme-heading)]'
                  }`}
                >
                  <span>
                    {activeTab === 'settings'
                      ? 'Settings'
                      : activeTab === 'rules'
                      ? 'How to Play'
                      : activeTab === 'table'
                      ? 'Home'
                      : 'Menu'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      guideMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {guideMenuOpen && renderPullDownMenu()}
              </div>
            </nav>

            {/* Zone 2 (Mobile): Dropdown Menu */}
            <div
              ref={mobileDropdownRef}
              data-tutorial="topbar-menu"
              className="relative md:hidden"
            >
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)] whitespace-nowrap transition-colors"
              >
                <span>{activeItemLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--theme-accent-text)] transition-transform ${
                    mobileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Mobile Navigation"
                  className="absolute right-0 mt-2 w-52 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] shadow-2xl py-1.5 z-50"
                >
                  {mobileNavItems.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-[var(--theme-card-active-bg)] text-[var(--theme-heading)] font-semibold'
                            : 'text-[var(--theme-text)] hover:bg-[var(--theme-btn-muted-bg)]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-[#D99B26] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-[var(--theme-divider)]" />
                  {onReplayTutorial && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onReplayTutorial();
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2 text-[var(--theme-gold-text)] hover:bg-[var(--theme-btn-muted-bg)] transition-colors"
                    >
                      <Compass className="w-3.5 h-3.5 shrink-0" />
                      <span>Replay Tutorial</span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onStartNewSession();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--theme-rose-text)] hover:bg-[#E0485A]/15 transition-colors"
                  >
                    End Session
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <nav
            aria-label="Setup"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-[var(--theme-text-muted)]"
          >
            <span className="whitespace-nowrap shrink-0 text-[var(--theme-accent-text)] font-semibold">
              {phase === 'WAGERS'
                ? 'Race Wagers & Stakes'
                : setupSubView === 'settings'
                ? 'Appearance & Sound Settings'
                : setupSubView === 'rules'
                ? 'Tabletop Field Guide'
                : 'Game Setup & Comfort'}
            </span>
          </nav>
        )}

        {/* Zone 3: Pull-down at the How to Play button during Setup / Session action during play */}
        <div className={`shrink-0 ${isPlaying ? 'hidden md:block' : ''}`}>
          {phase === 'SETUP' ? (
            <div ref={guideDropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={guideMenuOpen}
                onClick={() => setGuideMenuOpen((v) => !v)}
                className="px-3 sm:px-4 py-2 text-xs font-semibold text-[#231412] bg-[#F4C653] hover:bg-[#FAD36E] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md inline-flex items-center gap-1.5"
              >
                <span>
                  {setupSubView === 'settings'
                    ? 'Settings'
                    : setupSubView === 'rules'
                    ? 'How to Play'
                    : 'Home'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    guideMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {guideMenuOpen && renderPullDownMenu()}
            </div>
          ) : (
            <button
              type="button"
              onClick={onStartNewSession}
              className="px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#D93D52] hover:bg-[#BE2F42] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md"
            >
              {phase === 'WAGERS' ? 'Back to Setup' : 'End Session'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
