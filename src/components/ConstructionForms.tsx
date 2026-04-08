import React, { useState, useRef } from 'react';
import { FileText, Search, ChevronRight, Info, Save, FileDown, HardHat, Clock, Pencil, ArrowLeft, Eye, X, FileType } from 'lucide-react';
import { cn } from '../lib/utils';
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface FormTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  lastUpdated: string;
  popularity: number;
}

const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: 'construction-permit-2026',
    title: 'Đơn xin cấp phép xây dựng 2026',
    category: 'Giấy phép xây dựng',
    description: 'Mẫu đơn chuẩn năm 2026 dùng cho hộ gia đình cá nhân tại Đà Nẵng.',
    lastUpdated: '29/03/2026',
    popularity: 100
  },
  {
    id: 'construction-commitment-2026',
    title: 'Đơn cam kết xây dựng 2026',
    category: 'Cam kết xây dựng',
    description: 'Mẫu đơn cam kết đảm bảo an toàn, vệ sinh môi trường và không tranh chấp khi xây dựng.',
    lastUpdated: '30/03/2026',
    popularity: 85
  }
];

interface FormData {
  kinhGui: string;
  tenChuDauTu: string;
  nguoiDaiDien: string;
  chucVu: string;
  diaChiLienHe: string;
  phuongXa: string;
  tinhThanhPho: string;
  soDienThoai: string;
  thuaDatSo: string;
  toBanDoSo: string;
  dienTich: string;
  tenToChucThietKe: string;
  maSoChungChiThietKe: string;
  capCongTrinh: string;
  dienTichXayDungTang1: string;
  tongDienTichSan: string;
  dienTichSan1: string;
  dienTichSan2: string;
  dienTichSan3: string;
  chieuCaoCongTrinh: string;
  soTang: string;
  soTangHam: string;
  soTangTrenMatDat: string;
  soTangKyThuat: string;
  soTangLung: string;
  soTum: string;
  thoiGianHoanThanh: string;
  mauSo: string;
  loaiCongTrinh: string;
  tenToChucCaNhanThietKe: string;
  maSoChungChiNangLuc: string;
  tenMaSoChuNhiemChuTri: string;
  taiLieuKemTheo: string;
  ngay: string;
  thang: string;
  nam: string;
  // New fields for commitment form
  ngaySinh: string;
  soCCCD: string;
  ngayCapCCCD: string;
  noiCapCCCD: string;
  noiDungCamKet: string;
  diaDiem: string;
}

const INITIAL_FORM_DATA: FormData = {
  kinhGui: 'Ủy ban nhân dân quận/huyện ....................',
  tenChuDauTu: '',
  nguoiDaiDien: '',
  chucVu: '',
  diaChiLienHe: '',
  phuongXa: '',
  tinhThanhPho: 'Đà Nẵng',
  soDienThoai: '',
  thuaDatSo: '',
  toBanDoSo: '',
  dienTich: '',
  tenToChucThietKe: '',
  maSoChungChiThietKe: '',
  capCongTrinh: '',
  dienTichXayDungTang1: '',
  tongDienTichSan: '',
  dienTichSan1: '',
  dienTichSan2: '',
  dienTichSan3: '',
  chieuCaoCongTrinh: '',
  soTang: '',
  soTangHam: '',
  soTangTrenMatDat: '',
  soTangKyThuat: '',
  soTangLung: '',
  soTum: '',
  thoiGianHoanThanh: '12 tháng',
  mauSo: 'Mẫu số 01',
  loaiCongTrinh: '(Sử dụng cho công trình: Không theo tuyến/Theo tuyến trong đô thị/Tín ngưỡng tôn giáo/Tượng đài, tranh hoành tráng /Nhà ở riêng lẻ/Sửa chữa, cải tạo/Theo giai đoạn cho công trình không theo tuyến/Theo giai đoạn cho công trình theo tuyến trong đô thị/Dự án/Di dời công trình)',
  tenToChucCaNhanThietKe: '',
  maSoChungChiNangLuc: '',
  tenMaSoChuNhiemChuTri: '',
  taiLieuKemTheo: '1. Bản sao một trong những giấy tờ chứng minh quyền sử dụng đất theo quy định của pháp luật về đất đai;\n2. Hai bộ bản vẽ thiết kế kỹ thuật hoặc thiết kế bản vẽ thi công được phê duyệt theo quy định của pháp luật về xây dựng.',
  ngay: new Date().getDate().toString(),
  thang: (new Date().getMonth() + 1).toString(),
  nam: new Date().getFullYear().toString(),
  ngaySinh: '',
  soCCCD: '',
  ngayCapCCCD: '',
  noiCapCCCD: '',
  noiDungCamKet: '1. Tôi xin cam kết chịu hoàn toàn trách nhiệm trước pháp luật về tính chính xác, trung thực của nội dung hồ sơ đề nghị cấp giấy phép xây dựng.\n2. Cam kết thực hiện xây dựng theo đúng nội dung giấy phép xây dựng được cấp.\n3. Đảm bảo an toàn cho công trình xây dựng và các công trình lân cận, giữ gìn vệ sinh môi trường, trật tự công cộng.\n4. Nếu vi phạm tôi xin hoàn toàn chịu trách nhiệm và bị xử lý theo quy định của pháp luật.',
  diaDiem: 'Đà Nẵng',
};

