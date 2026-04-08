import React from 'react';
import { Search, Filter, Plus, MapPin, Calendar, MoreVertical, ChevronRight, ArrowLeft } from 'lucide-react';
import { MOCK_PROJECTS } from '../constants';
import { cn } from '../lib/utils';

interface ProjectListProps {
  onBack: () => void;
}

export const ProjectList = ({ onBack }: ProjectListProps) => {
  return (
    <div className="space-y-6">
      {/* Back Button & Title */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 leading-tight">Danh sách Dự án</h2>
          <p className="text-slate-500 text-sm mt-0.5">Quản lý và theo dõi tiến độ các công trình đang thực hiện.</p>
        </div>
      </div>

      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Tìm kiếm dự án, địa điểm..." 
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors">
            <Filter className="w-5 h-5" />
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-brand text-white rounded-xl text-sm font-bold hover:bg-brand/90 transition-all shadow-lg shadow-brand/20">
            <Plus className="w-5 h-5" />
            Thêm Dự Án
          </button>
        </div>
      </div>

      {/* Projects Table/List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tên Dự Án</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng Thái</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tiến Độ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ngân Sách</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Thời Gian</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {MOCK_PROJECTS.map((project) => (
                <tr key={project.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-brand/10 group-hover:text-brand transition-colors">
                        <MapPin className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{project.name}</p>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {project.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider",
                      project.status === 'In Progress' ? "bg-blue-50 text-blue-600" :
                      project.status === 'Planning' ? "bg-amber-50 text-amber-600" :
                      project.status === 'On Hold' ? "bg-slate-100 text-slate-600" :
                      "bg-emerald-50 text-emerald-600"
                    )}>
                      {project.status === 'In Progress' ? 'Đang thi công' :
                       project.status === 'Planning' ? 'Lập kế hoạch' :
                       project.status === 'On Hold' ? 'Tạm dừng' : 'Hoàn thành'}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="w-32">
                      <div className="flex justify-between text-[10px] font-bold mb-1.5">
                        <span className="text-slate-400">Hoàn thành</span>
                        <span className="text-slate-900">{project.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            project.progress === 100 ? "bg-emerald-500" : "bg-brand"
                          )}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-slate-900">${(project.budget / 1000000).toFixed(2)}M</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-tighter">
                      Đã chi: ${(project.spent / 1000).toFixed(0)}k
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{new Date(project.startDate).toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' })}</span>
                      <ChevronRight className="w-3 h-3 text-slate-300" />
                      <span>{new Date(project.endDate).toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' })}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Simulation */}
      <div className="flex items-center justify-between px-2">
        <p className="text-xs text-slate-500 font-medium">Đang hiển thị 1 đến 4 trong số 12 dự án</p>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-white border border-slate-300 text-slate-400 rounded-lg text-xs font-bold cursor-not-allowed">Trước</button>
          <button className="px-3 py-1.5 bg-white border border-slate-300 text-brand rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors">Tiếp</button>
        </div>
      </div>
    </div>
  );
};
