
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeNav?: 'explore' | 'saved' | 'events' | 'chat' | 'settings';
  onNavChange?: (nav: 'explore' | 'saved' | 'events' | 'chat' | 'settings') => void;
  savedCount?: number;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  activeNav = 'explore',
  onNavChange = () => { },
  savedCount = 0
}) => {
  return (
    <div className="min-h-screen bg-slate-50 pb-32 flex flex-col items-center">
      <header className="w-full max-w-2xl px-6 py-4 sticky top-0 bg-white/80 backdrop-blur-md z-40 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavChange('explore')}>
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
            <span className="material-symbols-outlined text-[20px]">map</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">태이놀이터</h1>
        </div>
        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <span className="material-symbols-outlined text-slate-500">menu</span>
        </button>
      </header>

      <main className="w-full max-w-2xl px-4 py-6">
        {children}
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 px-2 py-3 z-50">
        <div className="flex items-center justify-around">
          <button
            onClick={() => onNavChange('explore')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${activeNav === 'explore'
              ? 'bg-indigo-50 text-indigo-600'
              : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <span className="material-symbols-outlined text-[24px]">explore</span>
            <span className="text-[10px] font-bold">탐색</span>
          </button>

          <button
            onClick={() => onNavChange('saved')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all relative ${activeNav === 'saved'
              ? 'bg-indigo-50 text-indigo-600'
              : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <span className="material-symbols-outlined text-[24px]">bookmark</span>
            <span className="text-[10px] font-bold">저장됨</span>
            {savedCount > 0 && (
              <span className="absolute top-1 right-3 bg-rose-500 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {savedCount > 99 ? '99+' : savedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onNavChange('events')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${activeNav === 'events'
              ? 'bg-purple-50 text-purple-600'
              : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <span className="material-symbols-outlined text-[24px]">event</span>
            <span className="text-[10px] font-bold">행사</span>
          </button>

          <button
            onClick={() => onNavChange('chat')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${activeNav === 'chat'
              ? 'bg-green-50 text-green-600'
              : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <span className="material-symbols-outlined text-[24px]">chat</span>
            <span className="text-[10px] font-bold">채팅</span>
          </button>

          <button
            onClick={() => onNavChange('settings')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${activeNav === 'settings'
              ? 'bg-indigo-50 text-indigo-600'
              : 'text-slate-400 hover:text-slate-600'
              }`}
          >
            <span className="material-symbols-outlined text-[24px]">settings</span>
            <span className="text-[10px] font-bold">설정</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Layout;