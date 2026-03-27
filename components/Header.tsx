import React from 'react';
import { Phone, UserCircle, LayoutDashboard, PlusCircle } from 'lucide-react';

interface HeaderProps {
  onViewChange?: (view: 'survey' | 'admin') => void;
  currentView?: 'survey' | 'admin';
}

export const Header: React.FC<HeaderProps> = ({ onViewChange, currentView = 'survey' }) => {
  return (
    <header className="w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between">
        {/* Logo Text Only */}
        <div className="flex items-center gap-3 mb-4 md:mb-0 cursor-pointer" onClick={() => onViewChange?.('survey')}>
            <div className="flex flex-col">
                <h1 className="text-2xl font-bold tracking-wide uppercase text-white">GRUPO OMEGA</h1>
                <span className="text-xs text-omega-accent tracking-widest font-semibold">SUCURSAL SAN RAFAEL</span>
            </div>
        </div>

        {/* View Switcher & Contact */}
        <div className="flex flex-wrap items-center gap-4 justify-center md:justify-end">
          
          {onViewChange && (
            <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
              <button 
                onClick={() => onViewChange('survey')}
                className={`px-4 py-2 rounded text-sm font-medium flex items-center gap-2 transition-all ${currentView === 'survey' ? 'bg-omega-accent text-slate-900 shadow font-bold' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <PlusCircle size={16} /> Encuesta
              </button>
              <button 
                onClick={() => onViewChange('admin')}
                className={`px-4 py-2 rounded text-sm font-medium flex items-center gap-2 transition-all ${currentView === 'admin' ? 'bg-omega-accent text-slate-900 shadow font-bold' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <LayoutDashboard size={16} /> Reportes
              </button>
            </div>
          )}

          <div className="hidden lg:flex items-center gap-2 text-omega-accent font-bold text-lg border-l border-slate-700 pl-4">
             <Phone size={20} />
             <span>0800-220-2023</span>
          </div>
        </div>
      </div>
    </header>
  );
};