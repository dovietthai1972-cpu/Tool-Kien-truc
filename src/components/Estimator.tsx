import React, { useState, useRef } from 'react';
import { Calculator, Plus, Trash2, Download, RefreshCw, FileSpreadsheet, FileText as FilePdf, X, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import * as XLSX from 'xlsx-js-style';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface EstimateItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

interface EstimatorProps {
  onBack: () => void;
}

export const Estimator = ({ onBack }: EstimatorProps) => {
  const [items, setItems] = useState<EstimateItem[]>([
    { id: '1', code: '', name: '', unit: '', quantity: 0, unitPrice: 0 },
  ]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportStep, setExportStep] = useState(1);
  const [exportFileName, setExportFileName] = useState('Du_Toan_Vat_Tu');

  // Metadata for the table
  const [tableName, setTableName] = useState('BẢNG DỰ TOÁN CHI PHÍ');
  const [projectName, setProjectName] = useState('');
  const [constructionName, setConstructionName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [isTaxEnabled, setIsTaxEnabled] = useState(true);
  const [taxRate, setTaxRate] = useState(10);
  const pdfTemplateRef = useRef<HTMLDivElement>(null);

  const addRow = () => {
    const newItem: EstimateItem = {
      id: Math.random().toString(36).substr(2, 9),
      code: '',
      name: '',
      unit: '',
      quantity: 0,
      unitPrice: 0,
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    } else {
      setItems([{ id: '1', code: '', name: '', unit: '', quantity: 0, unitPrice: 0 }]);
    }
  };

  const updateItem = (id: string, field: keyof EstimateItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const formatDisplayNumber = (num: number) => {
    if (num === 0) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>, id: string, field: 'quantity' | 'unitPrice') => {
    const input = e.target;
    const cursor = input.selectionStart;
    const value = input.value;
    
    // Chỉ giữ lại các chữ số
    const numericValue = value.replace(/\D/g, '');
    const num = parseInt(numericValue, 10) || 0;
    
    updateItem(id, field, num);

    // Khôi phục vị trí con trỏ sau khi React render lại
    requestAnimationFrame(() => {
      if (input && cursor !== null) {
        input.setSelectionRange(cursor, cursor);
      }
    });
  };

  const total = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const taxAmount = isTaxEnabled ? Math.round(total * (taxRate / 100)) : 0;
  const grandTotal = total + taxAmount;

  const handleExportExcel = () => {
    // Header rows
    const headerRows = [
      [tableName.toUpperCase()],
      [`DỰ ÁN: ${projectName.toUpperCase()}`],
      [`CÔNG TRÌNH: ${constructionName.toUpperCase()}`],
      [`HẠNG MỤC: ${categoryName.toUpperCase()}`],
      [] // Empty row before table
    ];

    // Column headers
    const columnHeaders = [
      ['STT', 'Mã hiệu', 'Nội dung công việc', 'Đơn vị', 'Khối lượng', 'Đơn giá', 'Thành tiền']
    ];

    // Table data
    const tableData = items.map((item, index) => [
      index + 1,
      item.code,
      item.name,
      item.unit,
      item.quantity,
      item.unitPrice,
      item.quantity * item.unitPrice
    ]);

    // Total row
    const totalRow = [
      ['', '', 'TỔNG CỘNG', '', '', '', total]
    ];

    // Combine all rows
    const allRows = [...headerRows, ...columnHeaders, ...tableData, ...totalRow];

    const worksheet = XLSX.utils.aoa_to_sheet(allRows);

    // Apply styles to header rows
    const headerStyle = {
      alignment: { horizontal: 'center', vertical: 'center' },
      font: { bold: true }
    };

    // Apply styles to cells A1 to G4 (header rows)
    for (let r = 0; r < 4; r++) {
      const cellAddress = XLSX.utils.encode_cell({ r, c: 0 });
      if (!worksheet[cellAddress]) worksheet[cellAddress] = { v: allRows[r][0] };
      worksheet[cellAddress].s = headerStyle;
    }

    // Apply styles to column headers (row 5)
    const columnHeaderStyle = {
      alignment: { horizontal: 'center', vertical: 'center' },
      font: { bold: true },
      fill: { fgColor: { rgb: "F1F5F9" } },
      border: {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      }
    };
    for (let c = 0; c < 7; c++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 5, c });
      if (!worksheet[cellAddress]) worksheet[cellAddress] = { v: allRows[5][c] };
      worksheet[cellAddress].s = columnHeaderStyle;
    }

    // Apply styles to table data and total row
    const dataStyle = {
      alignment: { vertical: 'center' },
      border: {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      }
    };

    const centerDataStyle = {
      ...dataStyle,
      alignment: { horizontal: 'center', vertical: 'center' }
    };

    const totalStyle = {
      ...dataStyle,
      font: { bold: true },
      fill: { fgColor: { rgb: "F8FAFC" } }
    };

    const totalCenterStyle = {
      ...totalStyle,
      alignment: { horizontal: 'center', vertical: 'center' }
    };

    // Table data rows start at index 6
    for (let i = 0; i < items.length; i++) {
      const r = 6 + i;
      for (let c = 0; c < 7; c++) {
        const cellAddress = XLSX.utils.encode_cell({ r, c });
        if (!worksheet[cellAddress]) worksheet[cellAddress] = { v: allRows[r][c] };
        
        // Center STT (0), Unit (3), Quantity (4)
        if (c === 0 || c === 3 || c === 4) {
          worksheet[cellAddress].s = centerDataStyle;
        } else {
          worksheet[cellAddress].s = dataStyle;
        }

        // Add number format for Quantity (4), Unit Price (5), Subtotal (6)
        if (c >= 4 && c <= 6) {
          worksheet[cellAddress].z = "#,##0";
        }
      }
    }

    // Total row is at index 6 + items.length
    const totalRowIdx = 6 + items.length;
    for (let c = 0; c < 7; c++) {
      const cellAddress = XLSX.utils.encode_cell({ r: totalRowIdx, c });
      if (!worksheet[cellAddress]) worksheet[cellAddress] = { v: allRows[totalRowIdx][c] };
      worksheet[cellAddress].s = totalCenterStyle;

      // Add number format for Total (6)
      if (c === 6) {
        worksheet[cellAddress].z = "#,##0";
      }
    }

    // Merging header rows (across 7 columns: A to G)
    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }, // Table Name
      { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } }, // Project
      { s: { r: 2, c: 0 }, e: { r: 2, c: 6 } }, // Construction
      { s: { r: 3, c: 0 }, e: { r: 3, c: 6 } }  // Category
    ];
    worksheet['!merges'] = merges;

    // Set column widths
    worksheet['!cols'] = [
      { wch: 5 },  // STT
      { wch: 15 }, // Mã hiệu
      { wch: 40 }, // Nội dung công việc
      { wch: 10 }, // Đơn vị
      { wch: 12 }, // Khối lượng
      { wch: 15 }, // Đơn giá
      { wch: 18 }  // Thành tiền
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Dự Toán");
    
    XLSX.writeFile(workbook, `${exportFileName || 'Du_Toan'}.xlsx`);
    setIsExportModalOpen(false);
    setExportStep(1);
  };

  const handleExportPDF = async () => {
    if (!pdfTemplateRef.current) return;
    
    // Show loading state if needed
    const element = pdfTemplateRef.current;
    const parent = element.parentElement;
    if (parent) parent.style.display = 'block';
    element.style.display = 'block'; // Temporarily show to capture
    
    // Wait for DOM to update
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Find the template in the cloned document and make it visible
          const clonedElement = clonedDoc.querySelector('[data-pdf-template="true"]') as HTMLElement;
          if (clonedElement) {
            clonedElement.style.display = 'block';
            if (clonedElement.parentElement) {
              clonedElement.parentElement.style.display = 'block';
            }
          }
          
          // Find all elements with oklch colors in the cloned document and replace them
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            const style = window.getComputedStyle(el);
            
            ['color', 'backgroundColor', 'borderColor', 'outlineColor'].forEach(prop => {
              const val = (el.style as any)[prop] || style.getPropertyValue(prop);
              if (val && val.includes('oklch')) {
                (el.style as any)[prop] = 'transparent';
              }
            });
          }

          // Strip oklch from any style tags to prevent html2canvas parser from crashing
          const styleTags = Array.from(clonedDoc.getElementsByTagName('style'));
          styleTags.forEach(tag => {
            if (tag.innerHTML.includes('oklch')) {
              tag.innerHTML = tag.innerHTML.replace(/oklch\([^)]+\)/g, '#000');
            }
          });

          // Remove link tags that might contain oklch (like tailwind)
          const linkTags = Array.from(clonedDoc.getElementsByTagName('link'));
          linkTags.forEach(tag => {
            if (tag.rel === 'stylesheet') {
              tag.remove();
            }
          });
        }
      });

      if (canvas.width === 0 || canvas.height === 0) {
        throw new Error('Canvas generation failed: zero dimensions');
      }
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${exportFileName || 'Du_Toan'}.pdf`);
    } catch (error) {
      console.error('PDF Export Error:', error);
    } finally {
      if (parent) parent.style.display = 'none';
      element.style.display = 'none'; // Hide again
      setIsExportModalOpen(false);
      setExportStep(1);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-3 sm:space-y-4 px-2 sm:px-4 hide-scrollbar">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <button 
            onClick={onBack}
            className="p-2 sm:p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-blue-600 hover:border-blue-100 hover:bg-blue-50 transition-all shadow-sm group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div className="space-y-0.5">
            <h2 className="text-xl sm:text-2xl font-bold text-blue-700 tracking-tight leading-tight">Chi tiết Dự toán</h2>
            <p className="text-slate-500 text-xs sm:text-sm max-w-lg">
              Nhập các hạng mục thi công để tính toán tổng chi phí dự kiến.
            </p>
          </div>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button 
            onClick={() => {
              setItems([{ id: '1', code: '', name: '', unit: '', quantity: 0, unitPrice: 0 }]);
              setProjectName('');
              setConstructionName('');
              setCategoryName('');
              setTableName('BẢNG DỰ TOÁN CHI PHÍ');
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl text-sm font-bold transition-all shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Làm mới</span>
          </button>
          <button 
            onClick={() => {
              setIsExportModalOpen(true);
              setExportStep(1);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl font-bold transition-all shadow-sm border border-emerald-100"
          >
            <Download className="w-5 h-5" />
            <span>Xuất file</span>
          </button>
        </div>
      </div>

      {/* Summary Header (Horizontal) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative group"
      >
        {/* Animated Glow Border */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-emerald-500 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
        
        <div className="relative bg-white text-slate-900 py-4 sm:py-6 px-5 sm:px-8 rounded-[2rem] border border-slate-100 shadow-2xl overflow-hidden group-hover:shadow-blue-500/10 transition-all duration-500">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-500/10 to-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                  Tổng Dự Toán {isTaxEnabled ? '(Sau thuế)' : '(Tạm tính)'}
                </p>
              </div>
              <motion.h3 
                key={grandTotal}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-blue-700 flex items-baseline gap-2"
              >
                {formatDisplayNumber(grandTotal)}
                <span className="text-sm sm:text-base font-bold text-slate-400">VNĐ</span>
              </motion.h3>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 lg:border-l lg:border-slate-100 lg:pl-8">
              <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 min-w-[140px]">
                <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest mb-1">Tạm tính</p>
                <p className="text-lg font-bold text-slate-700">{formatDisplayNumber(total)} <span className="text-[10px] text-slate-400 ml-0.5">đ</span></p>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest">Thuế VAT</p>
                    <button 
                      onClick={() => setIsTaxEnabled(!isTaxEnabled)}
                      className={cn(
                        "w-10 h-5 rounded-full transition-colors relative",
                        isTaxEnabled ? "bg-blue-600" : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all",
                        isTaxEnabled ? "left-5.5" : "left-0.5"
                      )} />
                    </button>
                  </div>
                  {isTaxEnabled ? (
                    <div className="flex items-center gap-1.5">
                      <input 
                        type="text" 
                        value={taxRate}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setTaxRate(Number(val) || 0);
                        }}
                        className="w-10 h-6 text-xs font-bold text-slate-700 bg-slate-100 border-none rounded-md text-center focus:ring-2 focus:ring-blue-500/20 outline-none"
                      />
                      <span className="text-xs font-bold text-slate-700">%</span>
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-slate-400 italic">Tắt</p>
                  )}
                </div>
                {isTaxEnabled && (
                  <div className="flex flex-col border-l border-slate-100 pl-6">
                    <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest mb-1">Tiền thuế</p>
                    <p className="text-lg font-bold text-slate-700">{formatDisplayNumber(taxAmount)} <span className="text-[10px] text-slate-400 ml-0.5">đ</span></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="space-y-4">
        {/* Mobile View: Card-based layout */}
        <div className="md:hidden space-y-3">
          {items.map((item, index) => (
            <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 flex items-center justify-center bg-slate-100 text-slate-500 text-[10px] font-bold rounded-full">
                    {index + 1}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hạng mục chi tiết</span>
                </div>
                <button 
                  onClick={() => removeItem(item.id)}
                  className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Nội dung công việc</label>
                  <input 
                    type="text" 
                    placeholder="Nhập nội dung..."
                    value={item.name}
                    onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Mã hiệu</label>
                    <input 
                      type="text" 
                      placeholder="..."
                      value={item.code}
                      onChange={(e) => updateItem(item.id, 'code', e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Đơn vị</label>
                    <input 
                      type="text" 
                      placeholder="..."
                      list="unit-suggestions"
                      value={item.unit}
                      onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Khối lượng</label>
                    <input 
                      type="text" 
                      placeholder="0"
                      value={formatDisplayNumber(item.quantity)}
                      onChange={(e) => handleNumberChange(e, item.id, 'quantity')}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Đơn giá</label>
                    <input 
                      type="text" 
                      placeholder="0"
                      value={formatDisplayNumber(item.unitPrice)}
                      onChange={(e) => handleNumberChange(e, item.id, 'unitPrice')}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
              
              <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Thành tiền</span>
                <span className="text-base font-black text-blue-700">
                  {formatDisplayNumber(item.unitPrice * item.quantity)} <span className="text-[10px] text-slate-400 ml-0.5">đ</span>
                </span>
              </div>
            </div>
          ))}
          
          <button 
            onClick={addRow}
            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-50 text-blue-600 border border-dashed border-blue-200 rounded-2xl text-sm font-bold active:scale-[0.98] transition-all"
          >
            <Plus className="w-5 h-5" />
            Thêm dòng mới
          </button>
        </div>

        {/* Desktop View: Table layout */}
        <div className="hidden md:block bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[50px] text-center">STT</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[100px]">Mã hiệu</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nội dung công việc</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[80px] text-center">Đơn vị</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[100px] text-center">Khối lượng</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[130px] text-center">Đơn giá</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[150px] text-right">Thành tiền</th>
                  <th className="px-3 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-3 py-4 text-xs font-medium text-slate-400 text-center">
                      {index + 1}
                    </td>
                    <td className="px-3 py-4">
                      <input 
                        type="text" 
                        placeholder="..."
                        value={item.code}
                        onChange={(e) => updateItem(item.id, 'code', e.target.value)}
                        className="w-full px-3 py-2.5 bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                      />
                    </td>
                    <td className="px-3 py-4">
                      <input 
                        type="text" 
                        placeholder="Nhập nội dung..."
                        value={item.name}
                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                        className="w-full px-3 py-2.5 bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all"
                      />
                    </td>
                    <td className="px-3 py-4">
                      <input 
                        type="text" 
                        placeholder="..."
                        list="unit-suggestions"
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                        className="w-full px-3 py-2.5 bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all text-center"
                      />
                    </td>
                    <td className="px-3 py-4">
                      <input 
                        type="text" 
                        placeholder="0"
                        value={formatDisplayNumber(item.quantity)}
                        onChange={(e) => handleNumberChange(e, item.id, 'quantity')}
                        className="w-full px-3 py-2.5 bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all text-center"
                      />
                    </td>
                    <td className="px-3 py-4">
                      <input 
                        type="text" 
                        placeholder="0"
                        value={formatDisplayNumber(item.unitPrice)}
                        onChange={(e) => handleNumberChange(e, item.id, 'unitPrice')}
                        className="w-full px-3 py-2.5 bg-transparent border border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-sm font-medium outline-none transition-all text-center"
                      />
                    </td>
                    <td className="px-3 py-4 text-sm font-bold text-blue-700 text-right">
                      {formatDisplayNumber(item.unitPrice * item.quantity)}
                    </td>
                    <td className="px-3 py-4 text-right">
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all md:opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-slate-50/50 border-t border-slate-100">
            <button 
              onClick={addRow}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-sm font-bold transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Thêm dòng mới
            </button>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-blue-700">
                {exportStep === 1 ? 'Thông tin dự toán' : 'Xuất file dữ liệu'}
              </h3>
              <button 
                onClick={() => setIsExportModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {exportStep === 1 ? (
              <>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tên bảng</label>
                      <input 
                        type="text" 
                        value={tableName}
                        onChange={(e) => setTableName(e.target.value)}
                        placeholder="Ví dụ: BẢNG DỰ TOÁN CHI PHÍ"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-2xl text-sm font-medium outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dự án</label>
                      <input 
                        type="text" 
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        placeholder="Nhập tên dự án..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-2xl text-sm font-medium outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Công trình</label>
                      <input 
                        type="text" 
                        value={constructionName}
                        onChange={(e) => setConstructionName(e.target.value)}
                        placeholder="Nhập tên công trình..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-2xl text-sm font-medium outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hạng mục</label>
                      <input 
                        type="text" 
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        placeholder="Nhập tên hạng mục..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-blue-500 focus:bg-white rounded-2xl text-sm font-medium outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
                <div className="p-6 bg-slate-50 flex gap-3">
                  <button 
                    onClick={() => setIsExportModalOpen(false)}
                    className="flex-1 py-3 px-4 bg-white border border-slate-300 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    onClick={() => setExportStep(2)}
                    className="flex-1 py-3 px-4 bg-emerald-100 text-emerald-700 font-bold rounded-2xl hover:bg-emerald-200 transition-all shadow-sm"
                  >
                    Tiếp tục
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Tên tệp tin</label>
                    <input 
                      type="text"
                      value={exportFileName}
                      onChange={(e) => setExportFileName(e.target.value)}
                      placeholder="Nhập tên file..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
                      autoFocus
                    />
                  </div>
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <p className="text-xs text-blue-600 leading-relaxed">
                      <strong>Lưu ý:</strong> Dữ liệu sẽ được định dạng theo tiêu chuẩn báo cáo với đầy đủ thông tin dự án và công trình đã nhập ở bước trước.
                    </p>
                  </div>
                </div>
                <div className="p-6 bg-slate-50 flex flex-col gap-3">
                  <button 
                    onClick={() => handleExportExcel()}
                    className="w-full py-3 px-4 bg-emerald-100 text-emerald-700 font-bold rounded-2xl hover:bg-emerald-200 transition-all flex items-center justify-center gap-2"
                  >
                    <FileSpreadsheet className="w-5 h-5" />
                    Lưu Excel
                  </button>
                  <button 
                    onClick={() => handleExportPDF()}
                    className="w-full py-3 px-4 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-200"
                  >
                    <FilePdf className="w-5 h-5" />
                    Lưu PDF
                  </button>
                  <button 
                    onClick={() => setExportStep(1)}
                    className="w-full py-2 text-slate-500 text-sm font-medium hover:text-slate-700 transition-colors"
                  >
                    Quay lại bước trước
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {/* PDF Template (Hidden) */}
      <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
        <div ref={pdfTemplateRef} data-pdf-template="true" style={{ width: '210mm', padding: '20mm', backgroundColor: '#ffffff', color: '#000000', fontFamily: 'serif', display: 'none' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', textTransform: 'uppercase', margin: '0 0 8px 0' }}>{tableName}</h1>
            <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
              <p style={{ margin: '4px 0' }}>DỰ ÁN: {projectName.toUpperCase() || '...'}</p>
              <p style={{ margin: '4px 0' }}>CÔNG TRÌNH: {constructionName.toUpperCase() || '...'}</p>
              <p style={{ margin: '4px 0' }}>HẠNG MỤC: {categoryName.toUpperCase() || '...'}</p>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000000', fontSize: '10pt' }}>
            <thead>
              <tr style={{ backgroundColor: '#f3f4f6' }}>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center', width: '40px' }}>STT</th>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center', width: '100px' }}>Mã hiệu</th>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'left' }}>Nội dung công việc</th>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center', width: '60px' }}>Đơn vị</th>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center', width: '80px' }}>K.Lượng</th>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', width: '110px' }}>Đơn giá</th>
                <th style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', width: '130px' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center' }}>{index + 1}</td>
                  <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center' }}>{item.code}</td>
                  <td style={{ border: '1px solid #000000', padding: '8px' }}>{item.name}</td>
                  <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center' }}>{item.unit}</td>
                  <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'center' }}>{formatDisplayNumber(item.quantity)}</td>
                  <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right' }}>{formatDisplayNumber(item.unitPrice)}</td>
                  <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>{formatDisplayNumber(item.unitPrice * item.quantity)}</td>
                </tr>
              ))}
              <tr style={{ fontWeight: 'bold', backgroundColor: '#f9fafb' }}>
                <td colSpan={6} style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', textTransform: 'uppercase' }}>Tổng cộng (Tạm tính)</td>
                <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right' }}>{formatDisplayNumber(total)}</td>
              </tr>
              {isTaxEnabled && (
                <>
                  <tr style={{ fontWeight: 'bold' }}>
                    <td colSpan={6} style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', textTransform: 'uppercase' }}>Thuế VAT ({taxRate}%)</td>
                    <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right' }}>{formatDisplayNumber(taxAmount)}</td>
                  </tr>
                  <tr style={{ fontWeight: 'bold', backgroundColor: '#f3f4f6' }}>
                    <td colSpan={6} style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', textTransform: 'uppercase', fontSize: '12pt' }}>Tổng dự toán (Sau thuế)</td>
                    <td style={{ border: '1px solid #000000', padding: '8px', textAlign: 'right', fontSize: '12pt' }}>{formatDisplayNumber(grandTotal)}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>

          <div style={{ marginTop: '48px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', textAlign: 'center', fontWeight: 'bold', fontStyle: 'italic' }}>
            <div>
              <p>Người lập dự toán</p>
              <div style={{ height: '96px' }}></div>
              <p>(Ký và ghi rõ họ tên)</p>
            </div>
            <div>
              <p>Chủ đầu tư / Đại diện</p>
              <div style={{ height: '96px' }}></div>
              <p>(Ký và ghi rõ họ tên)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Unit Suggestions Datalist */}
      <datalist id="unit-suggestions">
        {Array.from(new Set(items.map(i => i.unit))).filter(Boolean).map(unit => (
          <option key={unit} value={unit} />
        ))}
        <option value="m" />
        <option value="m2" />
        <option value="m3" />
        <option value="kg" />
        <option value="tấn" />
        <option value="cái" />
        <option value="bộ" />
        <option value="ca" />
        <option value="ngày" />
      </datalist>
    </div>
  );
};