interface ConstructionFormsProps {
  onBack: () => void;
}

export const ConstructionForms = ({ onBack }: ConstructionFormsProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForm, setSelectedForm] = useState<FormTemplate | null>(null);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [isExporting, setIsExporting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const filteredForms = FORM_TEMPLATES.filter(form => {
    const matchesSearch = form.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         form.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleExportWord = async () => {
    if (!selectedForm) return;

    const isCommitment = selectedForm.id === 'construction-commitment-2026';
    
    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
              size: 28, // 14pt
            },
          },
        },
      },
      sections: [{
        properties: {},
        children: isCommitment ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", bold: true, size: 28 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Độc lập - Tự do - Hạnh phúc", bold: true, size: 30 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "-----------------------", size: 26 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: `${formData.diaDiem}, ngày ${formData.ngay} tháng ${formData.thang} năm ${formData.nam}`, italics: true, size: 28 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "ĐƠN CAM KẾT XÂY DỰNG", bold: true, size: 34 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "(Về việc bảo đảm an toàn cho công trình liền kề khi xây dựng)", bold: true, size: 24 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Kính gửi: ", bold: true, size: 28 }),
              new TextRun({ text: formData.kinhGui, size: 28 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: `Tôi tên là: ${formData.tenChuDauTu}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `Sinh năm: ${formData.ngaySinh}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `CCCD số: ${formData.soCCCD}, cấp ngày: ${formData.ngayCapCCCD}, tại: ${formData.noiCapCCCD}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `Địa chỉ thường trú: ${formData.diaChiLienHe}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `Số điện thoại: ${formData.soDienThoai}`, size: 28 })] }),
          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: `Tôi là chủ sở hữu quyền sử dụng đất tại thửa đất số: ${formData.thuaDatSo}, tờ bản đồ số: ${formData.toBanDoSo}, diện tích: ${formData.dienTich} m2.`, size: 28 })] }),
          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "NỘI DUNG CAM KẾT:", bold: true, size: 28 })] }),
          ...formData.noiDungCamKet.split('\n').map(line => new Paragraph({ children: [new TextRun({ text: line, size: 28 })] })),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            children: [
              new TextRun({ text: "Tôi xin cam đoan những nội dung trên là đúng sự thật, nếu có gì sai trái tôi xin hoàn toàn chịu trách nhiệm trước pháp luật.", size: 28 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: `${formData.diaDiem}, ngày ${formData.ngay} tháng ${formData.thang} năm ${formData.nam}`, italics: true, size: 28 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: "NGƯỜI CAM KẾT", bold: true, size: 28 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: "(Ký và ghi rõ họ tên)", italics: true, size: 24 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 1200 } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: formData.tenChuDauTu || "..........................................", bold: true, size: 28 }),
            ],
          }),
        ] : [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: formData.mauSo, bold: true, size: 26 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", bold: true, size: 28 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Độc lập - Tự do - Hạnh phúc", bold: true, size: 30 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "-----------------------", size: 26 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: `${formData.diaDiem}, ngày ${formData.ngay} tháng ${formData.thang} năm ${formData.nam}`, italics: true, size: 28 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "ĐƠN ĐỀ NGHỊ CẤP GIẤY PHÉP XÂY DỰNG", bold: true, size: 34 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: `${formData.loaiCongTrinh}`, bold: true, size: 24 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Kính gửi: ", bold: true, size: 28 }),
              new TextRun({ text: formData.kinhGui, size: 28 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "1. Thông tin về chủ đầu tư:", bold: true, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Tên chủ đầu tư (tên chủ hộ): ${formData.tenChuDauTu}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Người đại diện: ${formData.nguoiDaiDien}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Chức vụ (nếu có): ${formData.chucVu}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Địa chỉ liên hệ: ${formData.diaChiLienHe}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Phường/xã: ${formData.phuongXa}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Tỉnh/thành phố: ${formData.tinhThanhPho}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Số điện thoại: ${formData.soDienThoai}`, size: 28 })] }),
          
          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "2. Thông tin công trình:", bold: true, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Địa điểm xây dựng: ${formData.diaChiLienHe}, ${formData.phuongXa}, ${formData.tinhThanhPho}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Thửa đất số: ${formData.thuaDatSo}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Tờ bản đồ số: ${formData.toBanDoSo}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Diện tích: ${formData.dienTich} m2`, size: 28 })] }),

          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "3. Nội dung đề nghị cấp phép:", bold: true, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Cấp công trình: ${formData.capCongTrinh}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Diện tích xây dựng tầng 1 (tầng trệt): ${formData.dienTichXayDungTang1} m2`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Tổng diện tích sàn: ${formData.tongDienTichSan} m2`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Số tầng: ${formData.soTang} tầng (trong đó ghi rõ số tầng hầm: ${formData.soTangHam}, tầng trên mặt đất: ${formData.soTangTrenMatDat}, tầng kỹ thuật: ${formData.soTangKyThuat}, tầng lửng: ${formData.soTangLung}, tum: ${formData.soTum})`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Chiều cao công trình: ${formData.chieuCaoCongTrinh} m`, size: 28 })] }),

          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "4. Tổ chức/cá nhân lập thiết kế xây dựng:", bold: true, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Tên tổ chức/cá nhân: ${formData.tenToChucCaNhanThietKe}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Mã số chứng chỉ năng lực/hành nghề: ${formData.maSoChungChiNangLuc}`, size: 28 })] }),
          new Paragraph({ children: [new TextRun({ text: `- Tên và mã số chứng chỉ hành nghề của các chủ nhiệm, chủ trì thiết kế: ${formData.tenMaSoChuNhiemChuTri}`, size: 28 })] }),

          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: `5. Dự kiến thời gian hoàn thành công trình: ${formData.thoiGianHoanThanh}`, bold: true, size: 28 })] }),

          new Paragraph({ text: "", spacing: { after: 200 } }),
          new Paragraph({ children: [new TextRun({ text: "6. Gửi kèm theo Đơn này các tài liệu:", bold: true, size: 28 })] }),
          ...formData.taiLieuKemTheo.split('\n').map(line => new Paragraph({ children: [new TextRun({ text: line, size: 28 })] })),

          new Paragraph({ text: "", spacing: { after: 400 } }),
          new Paragraph({
            children: [
              new TextRun({ text: "7. Cam kết: ", bold: true, size: 28 }),
              new TextRun({ text: "Tôi xin cam đoan làm đúng giấy phép được cấp, nếu sai tôi xin hoàn toàn chịu trách nhiệm và bị xử lý theo quy định của pháp luật.", size: 28 }),
            ],
          }),

          new Paragraph({ text: "", spacing: { after: 800 } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: `${formData.diaDiem}, ngày ${formData.ngay} tháng ${formData.thang} năm ${formData.nam}`, italics: true, size: 28 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: "NGƯỜI LÀM ĐƠN", bold: true, size: 28 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: "(Ký và ghi rõ họ tên)", italics: true, size: 24 }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 1200 } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({ text: formData.tenChuDauTu || "..........................................", bold: true, size: 28 }),
            ],
          }),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    const fileName = isCommitment 
      ? `Don_Cam_Ket_Xay_Dung_2026_${formData.tenChuDauTu || 'Untitled'}.docx`
      : `Don_Xin_Cap_Phep_Xay_Dung_2026_${formData.tenChuDauTu || 'Untitled'}.docx`;
    saveAs(blob, fileName);
  };

  const handleExportPDF = async () => {
    console.log('Starting PDF Export...', { selectedFormId: selectedForm?.id });
    if (!selectedForm) return;
    
    if (!formRef.current) {
      console.warn('Form ref not found, attempting to wait...');
      await new Promise(resolve => setTimeout(resolve, 100));
      if (!formRef.current) {
        console.error('Form ref still not found after waiting.');
        return;
      }
    }

    setIsExporting(true);
    try {
      console.log('Capturing canvas with html2canvas...');
      const canvas = await html2canvas(formRef.current, {
        scale: 2,
        useCORS: true,
        logging: true, // Enable logging for debugging
        backgroundColor: '#ffffff',
        windowWidth: 800, // Fixed width for consistent rendering
        onclone: (clonedDoc) => {
          console.log('DOM cloned, preparing for PDF rendering...');
          // Find the container in the cloned document
          const container = clonedDoc.getElementById('form-preview-content') as HTMLElement;
          
          if (container) {
            console.log('Container found in clone, applying styles...');
            // Force styles for consistent measurement
            container.style.width = '800px';
            container.style.padding = '40px';
            container.style.boxSizing = 'border-box';
            container.style.position = 'relative'; // Ensure offsetTop is relative to container
            container.style.display = 'block'; // Ensure it's visible in the clone
            container.style.opacity = '1';
            container.style.visibility = 'visible';
            
            // Fix for text clipping at page breaks
            // One page height in pixels at 800px width for A4 with 15mm margins
            const pxPageHeight = 1186; 
            
            // Identify elements that should not be split across pages
            // We exclude generic 'div' to avoid double-shifting, but include specific blocks
            const elementsToCheck = Array.from(container.querySelectorAll('p, h1, h2, h3, li, tr, .pdf-no-split, .payment-term-item, .dien-tich-item'));
            
            // Sort elements by their top position to process them in order
            elementsToCheck.sort((a: any, b: any) => a.offsetTop - b.offsetTop);
            
            let cumulativeShift = 0;
            elementsToCheck.forEach((el: any) => {
              // Skip very small elements
              if (el.offsetHeight < 10) return;

              // If the element is inside a .pdf-no-split container (and isn't the container itself), skip it
              // to ensure the container is treated as an atomic unit
              const noSplitParent = el.parentElement?.closest('.pdf-no-split');
              if (noSplitParent) return;

              // Calculate current position including shifts from previous elements
              const currentTop = el.offsetTop + cumulativeShift;
              const height = el.offsetHeight;
              const currentBottom = currentTop + height;
              
              const pageOfTop = Math.floor(currentTop / pxPageHeight);
              const pageOfBottom = Math.floor(currentBottom / pxPageHeight);
              
              // If element crosses page boundary and isn't too tall to fit on one page
              if (pageOfTop !== pageOfBottom && height < pxPageHeight * 0.9) {
                // Push it to the next page by adding margin-top
                const shift = (pageOfBottom * pxPageHeight) - currentTop;
                el.style.marginTop = `${shift}px`;
                cumulativeShift += shift;
              }
            });

            // Set a standard line height for the whole document to improve predictability
            container.style.lineHeight = '1.6';
            container.style.boxShadow = 'none';
            container.style.border = 'none';
          } else {
            console.error('Container NOT found in cloned document!');
          }

          // Find all elements with oklch colors in the cloned document and replace them
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            
            // Check inline styles
            ['color', 'backgroundColor', 'borderColor', 'outlineColor', 'fill', 'stroke'].forEach(prop => {
              const val = (el.style as any)[prop];
              if (val && val.includes('oklch')) {
                (el.style as any)[prop] = '#000000';
              }
            });

            // Also check computed styles if possible, but html2canvas uses the cloned DOM
            if (el.className && typeof el.className === 'string') {
              if (el.className.includes('text-') || el.className.includes('bg-') || el.className.includes('border-')) {
                if (el.className.includes('text-slate') || el.className.includes('text-gray') || el.className.includes('text-blue')) {
                  el.style.color = el.className.includes('text-blue') ? '#2563eb' : '#334155';
                }
                if (el.className.includes('bg-slate') || el.className.includes('bg-gray') || el.className.includes('bg-blue')) {
                  el.style.backgroundColor = el.className.includes('bg-blue') ? '#eff6ff' : '#f8fafc';
                }
              }
            }
          }

          // Also strip oklch from any style tags
          const styleTags = Array.from(clonedDoc.getElementsByTagName('style'));
          styleTags.forEach(tag => {
            if (tag.innerHTML.includes('oklch')) {
              tag.innerHTML = tag.innerHTML.replace(/oklch\([^)]+\)/g, '#334155');
            }
          });

          // Remove link tags that might contain oklch
          const linkTags = Array.from(clonedDoc.getElementsByTagName('link'));
          linkTags.forEach(tag => {
            if (tag.rel === 'stylesheet') {
              tag.remove();
            }
          });
        }
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // A4 Margins (mm)
      const margin = 15;
      const contentWidth = pdfWidth - (2 * margin);
      const contentHeight = pdfHeight - (2 * margin);
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = contentWidth / imgWidth;
      const finalImgHeight = imgHeight * ratio;
      
      let heightLeft = finalImgHeight;
      let position = margin;
      
      // Page 1
      pdf.addImage(imgData, 'PNG', margin, position, contentWidth, finalImgHeight);
      
      // Mask margins on page 1
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pdfWidth, margin, 'F'); // Top
      pdf.rect(0, pdfHeight - margin, pdfWidth, margin, 'F'); // Bottom
      pdf.rect(0, 0, margin, pdfHeight, 'F'); // Left
      pdf.rect(pdfWidth - margin, 0, margin, pdfHeight, 'F'); // Right
      
      heightLeft -= contentHeight;
      
      // Additional pages
      while (heightLeft > 0) {
        pdf.addPage();
        position = margin - (finalImgHeight - heightLeft);
        pdf.addImage(imgData, 'PNG', margin, position, contentWidth, finalImgHeight);
        
        // Mask margins on new page
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, pdfWidth, margin, 'F'); // Top
        pdf.rect(0, pdfHeight - margin, pdfWidth, margin, 'F'); // Bottom
        pdf.rect(0, 0, margin, pdfHeight, 'F'); // Left
        pdf.rect(pdfWidth - margin, 0, margin, pdfHeight, 'F'); // Right
        
        heightLeft -= contentHeight;
      }

      const fileName = selectedForm.id === 'construction-commitment-2026' 
        ? `Don_Cam_Ket_Xay_Dung_2026_${formData.tenChuDauTu || 'Untitled'}.pdf`
        : `Don_Xin_Cap_Phep_Xay_Dung_2026_${formData.tenChuDauTu || 'Untitled'}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('PDF Export Error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 px-4 hide-scrollbar">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2.5 bg-white border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div className="space-y-0.5">
            <h2 className="text-2xl font-bold text-blue-700 tracking-tight leading-tight">Mẫu Đơn Xây Dựng</h2>
            <p className="text-slate-500 text-sm max-w-lg">
              Thư viện các mẫu đơn, hợp đồng và biên bản chuẩn pháp lý trong lĩnh vực xây dựng dân dụng và công nghiệp.
            </p>
          </div>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Tìm kiếm mẫu đơn..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-300 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
          />
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        {filteredForms.map(form => (
          <div 
            key={form.id}
            onClick={() => setSelectedForm(form)}
            className="group bg-white border border-slate-100 rounded-2xl sm:rounded-[1.5rem] p-4 sm:p-5 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 flex flex-col relative overflow-hidden cursor-pointer"
          >
            <div className="absolute -right-10 -top-10 w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-blue-600 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-500" />
            
            <div className="flex items-start justify-between mb-2 sm:mb-4 relative z-10">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:bg-blue-50 transition-colors group-hover:scale-110 group-hover:-rotate-3 duration-500">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </div>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest rounded-full">
                {form.category}
              </span>
            </div>
            
            <h3 className="text-sm sm:text-lg font-bold text-blue-700 mb-1 sm:mb-2 line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem] group-hover:text-blue-600 transition-colors relative z-10">
              {form.title}
            </h3>
            
            <p className="text-[10px] sm:text-sm text-slate-500 mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3 flex-grow font-medium relative z-10">
              {form.description}
            </p>
            
            <div className="flex items-center justify-between pt-2 sm:pt-4 border-t border-slate-100 relative z-10">
              <div className="flex flex-col">
                {/* Removed Cập nhật date */}
              </div>
              <div className="flex gap-2">
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-blue-600 bg-blue-50 group-hover:bg-blue-600 group-hover:text-white rounded-full transition-all duration-300 transform group-hover:translate-x-1 opacity-0 group-hover:opacity-100"
                >
                  <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredForms.length === 0 && (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Không tìm thấy mẫu đơn</h3>
          <p className="text-slate-500">Thử tìm kiếm với từ khóa khác hoặc chọn hạng mục khác.</p>
        </div>
      )}

      {/* Preview Modal */}
      {selectedForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm sm:p-4">
          <div className="bg-white sm:rounded-[2.5rem] shadow-2xl w-full max-w-[1000px] h-full sm:h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-blue-600 rounded-xl sm:rounded-2xl">
                  <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-blue-700 line-clamp-1">{selectedForm.title}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{selectedForm.category}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedForm(null)}
                className="p-2 sm:p-3 hover:bg-slate-50 rounded-xl sm:rounded-2xl transition-all shadow-sm"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row relative">
              <div className={cn(
                "w-full h-full overflow-y-auto p-4 sm:p-8 bg-white shrink-0 hide-scrollbar",
                showPreview && "hidden md:hidden"
              )}>
                <div className="max-w-4xl mx-auto space-y-6">
                {/* Common Info */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                    <h4 className="font-bold text-blue-600 flex items-center gap-2">
                      <Info className="w-4 h-4 text-blue-600" />
                      Thông tin chung
                    </h4>
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Kính gửi</label>
                          <input 
                            name="kinhGui"
                            value={formData.kinhGui}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand/20 outline-none"
                          />
                        </div>
                        {selectedForm.id === 'construction-permit-2026' && (
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Mẫu số</label>
                            <input 
                              name="mauSo"
                              value={formData.mauSo}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand/20 outline-none"
                            />
                          </div>
                        )}
                      </div>
                      
                      {selectedForm.id === 'construction-permit-2026' && (
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Loại công trình (Sử dụng cho...)</label>
                          <textarea 
                            name="loaiCongTrinh"
                            value={formData.loaiCongTrinh}
                            onChange={handleInputChange}
                            rows={3}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand/20 outline-none text-sm"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-4 gap-2">
                        <div className="col-span-1">
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Địa điểm</label>
                          <input name="diaDiem" value={formData.diaDiem} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ngày</label>
                          <input name="ngay" value={formData.ngay} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tháng</label>
                          <input name="thang" value={formData.thang} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Năm</label>
                          <input name="nam" value={formData.nam} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Specific Sections */}
                  {selectedForm.id === 'construction-commitment-2026' ? (
                    <>
                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          Thông tin người cam kết
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Họ và tên</label>
                            <input name="tenChuDauTu" value={formData.tenChuDauTu} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Sinh năm</label>
                              <input name="ngaySinh" value={formData.ngaySinh} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Số điện thoại</label>
                              <input name="soDienThoai" value={formData.soDienThoai} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div className="col-span-1">
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Số CCCD</label>
                              <input name="soCCCD" value={formData.soCCCD} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Ngày cấp</label>
                              <input name="ngayCapCCCD" value={formData.ngayCapCCCD} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Nơi cấp</label>
                              <input name="noiCapCCCD" value={formData.noiCapCCCD} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Địa chỉ thường trú</label>
                            <input name="diaChiLienHe" value={formData.diaChiLienHe} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <Search className="w-4 h-4 text-blue-600" />
                          Thông tin thửa đất
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Thửa đất số</label>
                            <input name="thuaDatSo" value={formData.thuaDatSo} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tờ bản đồ số</label>
                            <input name="toBanDoSo" value={formData.toBanDoSo} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Diện tích (m2)</label>
                            <input name="dienTich" value={formData.dienTich} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <Save className="w-4 h-4 text-blue-600" />
                          Nội dung cam kết
                        </h4>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Các điều khoản cam kết</label>
                          <textarea 
                            name="noiDungCamKet" 
                            value={formData.noiDungCamKet} 
                            onChange={handleInputChange} 
                            rows={8} 
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" 
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          1. Thông tin chủ đầu tư
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tên chủ đầu tư</label>
                            <input name="tenChuDauTu" value={formData.tenChuDauTu} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Người đại diện</label>
                              <input name="nguoiDaiDien" value={formData.nguoiDaiDien} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Chức vụ</label>
                              <input name="chucVu" value={formData.chucVu} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Địa chỉ liên hệ</label>
                            <input name="diaChiLienHe" value={formData.diaChiLienHe} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Phường/Xã</label>
                              <input name="phuongXa" value={formData.phuongXa} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tỉnh/Thành</label>
                              <input name="tinhThanhPho" value={formData.tinhThanhPho} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                            <div>
                              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Số điện thoại</label>
                              <input name="soDienThoai" value={formData.soDienThoai} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <Search className="w-4 h-4 text-blue-600" />
                          2. Thông tin công trình
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Thửa đất số</label>
                            <input name="thuaDatSo" value={formData.thuaDatSo} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tờ bản đồ số</label>
                            <input name="toBanDoSo" value={formData.toBanDoSo} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Diện tích (m2)</label>
                            <input name="dienTich" value={formData.dienTich} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Cấp công trình</label>
                            <input name="capCongTrinh" value={formData.capCongTrinh} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">DTXD Tầng 1 (m2)</label>
                            <input name="dienTichXayDungTang1" value={formData.dienTichXayDungTang1} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tổng DT Sàn (m2)</label>
                            <input name="tongDienTichSan" value={formData.tongDienTichSan} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Số tầng (Tổng)</label>
                            <input name="soTang" value={formData.soTang} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div className="col-span-2 grid grid-cols-5 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block leading-tight">Tầng hầm</label>
                              <input name="soTangHam" value={formData.soTangHam} onChange={handleInputChange} placeholder="Hầm" className="w-full px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs" />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block leading-tight">Tầng trên đất</label>
                              <input name="soTangTrenMatDat" value={formData.soTangTrenMatDat} onChange={handleInputChange} placeholder="Trên đất" className="w-full px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs" />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block leading-tight">Tầng kỹ thuật</label>
                              <input name="soTangKyThuat" value={formData.soTangKyThuat} onChange={handleInputChange} placeholder="Kỹ thuật" className="w-full px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs" />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block leading-tight">Tầng lửng</label>
                              <input name="soTangLung" value={formData.soTangLung} onChange={handleInputChange} placeholder="Lửng" className="w-full px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs" />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block leading-tight">Tum</label>
                              <input name="soTum" value={formData.soTum} onChange={handleInputChange} placeholder="Tum" className="w-full px-2 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs" />
                            </div>
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Chiều cao (m)</label>
                            <input name="chieuCaoCongTrinh" value={formData.chieuCaoCongTrinh} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <HardHat className="w-4 h-4 text-blue-600" />
                          4. Tổ chức/cá nhân lập thiết kế
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tên tổ chức/cá nhân</label>
                            <input name="tenToChucCaNhanThietKe" value={formData.tenToChucCaNhanThietKe} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Mã số chứng chỉ năng lực/hành nghề</label>
                            <input name="maSoChungChiNangLuc" value={formData.maSoChungChiNangLuc} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Tên và mã số CCHN chủ nhiệm, chủ trì</label>
                            <textarea name="tenMaSoChuNhiemChuTri" value={formData.tenMaSoChuNhiemChuTri} onChange={handleInputChange} rows={2} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-600" />
                          5. Dự kiến thời gian hoàn thành
                        </h4>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Thời gian hoàn thành</label>
                          <input name="thoiGianHoanThanh" value={formData.thoiGianHoanThanh} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-300 shadow-sm space-y-4">
                        <h4 className="font-bold text-blue-600 flex items-center gap-2">
                          <Save className="w-4 h-4 text-blue-600" />
                          6. Tài liệu kèm theo
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Danh mục tài liệu (mỗi dòng 1 tài liệu)</label>
                            <textarea 
                              name="taiLieuKemTheo" 
                              value={formData.taiLieuKemTheo} 
                              onChange={handleInputChange} 
                              rows={4} 
                              className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" 
                              placeholder="1. Bản sao giấy tờ đất...&#10;2. Hai bộ bản vẽ..."
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                  </div>
                </div>

                <div className={cn(
                  "w-full h-full overflow-auto p-8 bg-slate-50",
                  !showPreview && "absolute left-[-9999px] top-0 w-full h-full opacity-0 pointer-events-none z-[-1]"
                )}>
                  <div 
                    id="form-preview-content"
                    ref={formRef}
                    className="max-w-[800px] min-h-full mx-auto bg-white p-10 shadow-lg border border-slate-300"
                    style={{ 
                      fontFamily: 'Times New Roman, serif',
                      color: '#000000',
                      lineHeight: '1.5'
                    }}
                  >
                  {selectedForm.id === 'construction-commitment-2026' ? (
                    <div className="space-y-6 text-[18.6px] leading-relaxed text-justify">
                      <div className="text-center mb-6 pdf-no-split">
                        <p className="font-bold uppercase text-[18.6px] mb-1">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                        <p className="font-bold text-[20px] border-b-2 inline-block pb-1 px-4" style={{ borderColor: '#000000' }}>Độc lập - Tự do - Hạnh phúc</p>
                      </div>

                      <div className="text-right mb-6 italic text-[18.6px]">
                        <p>{formData.diaDiem || '...'}, ngày {formData.ngay || '...'} tháng {formData.thang || '...'} năm {formData.nam || '202...'}</p>
                      </div>
                      
                      <div className="text-center mb-12 pdf-no-split">
                        <h2 className="text-[22.6px] font-bold uppercase">ĐƠN CAM KẾT XÂY DỰNG</h2>
                        <p className="font-bold text-[16px] mt-2">(Về việc bảo đảm an toàn cho công trình liền kề khi xây dựng)</p>
                      </div>

                      <div className="space-y-4">
                        <p className="text-center">
                          <span className="font-bold">Kính gửi:</span> {formData.kinhGui || '....................................................................................................'}
                        </p>
                        
                        <div className="space-y-2">
                          <p>Tôi tên là: <span className="font-bold uppercase">{formData.tenChuDauTu || '................................................................'}</span></p>
                          <p>Sinh năm: {formData.ngaySinh || '....................'}</p>
                          <p>CCCD số: {formData.soCCCD || '....................'} cấp ngày: {formData.ngayCapCCCD || '....................'} tại: {formData.noiCapCCCD || '....................'}</p>
                          <p>Địa chỉ thường trú: {formData.diaChiLienHe || '................................................................................'}</p>
                          <p>Số điện thoại: {formData.soDienThoai || '................................................'}</p>
                        </div>

                        <p>Tôi là chủ sở hữu quyền sử dụng đất tại thửa đất số: <span className="font-bold">{formData.thuaDatSo || '...................'}</span>, tờ bản đồ số: <span className="font-bold">{formData.toBanDoSo || '...................'}</span>, diện tích: <span className="font-bold">{formData.dienTich || '...................'}</span> m2.</p>

                        <div>
                          <p className="font-bold uppercase mb-2">NỘI DUNG CAM KẾT:</p>
                          <div className="pl-4 whitespace-pre-line">
                            {formData.noiDungCamKet}
                          </div>
                        </div>

                        <p className="mt-4">
                          Tôi xin cam đoan những nội dung trên là đúng sự thật, nếu có gì sai trái tôi xin hoàn toàn chịu trách nhiệm trước pháp luật.
                        </p>
                      </div>

                      <div className="mt-6 grid grid-cols-2 text-center pdf-no-split">
                        <div></div>
                        <div>
                          <p className="italic text-right">{formData.diaDiem || '...'}, ngày {formData.ngay || '...'} tháng {formData.thang || '...'} năm {formData.nam || '202...'}</p>
                          <p className="font-bold uppercase mt-2">NGƯỜI CAM KẾT</p>
                          <p className="italic text-[16px]">(Ký và ghi rõ họ tên)</p>
                          <div className="h-20"></div>
                          <p className="font-bold">{formData.tenChuDauTu || '..........................................'}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-right mb-4 font-bold text-[17.3px]">
                        {formData.mauSo}
                      </div>
                      <div className="text-center mb-6 pdf-no-split">
                        <p className="font-bold uppercase text-[18.6px] mb-1">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                        <p className="font-bold text-[20px] border-b-2 inline-block pb-1 px-4" style={{ borderColor: '#000000' }}>Độc lập - Tự do - Hạnh phúc</p>
                      </div>
                      
                      <div className="text-right mb-10 italic text-[18.6px]">
                        <p>{formData.diaDiem || '...'}, ngày {formData.ngay || '...'} tháng {formData.thang || '...'} năm {formData.nam || '202...'}</p>
                      </div>
                      
                      <div className="text-center mb-12 pdf-no-split">
                        <h2 className="text-[22.6px] font-bold uppercase">ĐƠN ĐỀ NGHỊ CẤP GIẤY PHÉP XÂY DỰNG</h2>
                        <p className="font-bold text-[16px] leading-tight max-w-[90%] mx-auto mt-2">{formData.loaiCongTrinh}</p>
                      </div>
                      
                      <div className="space-y-6 text-[18.6px] leading-relaxed text-justify">
                        <p className="text-center">
                          <span className="font-bold">Kính gửi:</span> {formData.kinhGui || '....................................................................................................'}
                        </p>
                        
                        <div className="pdf-no-split">
                          <p className="font-bold">1. Thông tin về chủ đầu tư:</p>
                          <div className="pl-6 space-y-1">
                            <p>- Tên chủ đầu tư (tên chủ hộ): {formData.tenChuDauTu || '................................................................'}</p>
                            <p>- Người đại diện: {formData.nguoiDaiDien || '................................................................................'}</p>
                            <p>- Chức vụ (nếu có): {formData.chucVu || '................................................................................'}</p>
                            <p>- Địa chỉ liên hệ: {formData.diaChiLienHe || '................................................................................'}</p>
                            <p>- Phường/xã: {formData.phuongXa || '................................................................................'}</p>
                            <p>- Tỉnh/thành phố: {formData.tinhThanhPho || '................................................................................'}</p>
                            <p>- Số điện thoại: {formData.soDienThoai || '................................................................................'}</p>
                          </div>
                        </div>

                        <div className="pdf-no-split">
                          <p className="font-bold">2. Thông tin công trình:</p>
                          <div className="pl-6 space-y-1">
                            <p>- Địa điểm xây dựng: {formData.diaChiLienHe ? `${formData.diaChiLienHe}, ${formData.phuongXa}, ${formData.tinhThanhPho}` : '................................................................'}</p>
                            <p>- Thửa đất số: {formData.thuaDatSo || '...................'} Tờ bản đồ số: {formData.toBanDoSo || '...................'}</p>
                            <p>- Diện tích: {formData.dienTich || '...................'} m2</p>
                          </div>
                        </div>

                        <div className="pdf-no-split">
                          <p className="font-bold">3. Nội dung đề nghị cấp phép:</p>
                          <div className="pl-6 space-y-1">
                            <p>- Cấp công trình: {formData.capCongTrinh || '................................................................................................'}</p>
                            <p>- Diện tích xây dựng tầng 1 (tầng trệt): {formData.dienTichXayDungTang1 || '................................................'} m2</p>
                            <p>- Tổng diện tích sàn: {formData.tongDienTichSan || '................................................................................'} m2</p>
                            <p>- Số tầng: {formData.soTang || '...................'} tầng (trong đó ghi rõ số tầng hầm: {formData.soTangHam || '....'}, tầng trên mặt đất: {formData.soTangTrenMatDat || '....'}, tầng kỹ thuật: {formData.soTangKyThuat || '....'}, tầng lửng: {formData.soTangLung || '....'}, tum: {formData.soTum || '....'})</p>
                            <p>- Chiều cao công trình: {formData.chieuCaoCongTrinh || '...................'} m</p>
                          </div>
                        </div>

                        <div className="pdf-no-split">
                          <p className="font-bold">4. Tổ chức/cá nhân lập thiết kế xây dựng:</p>
                          <div className="pl-6 space-y-1">
                            <p>- Tên tổ chức/cá nhân: {formData.tenToChucCaNhanThietKe || '................................................................................'}</p>
                            <p>- Mã số chứng chỉ năng lực/hành nghề: {formData.maSoChungChiNangLuc || '..................................................'}</p>
                            <p>- Tên và mã số chứng chỉ hành nghề của các chủ nhiệm, chủ trì thiết kế: {formData.tenMaSoChuNhiemChuTri || '................................................................................................................................................'}</p>
                          </div>
                        </div>

                        <p className="font-bold">5. Dự kiến thời gian hoàn thành công trình: <span className="font-normal">{formData.thoiGianHoanThanh || '....................'}</span></p>

                        <div className="pdf-no-split">
                          <p className="font-bold">6. Gửi kèm theo Đơn này các tài liệu:</p>
                          <div className="pl-6 whitespace-pre-line">
                            {formData.taiLieuKemTheo || '................................................................................................................................................'}
                          </div>
                        </div>
                        
                        <p className="mt-6">
                          <span className="font-bold">7. Cam kết:</span> Tôi xin cam đoan làm đúng giấy phép được cấp, nếu sai tôi xin hoàn toàn chịu trách nhiệm và bị xử lý theo quy định của pháp luật.
                        </p>
                      </div>
                      
                      <div className="mt-6 grid grid-cols-2 text-center text-[18.6px] pdf-no-split">
                        <div></div>
                        <div>
                          <p className="italic text-right">{formData.diaDiem || '...'}, ngày {formData.ngay || '...'} tháng {formData.thang || '...'} năm {formData.nam || '202...'}</p>
                          <p className="font-bold uppercase mt-2">NGƯỜI LÀM ĐƠN</p>
                          <p className="italic text-[16px]">(Ký và ghi rõ họ tên)</p>
                          <div className="h-20"></div>
                          <p className="font-bold">{formData.tenChuDauTu || '..........................................'}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-[10px] sm:text-xs text-slate-400 italic text-center sm:text-left">
                * Dữ liệu được tự động điền vào mẫu đơn chuẩn năm 2026.
              </p>
              <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3 w-full sm:w-auto">
                <button 
                  onClick={() => setSelectedForm(null)}
                  className="px-4 sm:px-6 py-2 sm:py-2.5 text-slate-500 font-bold hover:bg-white rounded-xl transition-all text-xs sm:text-sm border border-transparent hover:border-slate-200"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={() => setShowPreview(!showPreview)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 font-bold rounded-xl transition-all shadow-sm text-xs sm:text-sm",
                    showPreview ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                  )}
                >
                  {showPreview ? (
                    <>
                      <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
                      Chỉnh sửa
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                      Xem trước
                    </>
                  )}
                </button>
                <button 
                  onClick={handleExportWord}
                  className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-8 py-2 sm:py-2.5 bg-blue-100 text-blue-700 font-bold rounded-xl shadow-sm hover:bg-blue-200 transition-all text-xs sm:text-sm"
                >
                  <FileDown className="w-4 h-4 sm:w-5 sm:h-5" />
                  WORD
                </button>
                <button 
                  onClick={handleExportPDF}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-8 py-2 sm:py-2.5 bg-red-100 text-red-700 font-bold rounded-xl shadow-sm hover:bg-red-200 transition-all disabled:opacity-50 text-xs sm:text-sm"
                >
                  {isExporting ? (
                    <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-red-700 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FileType className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                  PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
