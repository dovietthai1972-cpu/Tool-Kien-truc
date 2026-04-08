import React, { useState, useRef, useEffect } from 'react';
import { FileUp, Trash2, Download, ArrowLeft, FileText, CheckCircle2, XCircle, Loader2, Eye, ZoomIn, AlertCircle } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import { cn } from '../lib/utils';

// Set worker source for pdfjs-dist
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface PDFEditorProps {
  onBack: () => void;
}

export const PDFEditor = ({ onBack }: PDFEditorProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [previewPage, setPreviewPage] = useState<number | null>(null);
  const [highResPreview, setHighResPreview] = useState<string | null>(null);
  const [isRenderingHighRes, setIsRenderingHighRes] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateHighResPreview = async (pageIndex: number) => {
    if (!file) return;
    setIsRenderingHighRes(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageIndex + 1);
      
      // Use a higher scale for sharp preview
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      // Set canvas dimensions to match high-res viewport
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        // Use better image smoothing
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        
        await page.render({ 
          canvasContext: context, 
          viewport: viewport,
          intent: 'print' // Better quality for text
        }).promise;
        
        setHighResPreview(canvas.toDataURL('image/jpeg', 0.95));
      }
    } catch (error) {
      console.error('Error rendering high-res preview:', error);
    } finally {
      setIsRenderingHighRes(false);
    }
  };

  useEffect(() => {
    if (previewPage !== null) {
      generateHighResPreview(previewPage);
    } else {
      setHighResPreview(null);
    }
  }, [previewPage]);

  const generateThumbnails = async (pdfData: ArrayBuffer) => {
    try {
      const loadingTask = pdfjsLib.getDocument({ data: pdfData });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;
      const thumbs: string[] = [];

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        // Slightly higher scale for better grid visibility
        const viewport = page.getViewport({ scale: 0.4 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ canvasContext: context, viewport }).promise;
          thumbs.push(canvas.toDataURL('image/jpeg', 0.6));
        }
      }
      setThumbnails(thumbs);
    } catch (error) {
      console.error('Error generating thumbnails:', error);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setIsProcessing(true);
      setThumbnails([]);
      try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const loadedPdf = await PDFDocument.load(arrayBuffer);
        const count = loadedPdf.getPageCount();
        setPageCount(count);
        
        // Generate thumbnails
        await generateThumbnails(arrayBuffer);

        // By default, all pages are selected (to be kept)
        const allPages = new Set<number>();
        for (let i = 0; i < count; i++) {
          allPages.add(i);
        }
        setSelectedPages(allPages);
      } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Không thể tải file PDF này. Vui lòng thử lại.');
      } finally {
        setIsProcessing(false);
      }
    } else if (selectedFile) {
      alert('Vui lòng chọn file định dạng PDF.');
    }
  };

  const togglePage = (index: number) => {
    const newSelected = new Set(selectedPages);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedPages(newSelected);
  };

  const selectAll = () => {
    const allPages = new Set<number>();
    for (let i = 0; i < pageCount; i++) {
      allPages.add(i);
    }
    setSelectedPages(allPages);
  };

  const deselectAll = () => {
    setSelectedPages(new Set());
  };

  const handleExport = async () => {
    if (!file || selectedPages.size === 0) return;

    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(arrayBuffer);
      const newPdf = await PDFDocument.create();
      
      const pagesToKeep = Array.from(selectedPages as Set<number>).sort((a: number, b: number) => a - b);
      const copiedPages = await newPdf.copyPages(sourcePdf, pagesToKeep);
      
      copiedPages.forEach((page) => {
        newPdf.addPage(page);
      });

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `edited_${file.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Có lỗi xảy ra khi xuất file PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold text-blue-700 tracking-tight leading-tight">Chỉnh sửa file PDF</h2>
          <p className="text-slate-500 text-sm">Tải lên file PDF và chọn các trang bạn muốn giữ lại.</p>
        </div>
      </div>

      {!file ? (
        /* Upload Area */
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="group relative bg-white border-2 border-dashed border-slate-300 rounded-2xl sm:rounded-[2.5rem] p-8 sm:p-16 text-center hover:border-blue-500 hover:bg-blue-50/30 transition-all cursor-pointer overflow-hidden"
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf"
            className="hidden"
          />
          <div className="relative z-10 space-y-3 sm:space-y-4">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-blue-50 rounded-2xl sm:rounded-[2rem] flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-500">
              <FileUp className="w-8 h-8 sm:w-12 sm:h-12 text-blue-600" />
            </div>
            <div>
              <p className="text-lg sm:text-2xl font-bold text-slate-900">Nhấp để tải lên file PDF</p>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 sm:mt-2">Hỗ trợ file PDF lên đến 50MB</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      ) : (
        /* Editor Area */
        <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* File Info & Actions */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 sticky top-16 sm:top-24 z-30 backdrop-blur-md bg-white/90">
            <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 truncate text-sm sm:text-base">{file.name}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium uppercase tracking-wider">{pageCount} trang • {(file!.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto">
              <button 
                onClick={() => {
                  setFile(null);
                  setPageCount(0);
                  setSelectedPages(new Set());
                  setThumbnails([]);
                }}
                className="flex-1 md:flex-none px-3 sm:px-5 py-2 sm:py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-lg sm:rounded-xl transition-all flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm"
              >
                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Xóa
              </button>
              <button 
                onClick={handleExport}
                disabled={isProcessing || selectedPages.size === 0}
                className="flex-[2] md:flex-none px-4 sm:px-8 py-2 sm:py-2.5 bg-blue-600 text-white font-bold rounded-lg sm:rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-1.5 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm"
              >
                {isProcessing ? (
                  <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
                Xuất file ({selectedPages.size})
              </button>
            </div>
          </div>

          {/* Page Selection Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between px-2 gap-2">
            <div className="flex items-center gap-3 sm:gap-4">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Chọn trang giữ lại</h3>
              <div className="flex items-center gap-2">
                <button onClick={selectAll} className="text-[10px] sm:text-xs font-bold text-blue-600 hover:underline">Tất cả</button>
                <span className="text-slate-300">|</span>
                <button onClick={deselectAll} className="text-[10px] sm:text-xs font-bold text-slate-600 hover:underline">Bỏ chọn</button>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 italic">* Nhấp ảnh để chọn, kính lúp để xem to</p>
          </div>

          {/* Pages Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-6">
            {Array.from({ length: pageCount }).map((_, i) => (
              <div key={i} className="relative group">
                <button
                  onClick={() => togglePage(i)}
                  className={cn(
                    "w-full aspect-[3/4.2] rounded-xl sm:rounded-2xl border-2 transition-all flex flex-col items-center justify-center relative overflow-hidden bg-white",
                    selectedPages.has(i) 
                      ? "border-blue-500 shadow-lg shadow-blue-500/10 ring-2 sm:ring-4 ring-blue-500/5" 
                      : "border-slate-200 hover:border-slate-300 opacity-60 grayscale-[0.5]"
                  )}
                >
                  {thumbnails[i] ? (
                    <img src={thumbnails[i]} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-slate-300">
                      <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                      <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest">Đang tải</span>
                    </div>
                  )}

                  {/* Page Number Badge */}
                  <div className={cn(
                    "absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[8px] sm:text-[10px] font-bold shadow-sm z-10",
                    selectedPages.has(i) ? "bg-blue-500 text-white" : "bg-slate-700 text-white"
                  )}>
                    Trang {i + 1}
                  </div>
                  
                  {/* Status Indicator */}
                  <div className="absolute top-1.5 right-1.5 z-10">
                    {selectedPages.has(i) ? (
                      <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6 text-blue-500 fill-white" />
                    ) : (
                      <XCircle className="w-4 h-4 sm:w-6 sm:h-6 text-slate-300 fill-white" />
                    )}
                  </div>

                  {/* Selection Overlay */}
                  {!selectedPages.has(i) && (
                    <div className="absolute inset-0 bg-slate-900/10 flex items-center justify-center">
                      <div className="bg-white/90 px-2 py-0.5 rounded-full text-[8px] sm:text-[10px] font-bold text-slate-600 shadow-sm">
                        Đã xóa
                      </div>
                    </div>
                  )}
                </button>

                {/* Zoom Button */}
                {thumbnails[i] && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewPage(i);
                    }}
                    className="absolute top-1.5 left-1.5 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 rounded-lg flex items-center justify-center text-slate-600 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white hover:text-blue-600 z-20"
                  >
                    <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      {previewPage !== null && (
        <div 
          className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-300"
          onClick={() => setPreviewPage(null)}
        >
          <div 
            className="relative w-full max-w-5xl max-h-[95vh] bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Xem chi tiết trang {previewPage + 1}</h3>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Chế độ xem độ phân giải cao</p>
                </div>
              </div>
              <button 
                onClick={() => setPreviewPage(null)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors group"
              >
                <XCircle className="w-8 h-8 text-slate-300 group-hover:text-slate-400 transition-colors" />
              </button>
            </div>

            {/* Modal Content (Image Area) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-10 bg-slate-50/50 flex justify-center items-start">
              {isRenderingHighRes ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                  <p className="font-bold text-slate-600 animate-pulse">Đang làm nét hình ảnh...</p>
                </div>
              ) : highResPreview ? (
                <img 
                  src={highResPreview} 
                  alt={`Preview Page ${previewPage + 1}`} 
                  className="max-w-full h-auto shadow-2xl rounded-lg border border-slate-200"
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-400">
                  <AlertCircle className="w-12 h-12" />
                  <p className="font-bold">Không thể tải bản xem trước</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
              <div className="text-sm text-slate-500 font-medium">
                Sử dụng nút bên phải để thay đổi trạng thái trang này
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button 
                  onClick={() => setPreviewPage(null)}
                  className="flex-1 sm:flex-none px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-2xl transition-all"
                >
                  Đóng
                </button>
                <button 
                  onClick={() => {
                    togglePage(previewPage);
                    setPreviewPage(null);
                  }}
                  className={cn(
                    "flex-1 sm:flex-none px-10 py-3 rounded-2xl font-bold transition-all shadow-lg",
                    selectedPages.has(previewPage) 
                      ? "bg-red-500 text-white shadow-red-500/20 hover:bg-red-600" 
                      : "bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-700"
                  )}
                >
                  {selectedPages.has(previewPage) ? "Xóa trang này" : "Giữ trang này"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isProcessing && !file && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="font-bold text-slate-900">Đang tải và xử lý file PDF...</p>
          </div>
        </div>
      )}
    </div>
  );
};
