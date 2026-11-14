import React from 'react';
import { Moon, Sun, Menu, LogOut, ChevronRight } from 'lucide-react';

const PAGE_LABELS = {
  dashboard: { title: 'Dashboard', sub: 'Overview' },
  analyze: { title: 'Analyze Document', sub: 'Upload & Inspect' },
  documents: { title: 'My Documents', sub: 'Forensic Archive' },
  settings: { title: 'Settings', sub: 'Preferences' },
};

export default function Header({
  activeTab,
  isDarkMode, setIsDarkMode,
  setIsMobileMenuOpen,
  username,
  onLogout
}) {
  const page = PAGE_LABELS[activeTab] || PAGE_LABELS.dashboard;
  const initials = username
    ? username.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
    : 'DG';

  return (
    <header className="h-16 bg-white dark:bg-[#1B2423] border-b border-[#E5E1D8] dark:border-[#283735] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 transition-colors duration-200">

      {/* Left: Mobile hamburger + Compact Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-xl bg-[#F4F2ED] dark:bg-[#121817] text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] border border-[#E5E1D8] dark:border-[#283735] transition-colors shrink-0 cursor-pointer"
          title="Open Navigation Menu"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Compact Breadcrumb Identifier */}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-[#68736E] dark:text-[#9AA7A3] font-medium">
            <span className="text-[#247A68] dark:text-[#2D937E] font-bold">DocGuard AI</span>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="font-semibold text-[#202B2A] dark:text-[#F4F2ED]">{page.title}</span>
            <ChevronRight className="w-3 h-3 shrink-0 hidden sm:inline" />
            <span className="truncate hidden sm:inline">{page.sub}</span>
          </div>
          <p className="text-[10px] text-[#68736E] dark:text-[#9AA7A3] font-mono tracking-wider uppercase hidden xs:block">
            Document Security Workspace
          </p>
        </div>
      </div>

      {/* Right: Theme toggle + User profile + Logout */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="w-9 h-9 rounded-xl bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] flex items-center justify-center text-[#68736E] dark:text-[#9AA7A3] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] transition-colors cursor-pointer"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {isDarkMode
            ? <Sun className="w-4 h-4 text-amber-400" />
            : <Moon className="w-4 h-4 text-[#202B2A]" />}
        </button>

        {/* User Info Capsule */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-3 border-l border-[#E5E1D8] dark:border-[#283735]">
          <div className="text-right hidden sm:block">
            <h4 className="text-xs sm:text-sm font-bold text-[#202B2A] dark:text-[#F4F2ED] leading-tight">
              {username || 'Researcher'}
            </h4>
            <p className="text-[11px] font-medium text-[#68736E] dark:text-[#9AA7A3]">
              Forensic Analyst
            </p>
          </div>

          <div className="w-9 h-9 rounded-xl bg-[#247A68] text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-[#E5E1D8] dark:ring-[#283735] shrink-0 font-mono">
            {initials}
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 text-[#68736E] dark:text-[#9AA7A3] hover:text-[#D97757] dark:hover:text-[#E28768] hover:bg-[#D97757]/10 rounded-xl transition-colors cursor-pointer"
              title="Sign Out"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
