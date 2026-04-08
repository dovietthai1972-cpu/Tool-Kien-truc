import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Upload, Download, RefreshCw, Sliders, Image as ImageIcon, Eraser, RotateCcw, MousePointer2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

interface SignatureExtractorProps {
  onBack: () => void;
}

export const SignatureExtractor = ({ onBack }: SignatureExtractorProps) => {
  const [image, setImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [threshold, setThreshold] = useState(200);
  const [intensity, setIntensity] = useState(100); // 0 to 200, 100 is normal
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [eraserSize, setEraserSize] = useState(20);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);

  const [brushPos, setBrushPos] = useState<{ x: number, y: number } | null>(null);
  const resultContainerRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setProcessedImage(null);
        // Reset mask when new image is loaded
        if (maskCanvasRef.current) {
          const ctx = maskCanvasRef.current.getContext('2d');
          ctx?.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = () => {
    if (!image || !canvasRef.current) return;

    setIsProcessing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Sync mask canvas size
      if (maskCanvasRef.current) {
        if (maskCanvasRef.current.width !== img.width || maskCanvasRef.current.height !== img.height) {
          maskCanvasRef.current.width = img.width;
          maskCanvasRef.current.height = img.height;
        }
      }

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Get mask data
      let maskData: Uint8ClampedArray | null = null;
      if (maskCanvasRef.current) {
        const mCtx = maskCanvasRef.current.getContext('2d');
        if (mCtx) {
          maskData = mCtx.getImageData(0, 0, canvas.width, canvas.height).data;
        }
      }

      const intensityFactor = intensity / 100;

      for (let i = 0; i < data.length; i += 4) {
        // Apply mask first
        if (maskData && maskData[i + 3] > 0) {
          data[i + 3] = 0;
          continue;
        }

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Calculate brightness/whiteness
        if (r > threshold && g > threshold && b > threshold) {
          data[i + 3] = 0; // Alpha
        } else {
          // Apply intensity
          if (intensity !== 100) {
            data[i] = Math.max(0, Math.min(255, r * (2 - intensityFactor)));
            data[i+1] = Math.max(0, Math.min(255, g * (2 - intensityFactor)));
            data[i+2] = Math.max(0, Math.min(255, b * (2 - intensityFactor)));
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setProcessedImage(canvas.toDataURL('image/png'));
      setIsProcessing(false);
    };
    img.src = image;
  };

  useEffect(() => {
    if (image) {
      processImage();
    }
  }, [image, threshold, intensity]);

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = 'signature_extracted.png';
    link.click();
  };

  const resetMask = () => {
    if (maskCanvasRef.current) {
      const ctx = maskCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
      processImage();
    }
  };

  // Eraser drawing logic
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isEraserMode || !maskCanvasRef.current) return;
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setBrushPos(null);
      processImage();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isEraserMode || !maskCanvasRef.current || !resultContainerRef.current) return;

    const canvas = maskCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const containerRect = resultContainerRef.current.getBoundingClientRect();
    const imgElement = resultContainerRef.current.querySelector('img');
    if (!imgElement) return;

    const imgRect = imgElement.getBoundingClientRect();
    
    // Set brush position for visual feedback
    setBrushPos({ x: clientX - containerRect.left, y: clientY - containerRect.top });

    if (!isDrawing) return;

    const scaleX = canvas.width / imgRect.width;
    const scaleY = canvas.height / imgRect.height;

    const x = (clientX - imgRect.left) * scaleX;
    const y = (clientY - imgRect.top) * scaleY;

    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(x, y, (eraserSize * scaleX) / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 px-4 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold text-emerald-700 tracking-tight leading-tight">Tách chữ ký & Con dấu</h2>
          <p className="text-slate-500 text-sm">Tách chữ ký, chỉnh độ đậm nhạt và xóa chi tiết thừa.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Tải ảnh lên</label>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-emerald-400 hover:bg-emerald-50 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-all">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-600">Chọn ảnh chữ ký</p>
                </div>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>

            {image && (
              <div className="space-y-5 pt-4 border-t border-slate-100">
                {/* Threshold */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                      <Sliders className="w-3.5 h-3.5" /> Độ nhạy tách nền
                    </label>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">{threshold}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="250"
                    value={threshold}
                    onChange={(e) => setThreshold(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* Intensity */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5" /> Độ đậm nhạt
                    </label>
                    <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{intensity}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    value={intensity}
                    onChange={(e) => setIntensity(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Eraser Tools */}
                <div className="space-y-3 pt-2">
                  <label className="text-xs font-bold text-slate-700 block">Công cụ xóa chi tiết thừa</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEraserMode(!isEraserMode)}
                      className={cn(
                        "flex-1 py-2 rounded-lg border flex items-center justify-center gap-2 text-xs font-bold transition-all",
                        isEraserMode 
                          ? "bg-emerald-600 border-emerald-600 text-white shadow-md" 
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {isEraserMode ? <MousePointer2 className="w-3.5 h-3.5" /> : <Eraser className="w-3.5 h-3.5" />}
                      {isEraserMode ? "Đang xóa..." : "Bật xóa tay"}
                    </button>
                    <button
                      onClick={resetMask}
                      className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all"
                      title="Khôi phục vùng đã xóa"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {isEraserMode && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500">Kích thước tẩy</span>
                        <span className="text-[10px] font-mono text-slate-400">{eraserSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="100"
                        value={eraserSize}
                        onChange={(e) => setEraserSize(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-400"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {processedImage && (
              <button
                onClick={downloadImage}
                className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 mt-4"
              >
                <Download className="w-5 h-5" /> Tải ảnh kết quả
              </button>
            )}
          </div>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              {!image ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center space-y-3 p-8"
                >
                  <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center mx-auto text-slate-300">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-slate-600 font-bold">Chưa có ảnh nào được chọn</h3>
                    <p className="text-slate-400 text-sm">Vui lòng tải ảnh chữ ký hoặc con dấu lên để bắt đầu.</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full h-full p-6 flex flex-col gap-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                    {/* Original */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ảnh gốc</p>
                      <div className="bg-white rounded-xl border border-slate-200 p-2 h-[380px] flex items-center justify-center overflow-hidden">
                        <img src={image} alt="Original" className="max-w-full max-h-full object-contain pointer-events-none" />
                      </div>
                    </div>

                    {/* Result */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Kết quả (Nền trong suốt)</p>
                      <div 
                        ref={resultContainerRef}
                        className={cn(
                          "bg-white rounded-xl border border-slate-200 p-2 h-[380px] flex items-center justify-center overflow-hidden relative bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]",
                          isEraserMode ? "cursor-none" : "cursor-default"
                        )}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                      >
                        {isProcessing ? (
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <RefreshCw className="w-8 h-8 animate-spin" />
                            <span className="text-xs">Đang xử lý...</span>
                          </div>
                        ) : processedImage ? (
                          <img 
                            src={processedImage} 
                            alt="Processed" 
                            className="max-w-full max-h-full object-contain pointer-events-none select-none" 
                          />
                        ) : null}
                        
                        {/* Brush Preview */}
                        {isEraserMode && brushPos && (
                          <div 
                            className="absolute border border-white rounded-full pointer-events-none shadow-sm mix-blend-difference"
                            style={{
                              left: brushPos.x,
                              top: brushPos.y,
                              width: eraserSize,
                              height: eraserSize,
                              transform: 'translate(-50%, -50%)',
                              backgroundColor: 'rgba(255, 255, 255, 0.2)'
                            }}
                          />
                        )}

                        {isEraserMode && (
                          <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg animate-pulse">
                            Chế độ xóa đang bật
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-blue-800 font-bold">Hướng dẫn sử dụng:</p>
              <ul className="text-[11px] text-blue-700 list-disc list-inside space-y-0.5">
                <li>Dùng <strong>Độ nhạy</strong> để xóa nền trắng xung quanh chữ ký.</li>
                <li>Dùng <strong>Độ đậm nhạt</strong> để làm chữ ký rõ nét hơn hoặc nhạt đi.</li>
                <li>Bật <strong>Xóa tay</strong> để di chuột xóa các chữ, dòng kẻ hoặc vết bẩn không cần thiết.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <canvas ref={maskCanvasRef} className="hidden" />
    </div>
  );
};
