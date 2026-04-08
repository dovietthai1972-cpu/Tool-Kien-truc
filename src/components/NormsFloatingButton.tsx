import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, X, BookOpen, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

export const NormsFloatingButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'material' | 'steel'>('material');

  const materialNorms = [
    { label: 'Xi măng', value: '0.2 tấn/m²' },
    { label: 'Gạch thẻ', value: '3.000 viên / nhà' },
    { label: 'Gạch 6 lỗ', value: '200 viên/m²' },
    { label: 'Đá 1x2', value: '0.6 m³/m²' },
    { label: 'Cát đúc + cát xây', value: '0.46 m³/m²' },
    { label: 'Cát tô', value: '0.18 m³/m²' },
    { label: 'Đá 4x6', value: '0.17 m³/m² móng' },
    { label: 'Sắt cây xây dựng', value: '35 kg/m² (sử dụng)' },
    { label: 'Đá hộc xây móng', value: 'Tính theo thực tế' },
  ];

  const steelNorms = [
    { label: 'Móng đơn (móng bằng)', value: '13 kg/m² móng' },
    { label: 'Móng băng 1 phương', value: '25,8 kg/m² móng' },
    { label: 'Móng băng 2 phương', value: '37,5 kg/m² móng' },
    { label: 'Thép dầm + cột', value: '15 kg/m² móng' },
    { label: 'Thép cầu thang', value: '119,5 kg/tầng' },
  ];

  const currentNorms = modalType === 'material' ? materialNorms : steelNorms;
  const modalTitle = modalType === 'material' ? 'Định mức vật liệu tham khảo' : 'Định mức sắt tham khảo';
  const modalSubtitle = modalType === 'material' ? 'HẠNG MỤC: PHẦN XÂY THÔ' : 'HẠNG MỤC: KẾT CẤU THÉP';

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="flex flex-col items-end gap-2 mb-2"
            >
              <button
                onClick={() => {
                  setModalType('material');
                  setShowModal(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-300 rounded-2xl shadow-xl hover:bg-slate-50 transition-all group"
              >
                <span className="text-sm font-bold text-slate-700">Định mức vật liệu tham khảo</span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-slate-500 group-hover:text-white transition-all">
                  <BookOpen className="w-4 h-4" />
                </div>
              </button>

              <button
                onClick={() => {
                  setModalType('steel');
                  setShowModal(true);
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-300 rounded-2xl shadow-xl hover:bg-slate-50 transition-all group"
              >
                <span className="text-sm font-bold text-slate-700">Định mức sắt tham khảo</span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-slate-500 group-hover:text-white transition-all">
                  <BookOpen className="w-4 h-4" />
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 group",
            isOpen ? "bg-slate-800 text-white rotate-90" : "bg-slate-500 text-white hover:bg-slate-600"
          )}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Info className="w-6 h-6" />}
          {!isOpen && (
            <span className="absolute right-full mr-4 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Định mức tham khảo
            </span>
          )}
        </button>
      </div>

      {/* Modal Popup */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className={cn(
                "p-6 border-b border-slate-100 flex items-center justify-between text-white transition-colors duration-500",
                modalType === 'material' ? "bg-emerald-600" : "bg-blue-600"
              )}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold leading-tight">{modalTitle}</h2>
                    <p className="text-slate-100 text-xs font-bold uppercase tracking-wider mt-0.5">{modalSubtitle}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 hide-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {currentNorms.map((norm, index) => (
                    <motion.div 
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        "flex flex-col p-4 rounded-3xl border transition-all group",
                        modalType === 'material' 
                          ? "bg-emerald-50/30 border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50/60" 
                          : "bg-blue-50/30 border-blue-100 hover:border-blue-300 hover:bg-blue-50/60"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          modalType === 'material' ? "bg-emerald-600" : "bg-blue-600"
                        )} />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {modalType === 'material' ? 'Vật liệu' : 'Kết cấu'}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className={cn(
                          "text-sm font-bold transition-colors",
                          modalType === 'material' ? "text-emerald-800 group-hover:text-emerald-900" : "text-blue-800 group-hover:text-blue-900"
                        )}>{norm.label}</span>
                        <span className="text-base font-extrabold text-slate-600">
                          {norm.value}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="p-5 bg-amber-50/50 border border-amber-100/50 rounded-[2rem] flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 shadow-sm">
                    <Info className="w-6 h-6" />
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed font-bold italic">
                    Lưu ý: Thông tin này nhằm mục tiêu giúp nhắc người dùng khi làm dự toán. Các số liệu có thể thay đổi tùy theo thực tế công trình.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
