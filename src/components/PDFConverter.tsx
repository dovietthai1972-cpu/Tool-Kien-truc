import React, { useState, useRef } from 'react';
import { FileUp, Trash2, Download, ArrowLeft, FileImage, Loader2, CheckCircle2, AlertCircle, FileType } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { cn } from '../lib/utils';

// Set worker source for pdfjs-dist
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface PDFConverterProps {
  onBack: () => void;
}

export const PDFConverter = ({ onBack }: PDFConverterProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [format, setFormat] = useState<'png' | 'jpeg'>('jpeg');
  const [quality, setQuality] = useState(0.8);
  const [scale, setScale] = useState(2); // Default 2x for good quality
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setIsProcessing(true);
      try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        setPageCount(pdf.numPages);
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

  const handleConvert = async () => {
    if (!file) return;

    setIsProcessing(true);
    setProgress(0);
    const zip = new JSZip();
    const folderName = file.name.replace('.pdf', '');
    const imgFolder = zip.folder(folderName);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          context.imageSmoothingEnabled = true;
          context.imageSmoothingQuality = 'high';
          
          await page.render({ canvasContext: context, viewport }).promise;
          const dataUrl = canvas.toDataURL(`image/${format}`, quality);
          const base64Data = dataUrl.split(',')[1];
          
          imgFolder?.file(`page_${i}.${format}`, base64Data, { base64: true });
        }
        
        setProgress(Math.round((i / numPages) * 100));
      }

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${folderName}_images.zip`);
      
    } catch (error) {
      console.error('Error converting PDF:', error);
      alert('Có lỗi xảy ra khi chuyển đổi file PDF.');
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold text-blue-700 tracking-tight leading-tight">Chuyển đổi PDF sang Ảnh</h2>
          <p className="text-slate-500 text-sm">Chuyển đổi các trang PDF thành định dạng PNG hoặc JPG chất lượng cao.</p>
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
              <FileImage className="w-8 h-8 sm:w-12 sm:h-12 text-blue-600" />
            </div>
            <div>
              <p className="text-lg sm:text-2xl font-bold text-slate-900">Nhấp để tải lên file PDF</p>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 sm:mt-2">Hệ thống sẽ chuyển đổi từng trang thành file ảnh riêng biệt</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      ) : (
        /* Settings & Action Area */
        <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* File Info Card */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0">
                <FileType className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 truncate text-sm sm:text-base">{file.name}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium uppercase tracking-wider">{pageCount} trang • {(file!.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>
            <button 
              onClick={() => setFile(null)}
              className="w-full md:w-auto px-4 sm:px-5 py-2 sm:py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-lg sm:rounded-xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Thay đổi file
            </button>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm space-y-4 sm:space-y-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                  <FileType className="w-3.5 h-3.5 sm:w-4 h-4" />
                </div>
                Cấu hình định dạng
              </h3>
              
              <div className="space-y-3 sm:space-y-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Định dạng đầu ra</label>
                  <div className="flex gap-2 sm:gap-3">
                    {['jpeg', 'png'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setFormat(f as any)}
                        className={cn(
                          "flex-1 py-2 sm:py-3 rounded-lg sm:rounded-xl font-bold border-2 transition-all uppercase tracking-widest text-[10px] sm:text-sm",
                          format === f 
                            ? "bg-blue-50 border-blue-500 text-blue-600" 
                            : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                        )}
                      >
                        {f === 'jpeg' ? 'JPG' : 'PNG'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Chất lượng hình ảnh</label>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1" 
                      step="0.1"
                      value={quality}
                      onChange={(e) => setQuality(parseFloat(e.target.value))}
                      className="flex-1 accent-blue-600 h-1.5 sm:h-2"
                    />
                    <span className="w-10 sm:w-12 text-center font-bold text-blue-600 bg-blue-50 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-sm">
                      {Math.round(quality * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm space-y-4 sm:space-y-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                  <Download className="w-3.5 h-3.5 sm:w-4 h-4" />
                </div>
                Độ phân giải
              </h3>

              <div className="space-y-3 sm:space-y-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Kích thước (Scale)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((s) => (
                      <button
                        key={s}
                        onClick={() => setScale(s)}
                        className={cn(
                          "py-2 sm:py-3 rounded-lg sm:rounded-xl font-bold border-2 transition-all text-[10px] sm:text-sm",
                          scale === s 
                            ? "bg-emerald-50 border-emerald-500 text-emerald-600" 
                            : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                        )}
                      >
                        {s}x {s === 1 ? '(Gốc)' : s === 2 ? '(Nét)' : '(Cực nét)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <AlertCircle className="w-3.5 h-3.5 sm:w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <p className="text-[9px] sm:text-[11px] text-slate-500 leading-relaxed">
                      Scale cao thì ảnh nét hơn nhưng dung lượng lớn. Khuyên dùng 2x cho chất lượng tốt nhất.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex flex-col items-center gap-3 sm:gap-4 pt-2 sm:pt-4">
            <button 
              onClick={handleConvert}
              disabled={isProcessing}
              className="w-full max-w-md py-3 sm:py-4 bg-blue-600 text-white font-bold rounded-xl sm:rounded-2xl shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg"
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
              ) : (
                <Download className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
              {isProcessing ? `Đang xử lý... ${progress}%` : 'Bắt đầu chuyển đổi'}
            </button>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Tất cả trang sẽ được nén vào 1 file ZIP</p>
          </div>
        </div>
      )}

      {isProcessing && progress > 0 && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-md p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl space-y-4 sm:space-y-6">
            <div className="flex flex-col items-center gap-3 sm:gap-4 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-50 rounded-xl sm:rounded-2xl flex items-center justify-center">
                <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 animate-spin" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">Đang xử lý PDF</h3>
                <p className="text-slate-500 text-xs sm:text-sm mt-0.5 sm:mt-1">Vui lòng không đóng trình duyệt...</p>
              </div>
            </div>
            
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex justify-between text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                <span>Tiến độ</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 sm:h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[8px] sm:text-[10px] text-center text-slate-400 font-medium italic">
                Đang render trang {Math.ceil((progress / 100) * pageCount)} / {pageCount}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
