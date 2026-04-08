import React, { useState } from 'react';
import { Scissors, FileImage, ArrowLeft, ChevronRight, PenTool } from 'lucide-react';
import { PDFEditor } from './PDFEditor';
import { PDFConverter } from './PDFConverter';
import { SignatureExtractor } from './SignatureExtractor';
import { cn } from '../lib/utils';

interface PDFToolsProps {
  onBack: () => void;
}

type ToolType = 'menu' | 'editor' | 'converter' | 'signature';

export const PDFTools = ({ onBack }: PDFToolsProps) => {
  const [activeTool, setActiveTool] = useState<ToolType>('menu');

  if (activeTool === 'editor') {
    return <PDFEditor onBack={() => setActiveTool('menu')} />;
  }

  if (activeTool === 'converter') {
    return <PDFConverter onBack={() => setActiveTool('menu')} />;
  }

  if (activeTool === 'signature') {
    return <SignatureExtractor onBack={() => setActiveTool('menu')} />;
  }

  const tools = [
    {
      id: 'editor',
      title: 'Chỉnh sửa file PDF',
      description: 'Xóa bớt các trang không cần thiết, sắp xếp lại tài liệu và xuất file PDF mới.',
      icon: Scissors,
      color: 'bg-red-500',
      lightColor: 'bg-red-50',
      textColor: 'text-red-600'
    },
    {
      id: 'converter',
      title: 'Chuyển đổi PDF sang Ảnh',
      description: 'Chuyển đổi các trang PDF thành định dạng PNG hoặc JPG chất lượng cao, tải về file ZIP.',
      icon: FileImage,
      color: 'bg-indigo-500',
      lightColor: 'bg-indigo-50',
      textColor: 'text-indigo-600'
    },
    {
      id: 'signature',
      title: 'Tách chữ ký & Con dấu',
      description: 'Tách chữ ký hoặc con dấu từ ảnh chụp, xóa nền trắng để chèn vào văn bản.',
      icon: PenTool,
      color: 'bg-emerald-500',
      lightColor: 'bg-emerald-50',
      textColor: 'text-emerald-600'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 px-4 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold text-blue-700 tracking-tight leading-tight">Tool hỗ trợ khác</h2>
          <p className="text-slate-500 text-sm">Chọn công cụ bạn muốn sử dụng.</p>
        </div>
      </div>

      {/* Tools Menu */}
      <div className="grid grid-cols-1 gap-4">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id as ToolType)}
            className="group bg-white p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 text-left flex items-center gap-4 sm:gap-6"
          >
            <div className={cn(
              "w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-lg shadow-slate-100 shrink-0",
              tool.color,
              "text-white"
            )}>
              <tool.icon className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            
            <div className="flex-1">
              <h3 className="text-base sm:text-xl font-bold text-slate-900 mb-0.5 sm:mb-1 group-hover:text-blue-600 transition-colors">{tool.title}</h3>
              <p className="text-slate-500 text-[11px] sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-none">
                {tool.description}
              </p>
            </div>

            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all shrink-0">
              <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>
          </button>
        ))}
      </div>

    </div>
  );
};
