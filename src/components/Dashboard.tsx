import React from 'react';
import { Calculator, FileText, ClipboardList, ArrowRight, Scissors, FileImage, Settings } from 'lucide-react';
import { cn } from '../lib/utils';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  onClick: () => void;
  badge?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon: Icon, color, onClick, badge }) => (
  <button 
    onClick={onClick}
    className="group relative bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 text-left overflow-hidden flex flex-col h-full"
  >
    {/* Background Accent */}
    <div className={cn(
      "absolute -right-6 -top-6 w-20 h-20 sm:w-24 sm:h-24 rounded-full opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500",
      color
    )} />
    
    <div className="flex items-start justify-between mb-3 sm:mb-4">
      <div className={cn(
        "w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-lg shadow-slate-100",
        color
      )}>
        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
      {badge && (
        <span className="px-2 py-0.5 bg-brand/10 text-brand text-[8px] sm:text-[9px] font-bold uppercase tracking-widest rounded-full">
          {badge}
        </span>
      )}
    </div>
    
    <div className="flex-1">
      <h3 className="text-base sm:text-lg font-bold text-blue-700 mb-1 sm:mb-2 group-hover:text-blue-600 transition-colors">{title}</h3>
      <p className="text-slate-500 text-[10px] sm:text-xs leading-relaxed line-clamp-2 sm:line-clamp-none">
        {description}
      </p>
    </div>
    
    <div className="flex items-center justify-end mt-3 sm:mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand">
        <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
      </div>
    </div>
  </button>
);

interface DashboardProps {
  onTabChange: (tab: string) => void;
}

export const Dashboard = ({ onTabChange }: DashboardProps) => {
  const features = [
    {
      id: 'projects',
      title: 'Mẫu hợp đồng Xây dựng',
      description: 'Thư viện các mẫu hợp đồng giao nhận thi công, hợp đồng thiết kế và các văn bản pháp lý liên quan.',
      icon: ClipboardList,
      color: 'bg-blue-500 text-white',
      badge: 'Mới'
    },
    {
      id: 'estimator',
      title: 'Lập Dự toán',
      description: 'Công cụ tính toán khối lượng, đơn giá và tổng mức đầu tư chuyên nghiệp, xuất Excel chuẩn.',
      icon: Calculator,
      color: 'bg-emerald-500 text-white',
      badge: 'Phổ biến'
    },
    {
      id: 'forms',
      title: 'Mẫu đơn Xây dựng',
      description: 'Thư viện mẫu đơn xin cấp phép, hợp đồng và biên bản nghiệm thu theo quy định mới nhất.',
      icon: FileText,
      color: 'bg-amber-500 text-white',
      badge: '20+ Mẫu'
    },
    {
      id: 'pdf-tools',
      title: 'Tool hỗ trợ khác',
      description: 'Chỉnh sửa PDF, tách chữ ký, con dấu và các công cụ tiện ích khác.',
      icon: Settings,
      color: 'bg-indigo-600 text-white',
      badge: 'Mới'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 py-2">
      {/* Features Grid */}
      <div className="space-y-4">
        <div className="flex items-end justify-between px-2">
          <div>
            <h2 className="text-2xl font-bold text-blue-700">Chức năng hệ thống</h2>
            <p className="text-slate-500 text-sm mt-0.5">Truy cập nhanh các công cụ hỗ trợ công việc của bạn</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {features.map((feature) => (
            <FeatureCard 
              key={feature.id}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              color={feature.color}
              badge={feature.badge}
              onClick={() => onTabChange(feature.id)}
            />
          ))}
        </div>
      </div>

    </div>
  );
};
