import React from 'react';
import { LayoutDashboard, Package, Users, ShoppingCart, FileText, Wallet } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'NEW_ORDER', label: 'New Order', icon: ShoppingCart },
    { id: 'INVENTORY', label: 'Inventory', icon: Package },
    { id: 'CLIENTS', label: 'Clients & Debt', icon: Users },
    { id: 'PAYMENTS', label: 'Payments', icon: Wallet },
    { id: 'ORDER_HISTORY', label: 'Order History', icon: FileText },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-full shadow-xl z-20 font-sans">
      {/* Brand Section - Updated to Butcher Pro */}
      <div className="p-6 flex flex-col items-center border-b border-slate-800 bg-slate-950">
        <div className="bg-white p-2 rounded-lg h-24 w-24 flex items-center justify-center shadow-2xl shadow-black/50 mb-4 border-2 border-slate-800">
          <img 
            src="https://cdn-icons-png.flaticon.com/512/3143/3143643.png" 
            alt="Butcher Pro Logo" 
            className="w-full h-full object-contain p-1"
          />
        </div>
        <div className="text-center w-full">
          <h1 className="font-black text-2xl tracking-tighter uppercase leading-none text-white font-serif">BUTCHER</h1>
          <h1 className="font-black text-3xl tracking-tighter uppercase leading-none mb-1 text-red-600 font-serif">PRO</h1>
          <div className="flex items-center justify-center gap-3 opacity-80">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-slate-500"></div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Est. 2026</p>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-slate-500"></div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewState)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group relative overflow-hidden ${
                isActive
                  ? 'bg-red-700 text-white shadow-lg shadow-red-900/40'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-0 h-full w-1 bg-red-400"></div>
              )}
              <Icon size={20} className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'} transition-colors relative z-10`} />
              <span className="font-medium tracking-wide relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <div className="bg-slate-900 rounded-md p-3 border border-slate-800 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></div>
          <div>
             <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">System Status</p>
             <p className="text-xs font-bold text-slate-300">Operational</p>
          </div>
        </div>
      </div>
    </div>
  );
};