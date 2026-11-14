import React from 'react';
import { 
  LayoutDashboard, 
  FileSearch, 
  FolderKanban, 
  Settings, 
  ShieldCheck,
  X
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, documentCount, isMobileMenuOpen, setIsMobileMenuOpen }) {
  const navItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: LayoutDashboard,
      badge: null
    },
    { 
      id: 'analyze', 
      label: 'Analyze Document', 
      icon: FileSearch,
      badge: { text: 'UPLOAD', style: 'bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] font-bold' }
    },
    { 
      id: 'documents', 
      label: 'My Documents', 
      icon: FolderKanban,
      badge: { text: documentCount || '0', style: 'bg-[#F4F2ED] dark:bg-[#121817] text-[#68736E] dark:text-[#9AA7A3] font-semibold' }
    },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: Settings,
      badge: null
    },
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    if (setIsMobileMenuOpen) setIsMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#1B2423] text-[#202B2A] dark:text-[#F4F2ED] transition-colors">
      <div className="p-5 flex-1">
        {/* Logo & Mobile Close */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#247A68] text-white flex items-center justify-center shadow-md shadow-[#247A68]/20 shrink-0">
              <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-[#202B2A] dark:text-[#F4F2ED] tracking-tight text-lg">DocGuard</span>
                <span className="text-xs bg-[#247A68]/15 text-[#247A68] dark:text-[#2D937E] px-1.5 py-0.5 rounded font-bold border border-[#247A68]/30">AI</span>
              </div>
              <p className="text-[10px] tracking-widest uppercase font-bold text-[#68736E] dark:text-[#9AA7A3]">
                Forensic Engine
              </p>
            </div>
          </div>

          {setIsMobileMenuOpen && (
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-[#68736E] hover:text-[#202B2A] dark:hover:text-[#F4F2ED] rounded-lg transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Status badge */}
        <div className="mb-6 px-3 py-1.5 bg-[#F4F2ED] dark:bg-[#121817] border border-[#E5E1D8] dark:border-[#283735] rounded-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#247A68] dark:bg-[#2D937E] animate-pulse shrink-0"></span>
          <span className="text-xs font-semibold text-[#202B2A] dark:text-[#F4F2ED]">
            Tamper Detection Lab
          </span>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#247A68] text-white shadow-md shadow-[#247A68]/20 font-bold'
                    : 'text-[#68736E] dark:text-[#9AA7A3] hover:bg-[#F4F2ED] dark:hover:bg-[#121817] hover:text-[#202B2A] dark:hover:text-[#F4F2ED]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#68736E] dark:text-[#9AA7A3]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white' : item.badge.style}`}>
                    {item.badge.text}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer — version only, NO model info card */}
      <div className="p-4 border-t border-[#E5E1D8] dark:border-[#283735] mx-3 mb-3">
        <p className="text-[11px] text-[#68736E] dark:text-[#9AA7A3] text-center">
          DocGuard AI &copy; 2026 &mdash; v1.0.0
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white dark:bg-[#1B2423] border-r border-[#E5E1D8] dark:border-[#283735] flex-col shrink-0 min-h-screen sticky top-0 h-screen transition-colors duration-200">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative w-72 max-w-[82vw] bg-white dark:bg-[#1B2423] border-r border-[#E5E1D8] dark:border-[#283735] h-full z-10 shadow-2xl animate-fadeIn">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
