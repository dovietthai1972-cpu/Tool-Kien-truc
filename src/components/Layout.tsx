import React from 'react';
import { HardHat, Bell, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Layout = ({ children, activeTab, onTabChange }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] font-sans">
      {/* Header */}
      <header className="h-16 md:h-20 border-b border-slate-300/60 bg-white/80 backdrop-blur-xl shrink-0 px-4 md:px-10 flex items-center justify-between z-20 sticky top-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onTabChange('dashboard')}>
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center shadow-md shadow-brand/20 group-hover:scale-105 transition-transform">
              <HardHat className="text-white w-6 h-6" />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-extrabold text-2xl tracking-tight text-slate-900 leading-none">Tool hỗ trợ Kiến trúc</span>
              <span className="text-[10px] text-slate-400 font-medium mt-1">Website được thiết kế bởi Đỗ Việt Thắng - 0944.912.072</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <button className="p-2.5 text-slate-400 hover:text-brand hover:bg-brand/5 rounded-xl relative transition-all hidden sm:block">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block"></div>
          <div className="flex items-center gap-3 group">
            <div className="text-right hidden lg:block">
              <p className="text-[14px] font-bold text-slate-900 leading-none group-hover:text-brand transition-colors">Quản trị hệ thống</p>
              <p className="text-[11px] text-slate-500 mt-1 font-medium">Administrator</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-300 shadow-sm flex items-center justify-center group-hover:ring-2 ring-brand/20 transition-all text-slate-400 group-hover:text-brand">
              <User className="w-6 h-6" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#f8fafc] hide-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full max-w-[1600px] mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
