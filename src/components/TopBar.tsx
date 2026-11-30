import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { GamePhase, TableTab } from '../types/game';

interface TopBarProps {
  phase: GamePhase;
  activeTab: TableTab;
  onSelectTab: (tab: TableTab) => void;
  onStartNewSession: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  phase,
  activeTab,
  onSelectTab,
  onStartNewSession,
}) => {
  const isPlaying =
    phase === 'PLAYING' ||
    phase === 'FINALE_UNLOCKED' ||
    phase === 'AFTERCARE_SUMMARY';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navItems: Array<{ id: TableTab; label: string }> = [
    { id: 'table', label: 'Vault Table' },
    { id: 'limits', label: 'Limits & Gear' },
    { id: 'rules', label: 'How to Play' },
  ];

  const activeItemLabel =
    navItems.find((item) => item.id === activeTab)?.label ?? 'Menu';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab, phase]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="w-full max-w-full overflow-x-clip border-b-2 border-[#E5B85C]/35 bg-[#231412]/95 backdrop-blur-md sticky top-0 z-30 shadow-[0_8px_28px_-10px_rgba(0,0,0,0.7)]">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-element Brand wordmark with inline gold keyhole emblem */}
        <button
          type="button"
          onClick={() => isPlaying && onSelectTab('table')}
          className="inline-flex items-center gap-2 font-display text-base sm:text-xl font-semibold tracking-tight text-[#FDF8F0] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C653]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="w-5 h-5 sm:w-6 sm:h-6 text-[#F4C653] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <circle cx="12" cy="12" r="9.5" />
            <circle cx="12" cy="10" r="2.2" fill="currentColor" stroke="none" />
            <path d="M10.8 11.5h2.4l.7 4.7h-3.8l.7-4.7Z" fill="currentColor" stroke="none" />
          </svg>
          <span>The Velvet Vault</span>
        </button>

        {/* Zone 2 (Desktop): Clean single-line typography nav links */}
        {isPlaying ? (
          <>
            <nav
              aria-label="Game Workspace"
              className="hidden md:flex items-center gap-8 text-sm font-medium"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    activeTab === item.id
                      ? 'text-[#FDF8F0] border-[#F4C653]'
                      : 'text-[#D6C7BD] border-transparent hover:text-[#FDF8F0]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 2 (Mobile): Dropdown Menu */}
            <div ref={dropdownRef} className="relative md:hidden">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#341E1A] border border-[#F4C653]/45 hover:border-[#F4C653] text-xs font-semibold text-[#FDF8F0] whitespace-nowrap transition-colors"
              >
                <span>{activeItemLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#F4C653] transition-transform ${
                    mobileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Mobile Navigation"
                  className="absolute right-0 mt-2 w-52 rounded-xl bg-[#271715] border border-[#F4C653]/40 shadow-2xl py-1.5 z-50"
                >
                  {navItems.map((item) => {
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
                            ? 'bg-[#3C231E] text-[#FDF8F0]'
                            : 'text-[#E3D5CC] hover:bg-white/5 hover:text-[#FDF8F0]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-[#F4C653] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-white/10" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onStartNewSession();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#FCA5A5] hover:bg-[#E0485A]/15 transition-colors"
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
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#D6C7BD]"
          >
            <span className="whitespace-nowrap shrink-0 text-[#F4C653]">
              {phase === 'WAGERS'
                ? 'Race Wagers & Stakes'
                : 'Game Setup & Comfort'}
            </span>
          </nav>
        )}

        {/* Zone 3: Single primary action */}
        <div className={`shrink-0 ${isPlaying ? 'hidden md:block' : ''}`}>
          {phase === 'SETUP' ? (
            <button
              type="button"
              onClick={() => onSelectTab('rules')}
              className="px-3 sm:px-4 py-2 text-xs font-semibold text-[#231412] bg-[#F4C653] hover:bg-[#FAD36E] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md"
            >
              How to Play
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartNewSession}
              className="px-3 sm:px-4 py-2 text-xs font-semibold text-[#FDF8F0] bg-[#D93D52] hover:bg-[#BE2F42] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md"
            >
              {phase === 'WAGERS' ? 'Back to Setup' : 'End Session'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
