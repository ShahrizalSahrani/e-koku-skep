
import React from 'react';
import { ClipboardCheck, History, Download, LayoutDashboard } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'new' | 'history' | 'export';
  setActiveTab: (tab: 'dashboard' | 'new' | 'history' | 'export') => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto shadow-xl bg-white">
      <header className="bg-blue-700 text-white p-6 shadow-md rounded-b-3xl">
        <div className="text-center">
          <h1 className="text-xl md:text-3xl font-black tracking-tight leading-tight uppercase">SK KEPAYANG</h1>
          <p className="text-blue-100 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] mt-1 opacity-80">Sistem E-Kokurikulum Digital</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/30">
        {children}
      </main>

      <nav className="sticky bottom-0 bg-white border-t border-slate-100 px-2 py-3 flex justify-around items-center z-50">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'dashboard' ? 'text-blue-700' : 'text-slate-400'}`}
        >
          <div className="p-1.5 rounded-xl transition-colors">
            <LayoutDashboard size={22} />
          </div>
          <span className="text-[9px] md:text-[10px] font-semibold text-center leading-tight">Dashboard<br/>Utama</span>
        </button>
        <button
          onClick={() => setActiveTab('new')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'new' ? 'text-blue-700' : 'text-slate-400'}`}
        >
          <div className="p-1.5 rounded-xl transition-colors">
            <ClipboardCheck size={22} />
          </div>
          <span className="text-[9px] md:text-[10px] font-semibold text-center leading-tight">Lapor<br/>Baru</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'history' ? 'text-blue-700' : 'text-slate-400'}`}
        >
          <div className="p-1.5 rounded-xl transition-colors">
            <History size={22} />
          </div>
          <span className="text-[9px] md:text-[10px] font-semibold text-center leading-tight">Rekod<br/>Sesi</span>
        </button>
        <button
          onClick={() => setActiveTab('export')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'export' ? 'text-blue-700' : 'text-slate-400'}`}
        >
          <div className="p-1.5 rounded-xl transition-colors">
            <Download size={22} />
          </div>
          <span className="text-[9px] md:text-[10px] font-semibold text-center leading-tight">Eksport<br/>Laporan</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
