import React, { useState, useRef } from 'react';
import { FileText, Search, ChevronRight, Info, Save, FileDown, HardHat, Clock, Pencil, ArrowLeft, Eye, FileType } from 'lucide-react';
import { cn } from '../lib/utils';
import { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType } from 'docx';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface ContractTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  lastUpdated: string;
  popularity: number;
}

const CONTRACT_TEMPLATES: ContractTemplate[] = [
  {
    id: 'contract-guarantee',
    title: 'Hợp đồng Giao nhận thi công',
    category: 'Hợp đồng thi công',
    description: 'Mẫu hợp đồng cam kết bảo đảm thực hiện thi công đúng tiến độ và chất lượng.',
    lastUpdated: '30/03/2026',
    popularity: 95
  },
  {
    id: 'contract-design',
    title: 'Hợp đồng thiết kế',
    category: 'Hợp đồng thiết kế',
    description: 'Mẫu hợp đồng tư vấn thiết kế kiến trúc và kỹ thuật công trình.',
    lastUpdated: '30/03/2026',
    popularity: 90
  }
];

interface ContractData {
  soHopDong: string;
  benA: string;
  diaChiA: string;
  cccdA: string;
  ngayCapCCCDA: string;
  noiCapCCCDA: string;
  dienThoaiA: string;
  benB: string;
  donViTuVan: string;
  nguoiDaiDienB: string;
  chucVuB: string;
  maSoThueB: string;
  diaChiB: string;
  dienThoaiB: string;
  cccdB: string;
  ngayCapCCCDB: string;
  noiCapCCCDB: string;
  veViec: string;
  congTrinh: string;
  diaDiemXayDung: string;
  dienTichLoDat: string;
  soTang: string;
  tongGiaTri: string;
  tongGiaTriChu: string;
  ngayBatDau: string;
  thoiGianHoanThanh: string;
  paymentTerms: { id: number; detail: string; amount: string }[];
  hinhThucThanhToan: string;
  dienTich: { id: number; name: string; unit: string; value: string; pricePerUnit: string; price: string }[];
  tongGiaTriNhanCong: string;
  tongGiaTriNhanCongChu: string;
  congThucTinhTong: string;
  thoiGianBaoHanh: string;
  tienBaoHanh: string;
  tienBaoHanhChu: string;
  thoiGianThucHien: string;
  tamUngPhanTram: string;
  dieu6Content: string;
  dieu7Content: string;
  ngay: string;
  thang: string;
  nam: string;
  diaDiem: string;
}

const INITIAL_CONTRACT_DATA: ContractData = {
  soHopDong: '25/HĐTVTK',
  benA: '',
  diaChiA: '',
  cccdA: '',
  ngayCapCCCDA: '',
  noiCapCCCDA: '',
  dienThoaiA: '',
  benB: '',
  donViTuVan: '',
  nguoiDaiDienB: '',
  chucVuB: '',
  maSoThueB: '',
  diaChiB: '',
  dienThoaiB: '',
  cccdB: '',
  ngayCapCCCDB: '',
  noiCapCCCDB: '',
  veViec: 'Thi công Nhà Ở Gia Đình',
  congTrinh: 'Nhà Ở Gia Đình',
  diaDiemXayDung: '',
  dienTichLoDat: '',
  soTang: '',
  tongGiaTri: '',
  tongGiaTriChu: '',
  ngayBatDau: '',
  thoiGianHoanThanh: '',
  paymentTerms: [{ id: 1, detail: '', amount: '' }],
  hinhThucThanhToan: '- Thanh toán: bằng tiền mặt.\n- Loại tiền thanh toán là tiền Việt Nam đồng.',
  dienTich: [
    { id: 1, name: 'Diện tích móng', unit: 'm2', value: '', pricePerUnit: '', price: '' },
    { id: 2, name: 'Diện tích tầng 1', unit: 'm2', value: '', pricePerUnit: '', price: '' },
  ],
  tongGiaTriNhanCong: '',
  tongGiaTriNhanCongChu: '',
  congThucTinhTong: '(1)+(2)',
  thoiGianBaoHanh: '6 tháng',
  tienBaoHanh: '',
  tienBaoHanhChu: '',
  thoiGianThucHien: '',
  tamUngPhanTram: '',
  dieu6Content: '6.1. Trong trường hợp xảy ra tranh chấp hợp đồng trong hoạt động xây dựng, các bên phải có trách nhiệm thương lượng giải quyết.\n6.2. Trường hợp không đạt thoả thuận giữa các bên, việc giải quyết tranh chấp thông qua hoà giải. Trọng tài hoặc Toà án giải quyết theo quy định của pháp luật.',
  dieu7Content: '7.1. Sự kiện bất khả kháng là sự kiện xảy ra mang tính khách quan và nằm ngoài tầm kiểm soát của các bên như động đất, bão, lũ, lụt, lốc, sóng thần, lở đất; hoả hoạn; chiến tranh hoặc có nguy cơ xảy ra chiến tranh ... và các thảm hoạ khác chưa lường hết được, sự thay đổi chính sách hoặc ngăn cấm của cơ quan có thẩm quyền của Việt Nam....\n7.2. Việc một bên không hoàn thành nghĩa vụ của mình do sự kiện bất khả kháng sẽ không phải là cơ sở để bên kia chấm dứt hợp đồng. Tuy nhiên Bên B chịu ảnh hưởng bởi sự kiện bất khả kháng có nghĩa vụ phải:\n- Tiến hành các biện pháp ngăn ngừa hợp lý và các biện pháp thay thế cần thiết để hạn chế tối đa ảnh hưởng do sự kiện bất khả kháng gây ra.\n- Thông báo ngay cho Bên A về sự kiện bất khả kháng gây ra trong vòng 7 ngày sau khi xảy ra sự kiện bất khả kháng và có xác nhận của cơ quan có thẩm quyền.\n7.3. Trong trường hợp xảy ra sự kiện bất khả kháng, thời gian thực hiện hợp đồng sẽ được kéo dài bằng thời gian diễn ra sự kiện bất khả kháng mà Bên B chịu ảnh hưởng không thể thực hiện các nghĩa vụ theo hợp đồng của mình.',
  ngay: new Date().getDate().toString(),
  thang: (new Date().getMonth() + 1).toString(),
  nam: new Date().getFullYear().toString(),
  diaDiem: 'Đà Nẵng',
};

interface ConstructionContractsProps {
  onBack: () => void;
}

export const ConstructionContracts = ({ onBack }: ConstructionContractsProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContract, setSelectedContract] = useState<ContractTemplate | null>(null);
  const [contractData, setContractData] = useState<ContractData>(INITIAL_CONTRACT_DATA);
  const [showPreview, setShowPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const contractRef = useRef<HTMLDivElement>(null);

  const filteredContracts = CONTRACT_TEMPLATES.filter(contract => {
    return contract.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
           contract.description.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'tongGiaTri' || name === 'tongGiaTriNhanCong' || name === 'tienBaoHanh') {
      // Remove all non-digit characters to get the raw number
      const rawValue = value.replace(/\D/g, '');
      
      if (/^\d*$/.test(rawValue)) {
        // Format the raw number with dots as thousand separators
        const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        
        let words = "";
        if (rawValue) {
          const rawWords = convertNumberToWords(rawValue);
          words = rawWords.charAt(0).toUpperCase() + rawWords.slice(1) + " đồng chẵn";
        }
        
        setContractData(prev => {
          const newData = { 
            ...prev, 
            [name]: formattedValue,
            [`${name}Chu`]: words
          };

          // Auto-calculate payment terms for design contract if percentage is set
          if (selectedContract?.id === 'contract-design' && name === 'tongGiaTri' && prev.tamUngPhanTram) {
            const percent = parseInt(prev.tamUngPhanTram) || 0;
            const totalRaw = parseInt(rawValue) || 0;
            const tamUng = Math.round(totalRaw * percent / 100);
            const conLai = totalRaw - tamUng;

            const formattedTamUng = tamUng.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
            const formattedConLai = conLai.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

            const newTerms = [...prev.paymentTerms];
            if (newTerms.length >= 2) {
              newTerms[0].amount = formattedTamUng;
              newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
              newTerms[1].amount = formattedConLai;
              newTerms[1].detail = `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`;
            } else if (newTerms.length === 1) {
              newTerms[0].amount = formattedTamUng;
              newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
              newTerms.push({ id: Date.now(), detail: `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`, amount: formattedConLai });
            }
            newData.paymentTerms = newTerms;
          }
          return newData;
        });
      }
    } else if (name === 'tamUngPhanTram') {
      const rawValue = value.replace(/\D/g, '');
      if (/^\d*$/.test(rawValue)) {
        setContractData(prev => {
          const percent = parseInt(rawValue) || 0;
          const totalRaw = parseInt(prev.tongGiaTri.replace(/\./g, '')) || 0;
          const tamUng = Math.round(totalRaw * percent / 100);
          const conLai = totalRaw - tamUng;

          const formattedTamUng = tamUng.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
          const formattedConLai = conLai.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

          const newTerms = [...prev.paymentTerms];
          if (newTerms.length >= 2) {
            newTerms[0].amount = formattedTamUng;
            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
            newTerms[1].amount = formattedConLai;
            newTerms[1].detail = `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`;
          } else if (newTerms.length === 1) {
            newTerms[0].amount = formattedTamUng;
            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
            newTerms.push({ id: Date.now(), detail: `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`, amount: formattedConLai });
          }
          return { ...prev, tamUngPhanTram: rawValue, paymentTerms: newTerms };
        });
      }
    } else {
      setContractData(prev => ({ ...prev, [name]: value }));
    }
  };

  const convertNumberToWords = (num: string): string => {
    if (!num) return "";
    const units = ["", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
    const tens = ["", "mười", "hai mươi", "ba mươi", "bốn mươi", "năm mươi", "sáu mươi", "bảy mươi", "tám mươi", "chín mươi"];
    const groups = ["", "ngàn", "triệu", "tỷ"];
    
    let n = parseInt(num);
    if (n === 0) return "không";
    
    let words = "";
    let groupIndex = 0;
    
    while (n > 0) {
      let group = n % 1000;
      if (group > 0) {
        let groupWords = "";
        let h = Math.floor(group / 100);
        let t = Math.floor((group % 100) / 10);
        let u = group % 10;
        
        if (h > 0) groupWords += units[h] + " trăm ";
        if (t > 1) {
          groupWords += tens[t] + " ";
          if (u === 1) groupWords += "mốt ";
          else if (u > 0) groupWords += units[u] + " ";
        } else if (t === 1) {
          groupWords += "mười ";
          if (u > 0) groupWords += (u === 5 ? "lăm" : units[u]) + " ";
        } else if (u > 0) {
          if (h > 0) groupWords += "lẻ ";
          groupWords += units[u] + " ";
        }
        
        words = groupWords + groups[groupIndex] + " " + words;
      }
      n = Math.floor(n / 1000);
      groupIndex++;
    }
    return words.trim();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };

  const handleExportWord = async () => {
    if (!selectedContract) return;

    const isDesign = selectedContract.id === 'contract-design';

    const designChildren = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", bold: true, size: 28 }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "Độc lập - Tự do - Hạnh phúc", bold: true, size: 28, underline: {} }),
        ],
      }),
      new Paragraph({ text: "" }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "HỢP ĐỒNG", bold: true, size: 32 }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: `Số: ${contractData.soHopDong}`, bold: true, size: 26 }),
        ],
      }),
      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "Căn cứ Luật Xây dựng số 50/2014/QH13 ngày 18 tháng 06 năm 2014.", italics: true })] }),
      new Paragraph({ children: [new TextRun({ text: "Căn cứ Luật Đấu thầu số 43/2013/QH13 ngày 26 tháng 11 năm 2013.", italics: true })] }),
      new Paragraph({ children: [new TextRun({ text: "Căn cứ Nghị định số 37/2015/NĐ-CP ngày 22 tháng 04 năm 2015 của Chính phủ về Hợp đồng trong hoạt động xây dựng.", italics: true })] }),
      new Paragraph({ children: [new TextRun({ text: "Căn cứ Nghị định số 63/2014/NĐ-CP ngày 26 tháng 06 năm 2014 của Chính phủ Hướng dẫn thi hành Luật Đấu thầu và lựa chọn nhà thầu xây dựng theo Luật Xây dựng.", italics: true })] }),
      new Paragraph({ text: "" }),
      new Paragraph({
        text: `Hôm nay, ngày ${contractData.ngay} tháng ${contractData.thang} năm ${contractData.nam} tại ${contractData.diaDiem} chúng tôi gồm có:`,
      }),
      new Paragraph({ children: [new TextRun({ text: "1/ BÊN GIAO THẦU (Bên A)", bold: true })] }),
      new Paragraph({ text: `\tChủ đầu tư: ${contractData.benA}` }),
      new Paragraph({ text: `\tĐịa chỉ: ${contractData.diaChiA}` }),
      new Paragraph({ text: `\tĐiện thoại: ${contractData.dienThoaiA}` }),
      new Paragraph({ children: [new TextRun({ text: "2/ BÊN NHẬN THẦU (Bên B)", bold: true })] }),
      new Paragraph({ text: `\tTên đơn vị: ${contractData.benB}` }),
      new Paragraph({ text: `\tĐịa chỉ: ${contractData.diaChiB}` }),
      new Paragraph({ text: `\tNgười đại diện: ${contractData.nguoiDaiDienB}\t\tChức vụ: ${contractData.chucVuB}` }),
      new Paragraph({ text: `\tĐiện thoại: ${contractData.dienThoaiB}` }),
      new Paragraph({ text: `\tMã số thuế: ${contractData.maSoThueB}` }),
      new Paragraph({ text: "Hai bên thống nhất ký kết hợp đồng tư vấn thiết kế xây dựng công trình với các điều khoản sau:" }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 1: NỘI DUNG CÔNG VIỆC", bold: true })] }),
      new Paragraph({ text: "Bên A giao cho bên B thực hiện công việc tư vấn thiết kế xây dựng công trình:" }),
      new Paragraph({ text: `- Công trình: ${contractData.congTrinh}` }),
      new Paragraph({ text: `- Địa điểm xây dựng: ${contractData.diaDiemXayDung}` }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 2: CHẤT LƯỢNG VÀ YÊU CẦU KỸ THUẬT", bold: true })] }),
      new Paragraph({ text: "Hồ sơ thiết kế phải tuân thủ các quy chuẩn, tiêu chuẩn xây dựng hiện hành của Nhà nước." }),
      new Paragraph({ text: "Đảm bảo tính an toàn, thẩm mỹ và công năng sử dụng theo yêu cầu của Bên A." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 3: GIÁ TRỊ HỢP ĐỒNG", bold: true })] }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "STT", bold: true })], alignment: AlignmentType.CENTER })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Diễn giải", bold: true })], alignment: AlignmentType.CENTER })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "ĐVT", bold: true })], alignment: AlignmentType.CENTER })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Diện tích", bold: true })], alignment: AlignmentType.CENTER })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Đơn giá", bold: true })], alignment: AlignmentType.CENTER })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Thành tiền", bold: true })], alignment: AlignmentType.CENTER })] }),
            ],
          }),
          ...contractData.dienTich.map((item, index) => 
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ text: (index + 1).toString(), alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ text: item.name })] }),
                new TableCell({ children: [new Paragraph({ text: item.unit, alignment: AlignmentType.CENTER })] }),
                new TableCell({ children: [new Paragraph({ text: item.value, alignment: AlignmentType.RIGHT })] }),
                new TableCell({ children: [new Paragraph({ text: item.pricePerUnit, alignment: AlignmentType.RIGHT })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: item.price, bold: true })], alignment: AlignmentType.RIGHT })] }),
              ],
            })
          ),
          new TableRow({
            children: [
              new TableCell({ columnSpan: 5, children: [new Paragraph({ children: [new TextRun({ text: "Tổng cộng:", bold: true })], alignment: AlignmentType.RIGHT })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: contractData.tongGiaTri, bold: true })], alignment: AlignmentType.RIGHT })] }),
            ],
          }),
        ],
      }),
      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: `(Bằng chữ: ${contractData.tongGiaTriChu})`, italics: true })] }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 4: PHƯƠNG THỨC THANH TOÁN", bold: true })] }),
      new Paragraph({ text: "4.1. Phương thức thanh toán:" }),
      new Paragraph({ text: "- Bên A thanh toán cho bên B theo từng đợt ứng như sau:" }),
      ...contractData.paymentTerms.map((term) => 
        new Paragraph({ text: `\t+ ${term.detail}: ${term.amount} vnđ.` })
      ),
      new Paragraph({ text: "- Hình thức thanh toán:" }),
      new Paragraph({ text: "\tThanh toán: bằng tiền mặt hoặc chuyển khoản." }),
      new Paragraph({ text: "\tLoại tiền thanh toán là tiền Việt Nam đồng." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 5. TIẾN ĐỘ THỰC HIỆN:", bold: true })] }),
      new Paragraph({ text: "5.1. Thời gian bắt đầu: Ngay sau khi hợp đồng được ký kết;" }),
      new Paragraph({ text: `5.2. Thời gian thực hiện hợp đồng: Sau ${contractData.thoiGianThucHien} ngày (tính từ ngày ký kết hợp đồng, không tính thời gian sửa chữa phương án), Bên B sẽ hoàn thành bàn giao toàn bộ sản phẩm của Hợp đồng cho Bên A.` }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 6. TRANH CHẤP VÀ GIẢI QUYẾT TRANH CHẤP:", bold: true })] }),
      ...contractData.dieu6Content.split('\n').map(line => new Paragraph({ text: line })),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 7. BẤT KHẢ KHÁNG:", bold: true })] }),
      ...contractData.dieu7Content.split('\n').map(line => new Paragraph({ text: line })),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 8. TẠM DỪNG, HỦY BỎ HỢP ĐỒNG:", bold: true })] }),
      new Paragraph({ text: "8.1. Tạm dừng thực hiện hợp đồng:" }),
      new Paragraph({ text: "\t- Các trường hợp tạm dừng thực hiện hợp đồng:" }),
      new Paragraph({ text: "\t\to Do lỗi của Bên A hoặc Bên B gây ra." }),
      new Paragraph({ text: "\t\to Các trường hợp bất khả kháng." }),
      new Paragraph({ text: "\t\to Các trường hợp khác do hai bên thoả thuận." }),
      new Paragraph({ text: "\t- Một bên có quyền quyết định tạm dừng hợp đồng do lỗi của bên kia gây ra, nhưng phải báo cho bên kia biết bằng văn bản và cùng bàn bạc giải quyết để tiếp tục thực hiện đúng hợp đồng xây dựng đã ký kết; trường hợp bên tạm dừng không thông báo mà tạm dừng gây thiệt hại thì phải bồi thường cho bên thiệt hại." }),
      new Paragraph({ text: "\t- Thời gian và mức độ đền bù thiệt hại do tạm dừng hợp đồng do hai bên thoả thuận để khắc phục." }),
      new Paragraph({ text: "8.2. Huỷ bỏ hợp đồng:" }),
      new Paragraph({ text: "\t- Một bên huỷ bỏ hợp đồng và không phải bồi thường thiệt hại khi bên kia vi phạm hợp đồng là điều kiện huỷ bỏ mà các bên đã thoả thuận hoặc pháp luật có quy định." }),
      new Paragraph({ text: "\t- Bên huỷ bỏ hợp đồng phải thông báo ngay cho bên kia biết về việc huỷ bỏ; nếu không thông báo mà gây thiệt hại cho bên kia, thì bên huỷ bỏ hợp đồng phải bồi thường;" }),
      new Paragraph({ text: "\t- Khi hợp đồng bị huỷ bỏ, thì hợp đồng có hiệu lực kể từ thời điểm bị huỷ bỏ và các bên phải hoàn trả cho nhau tài sản hoặc tiền." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 9. QUYỀN VÀ NGHĨA VỤ CỦA BÊN A:", bold: true })] }),
      new Paragraph({ text: "9.1. Cung cấp cho Bên B các tài liệu, thông tin có liên quan đến dự án đầu tư xây dựng công trình, các yêu cầu và tài liệu kỹ thuật cụ thể của dự án để Bên B có thể thực hiện công tác thiết kế một cách hợp lý." }),
      new Paragraph({ text: "9.2. Tạo điều kiện tốt nhất để Bên B thực hiện các nội dung công việc quy định trong điều 1." }),
      new Paragraph({ text: "9.3. Hỗ trợ Bên B giải quyết các vấn đề này sinh trong quá trình thực hiện Hợp đồng." }),
      new Paragraph({ text: "9.4. Phối hợp với Bên A trình bày, bảo vệ đồ án thiết kế của đơn vị trước cơ quan xét duyệt." }),
      new Paragraph({ text: "9.5. Thực hiện tạm ứng thiết kế phí và thanh toán cho Bên B đúng thời gian ghi trong Điều 4 của Hợp đồng." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 10. QUYỀN VÀ NGHĨA VỤ CỦA BÊN B:", bold: true })] }),
      new Paragraph({ text: "10.1. Có nhiệm vụ thực hiện đầy đủ nội dung công việc do Bên A yêu cầu ghi trong Điều 1 của Hợp đồng." }),
      new Paragraph({ text: "10.2. Đáp ứng các yêu cầu về chất lượng, kỹ thuật, mỹ thuật do Bên A yêu cầu ghi trong điều 2 Hợp đồng." }),
      new Paragraph({ text: "10.3. Thực hiện đúng các tiến độ quy định trong Hợp đồng." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 11. ĐIỀU KHOẢN CHUNG:", bold: true })] }),
      new Paragraph({ text: "11.1. Hợp đồng này cũng như tất cả các tài liệu, thông tin liên quan đến hợp đồng sẽ được các bên quản lý theo quy định hiện hành của Nhà nước về bảo mật." }),
      new Paragraph({ text: "11.2. Hai bên cam kết thực hiện tốt các điều khoản đã thoả thuận trong hợp đồng." }),
      new Paragraph({ text: "11.3. Hợp đồng làm thành 02 bản bằng tiếng Việt có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện." }),
      new Paragraph({ text: "11.4. Hợp đồng này có hiệu lực kể từ ngày các bên tham gia ký kết. Sau khi hai Bên hoàn thành toàn bộ quyền và nghĩa vụ của mình quy định trong Hợp đồng thì khi đó Hợp đồng mặc nhiên được thanh lý./." }),
      new Paragraph({ text: "" }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "ĐẠI DIỆN BÊN A", bold: true }),
          new TextRun({ text: "\t\t\t\t\t\t" }),
          new TextRun({ text: "ĐẠI DIỆN BÊN B", bold: true }),
        ],
      }),
    ];

    const guaranteeChildren = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", bold: true, size: 28 }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "Độc lập - Tự do - Hạnh phúc", bold: true, size: 28, underline: {} }),
        ],
      }),
      new Paragraph({ text: "" }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: selectedContract.title.toUpperCase(), bold: true, size: 32 }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: `V/v: ${contractData.veViec}`, bold: true, size: 26 }),
        ],
      }),
      new Paragraph({ text: "" }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ text: `Hôm nay, ngày ${contractData.ngay} tháng ${contractData.thang} năm ${contractData.nam}, tại ${contractData.diaDiem}`, italics: true }),
        ],
      }),
      new Paragraph({ 
        alignment: AlignmentType.RIGHT,
        text: "Chúng tôi gồm có:" 
      }),
      new Paragraph({ children: [new TextRun({ text: "1. BÊN GIAO THẦU (BÊN A):", bold: true })] }),
      new Paragraph({ text: `Chủ đầu tư: Ông/Bà: ${contractData.benA}` }),
      new Paragraph({ text: `Địa chỉ: ${contractData.diaChiA}` }),
      new Paragraph({ text: `CCCD số: ${contractData.cccdA} cấp ngày ${contractData.ngayCapCCCDA} tại ${contractData.noiCapCCCDA}` }),
      new Paragraph({ text: `Điện thoại: ${contractData.dienThoaiA}` }),
      new Paragraph({ children: [new TextRun({ text: "2. BÊN NHẬN THẦU (BÊN B):", bold: true })] }),
      new Paragraph({ text: `Đơn vị tư vấn: Ông ${contractData.donViTuVan}` }),
      new Paragraph({ text: `Địa chỉ: ${contractData.diaChiB}` }),
      new Paragraph({ text: `Số CCCD: ${contractData.cccdB} cấp ngày ${contractData.ngayCapCCCDB} tại ${contractData.noiCapCCCDB}` }),
      new Paragraph({ text: "Sau khi thỏa thuận, hai bên thống nhất ký kết hợp đồng thi công xây dựng công trình (Sau đây gọi tắt là Hợp đồng) với các điều khoản sau:" }),
      new Paragraph({ text: "" }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 1. NỘI DUNG CƠ BẢN CỦA HỢP ĐỒNG", bold: true })] }),
      new Paragraph({ text: "Bên A giao và Bên B đồng ý nhận thực hiện việc Thi công xây dựng công trình với những yêu cầu sau:" }),
      new Paragraph({ text: `- Công trình: ${contractData.congTrinh}` }),
      new Paragraph({ text: `- Địa điểm xây dựng: ${contractData.diaDiemXayDung}` }),
      new Paragraph({ text: `- Diện tích lô đất: ${contractData.dienTichLoDat} m2.` }),
      new Paragraph({ text: `- Số tầng công trình: ${contractData.soTang} tầng` }),
      new Paragraph({ text: `- Tổng giá trị hợp đồng: ${contractData.tongGiaTri} đồng.` }),
      new Paragraph({ children: [new TextRun({ text: `  (Bằng chữ: ${contractData.tongGiaTriChu})`, italics: true })] }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 2. THỜI GIAN THI CÔNG:", bold: true })] }),
      new Paragraph({ text: `Ngày bắt đầu: ${contractData.ngayBatDau}` }),
      new Paragraph({ text: `Thời gian dự kiến hoàn thành: ${contractData.thoiGianHoanThanh}` }),
      new Paragraph({ children: [new TextRun({ text: "Ghi chú : Trong thời gian thi công, nếu vì nguyên nhân khách quan (được cả hai bên A và B công nhận) mà việc thi công bị gián đoạn thì thời gian gián đoạn đó không tính vào thời gian thi công.", italics: true })] }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 3. GIÁ TRỊ HỢP ĐỒNG VÀ PHƯƠNG THỨC THANH TOÁN:", bold: true })] }),
      new Paragraph({ text: "Căn cứ thỏa thuận thống nhất của 02 bên, giá trị hợp đồng được tính trên quy mô xây dựng theo thông tin ban đầu như sau:" }),
      ...contractData.dienTich.map((item, index) => 
        new Paragraph({ text: `- ${item.name}: ${item.value} m2 - Thành tiền: ${item.price ? item.price + ' đồng' : ''} (${index + 1})` })
      ),
      new Paragraph({ text: "         Tổng giá trị thi công phần nhân công" }),
      new Paragraph({ children: [
        new TextRun({ text: `${contractData.congThucTinhTong} = ` }),
        new TextRun({ text: `${contractData.tongGiaTriNhanCong} đồng`, bold: true })
      ] }),
      new Paragraph({ children: [
        new TextRun({ text: `(Bằng chữ: ${contractData.tongGiaTriNhanCongChu})./.`, italics: true })
      ] }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 4.1: PHƯƠNG THỨC TẠM ỨNG, THANH TOÁN", bold: true })] }),
      ...contractData.paymentTerms.map((term, index) => 
        new Paragraph({ text: `- Đợt ${index + 1}: ${term.detail} - Số tiền: ${term.amount ? term.amount + ' VNĐ' : ''}` })
      ),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 4.2: HÌNH THỨC THANH TOÁN", bold: true })] }),
      ...contractData.hinhThucThanhToan.split('\n').map(line => new Paragraph({ text: line })),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 5. QUYỀN VÀ NGHĨA VỤ CỦA BÊN A", bold: true })] }),
      new Paragraph({ text: "- Bàn giao mặt bằng cho bên B để thi công." }),
      new Paragraph({ text: "- Bên A có nhiệm vụ giải quyết mọi vấn đề pháp lý khác có liên quan làm ảnh hưởng đến quá trình thi công của bên B." }),
      new Paragraph({ text: "- Tổ chức nghiệm thu kỹ thuật, khối lượng kịp thời gian và tiến độ do bên B đưa ra . Nếu vì lý do nào đó không thế tiến hành được, phải báo lại cho bên B chậm không quá 02 ngày." }),
      new Paragraph({ text: "- Bàn giao nguồn điện và nước cho bên B." }),
      new Paragraph({ text: "- Thực hiện tạm ứng và thanh toán cho Bên B đúng thời gian ghi trong Điều 4 của Hợp đồng." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 6. QUYỀN VÀ NGHĨA VỤ CỦA BÊN B", bold: true })] }),
      new Paragraph({ text: "- Tổ chức lực lượng thi công và toàn bộ phương tiện máy móc cần thiết để phục vụ trong quá trình thi công như Coppha, cây chống, dàn dáo, máy trọn, đầm dùi..v.v…" }),
      new Paragraph({ text: "- Có biện pháp che chắn quanh công trình thi công." }),
      new Paragraph({ text: "- Có biện pháp bảo đảm an toàn lao động cho con người và bảo vệ vật tư (vật tư phần thô theo hợp đồng) trong công trường. Nếu để xảy ra mất mát thì bên B hoàn toàn chịu trách nhiệm." }),
      new Paragraph({ text: "- Đảm bảo đúng yêu cầu của Hồ sơ thiết kế." }),
      new Paragraph({ text: "- Đảm bảo chất lượng và khối lượng công việc thực hiện theo tiến độ đã qui định, bảo đảm về tính Kỹ - Mỹ thuật công trình." }),
      new Paragraph({ text: "- Bên B phải lo nơi ở, ăn uống hàng ngày cho công nhân lao động trong suốt thời gian thi công công trình. Cho người có trách nhiệm trông coi, bảo vệ vật tư máy móc." }),
      new Paragraph({ text: "- Bảo đảm thi công đúng chất lượng vữa mác, định mức trong vật liệu xây dựng, qui trình qui phạm xây dựng theo qui định hiện hành. Sử dụng bê tông thương phẩm." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 7. BẤT KHẢ KHÁNG", bold: true })] }),
      new Paragraph({ text: "7.1. Sự kiện bất khả kháng là sự kiện xảy ra mang tính khách quan và nằm ngoài tầm kiểm soát của các bên như động đất, bảo, lũ, lụt, lốc, sóng thần, lở đất; hoả hoạn; chiến tranh hoặc có nguy cơ xảy ra chiến tranh ... và các thảm hoạ khác chưa lường hết được, sự thay đổi chính sách hoặc ngăn cấm của cơ quan có thẩm quyền của Việt Nam...." }),
      new Paragraph({ text: "7.2. Việc một bên không hoàn thành nghĩa vụ của mình do sự kiện bất khả kháng sẽ không phải là cơ sở để bên kia chấm dứt hợp đồng. Tuy nhiên Bên B chịu ảnh hưởng bởi sự kiện bất khả kháng có nghĩa vụ phải:" }),
      new Paragraph({ text: "- Tiến hành các biện pháp ngăn ngừa hợp lý và các biện pháp thay thế cần thiết để hạn chế tối đa ảnh hưởng do sự kiện bất khả kháng gây ra." }),
      new Paragraph({ text: "- Thông báo ngay cho Bên A về sự kiện bất khả kháng gây ra trong vòng 7 ngày sau khi xảy ra sự kiện bất khả kháng và có xác nhận của cơ quan có thẩm quyền." }),
      new Paragraph({ text: "7.3. Trong trường hợp xảy ra sự kiện bất khả kháng, thời gian thực hiện hợp đồng sẽ được kéo dài bằng thời gian diễn ra sự kiện bất khả kháng mà Bên B chịu ảnh hưởng không thể thực hiện các nghĩa vụ theo hợp đồng của mình." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 8. CÁC ĐIỀU KHOẢN KHÁC:", bold: true })] }),
      new Paragraph({ text: "- Các công việc không có trong thiết kế và khối lượng trong dự toán mà do bên A yêu cầu làm thêm thì gọi là phát sinh, sẽ được hai bên bàn bạc và giải quyết trước khi thi công." }),
      new Paragraph({ text: "- Trong quá trình thi công, nếu bên A muốn thay đổi kích thước: Như cửa, diện tích phòng bên trong nhà, vị trí tường, v.v, thì phải thông báo hoặc điều chỉnh trực tiếp trong bản vẽ kỹ thuật trước khi thực hiện. Ngược lại nếu bên B đã thực hiện mà bên A mới thay đổi thì bên A sẽ chịu phần phát sinh do thay đổi của mình." }),
      new Paragraph({ text: "- Bên A tự bố trí giám sát để có trách nhiệm đôn đốc bàn bạc với bên B để công việc sớm hoàn thành và đạt chất lượng cao. Trong thời gian thi công, nếu có gì vướng mắc, hai bên A và B cùng nhau bàn bạc cách giải quyết." }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 9. BẢO HÀNH CÔNG TRÌNH:", bold: true })] }),
      new Paragraph({ children: [
        new TextRun({ text: `Thời gian bảo hành phần thô công trình là ${contractData.thoiGianBaoHanh} kể từ khi bàn giao với số tiền bảo hành công trình là ${contractData.tienBaoHanh} đồng ` }),
        new TextRun({ text: `(${contractData.tienBaoHanhChu}).`, italics: true })
      ] }),
      new Paragraph({ children: [new TextRun({ text: "ĐIỀU 10. ĐIỀU KHOẢN CHUNG:", bold: true })] }),
      new Paragraph({ text: "- Hợp đồng này cũng như tất cả các tài liệu, thông tin liên quan đến hợp đồng sẽ được các bên quản lý theo quy định hiện hành của Nhà nước về bảo mật." }),
      new Paragraph({ text: "- Hai bên cam kết thực hiện tốt các điều khoản đã thoả thuận trong hợp đồng." }),
      new Paragraph({ text: "- Hợp đồng làm thành 02 bản bằng tiếng Việt có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện." }),
      new Paragraph({ text: "- Hợp đồng này có hiệu lực kể từ ngày các bên tham gia ký kết. Sau khi hai Bên hoàn thành toàn bộ quyền và nghĩa vụ của mình quy định trong Hợp đồng thì khi đó Hợp đồng mặc nhiên được thanh lý./." }),
      new Paragraph({ text: "" }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "ĐẠI DIỆN BÊN A", bold: true }),
          new TextRun({ text: "\t\t\t\t\t\t" }),
          new TextRun({ text: "ĐẠI DIỆN BÊN B", bold: true }),
        ],
      }),
    ];

    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
              size: 26, // 13pt
            },
            paragraph: {
              spacing: {
                line: 360, // 1.5 spacing
                after: 120,
              },
            },
          },
        },
      },
      sections: [{
        properties: {},
        children: isDesign ? designChildren : guaranteeChildren,
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, `${selectedContract.title.replace(/\s+/g, '_')}_${contractData.benA}_${contractData.benB}.docx`);
    });
  };

  const handleExportPDF = async () => {
    if (!selectedContract) return;
    
    if (!contractRef.current) {
      // If ref is not available, we might need to wait a bit for it to mount
      // but with the new hidden rendering it should be there
      console.warn('Contract ref not found, attempting to wait...');
      await new Promise(resolve => setTimeout(resolve, 100));
      if (!contractRef.current) return;
    }

    setIsExporting(true);
    try {
      const canvas = await html2canvas(contractRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800, // Fixed width for consistent rendering
        onclone: (clonedDoc) => {
          // Find the container in the cloned document
          const container = clonedDoc.querySelector('.contract-preview-container') as HTMLElement;
          
          if (container) {
            // Force styles for consistent measurement
            container.style.width = '800px';
            container.style.padding = '40px';
            container.style.boxSizing = 'border-box';
            container.style.position = 'relative'; // Ensure offsetTop is relative to container
            
            // Fix for text clipping at page breaks
            // One page height in pixels at 800px width for A4 with 15mm margins
            // Calculation: (297mm - 2*15mm) / ((210mm - 2*15mm) / 800px) = 267 / (180/800) = 1186.66px
            const pxPageHeight = 1186; 
            
            // Identify elements that should not be split across pages
            // We look at common block elements
            const elementsToCheck = Array.from(container.querySelectorAll('p, h1, h2, h3, li, tr, div, .payment-term-item, .dien-tich-item'));
            
            // Sort elements by their top position to process them in order
            elementsToCheck.sort((a: any, b: any) => a.offsetTop - b.offsetTop);
            
            let cumulativeShift = 0;
            elementsToCheck.forEach((el: any) => {
              // Skip the container itself and very small elements
              if (el === container || el.offsetHeight < 10) return;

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
            container.style.lineHeight = '1.5';
            container.style.fontSize = '15px';
            container.style.boxShadow = 'none';
            container.style.border = 'none';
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
            // so we can just force some defaults for common tailwind classes that use oklch
            if (el.className && typeof el.className === 'string') {
              if (el.className.includes('text-') || el.className.includes('bg-') || el.className.includes('border-')) {
                // Force black text/border and white bg if it looks like it might use oklch
                if (el.className.includes('text-slate') || el.className.includes('text-gray') || el.className.includes('text-blue')) {
                  el.style.color = el.className.includes('text-blue') ? '#2563eb' : '#334155';
                }
                if (el.className.includes('bg-slate') || el.className.includes('bg-gray') || el.className.includes('bg-blue')) {
                  el.style.backgroundColor = el.className.includes('bg-blue') ? '#eff6ff' : '#f8fafc';
                }
              }
            }
          }

          // Also strip oklch from any style tags to prevent html2canvas parser from crashing
          const styleTags = Array.from(clonedDoc.getElementsByTagName('style'));
          styleTags.forEach(tag => {
            if (tag.innerHTML.includes('oklch')) {
              // Replace oklch with a safe color
              tag.innerHTML = tag.innerHTML.replace(/oklch\([^)]+\)/g, '#334155');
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

      const fileName = `${selectedContract.title.replace(/\s+/g, '_')}_${contractData.benA || 'KhachHang'}.pdf`;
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
            <h2 className="text-2xl font-bold text-blue-700 tracking-tight leading-tight">Mẫu Hợp Đồng Xây Dựng</h2>
            <p className="text-slate-500 text-sm max-w-lg">
              Thư viện các mẫu hợp đồng giao nhận thi công, hợp đồng thiết kế chuẩn pháp lý.
            </p>
          </div>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Tìm kiếm mẫu hợp đồng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-300 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        {filteredContracts.map(contract => (
          <div 
            key={contract.id}
            onClick={() => setSelectedContract(contract)}
            className="group bg-white border-2 border-brand/30 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col cursor-pointer"
          >
            <div className="flex items-start justify-between mb-2 sm:mb-4">
              <div className="p-2 sm:p-2.5 bg-slate-50 rounded-xl sm:rounded-2xl group-hover:bg-brand/10 transition-colors">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-hover:text-brand" />
              </div>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider rounded-full">
                {contract.category}
              </span>
            </div>
            
            <h3 className="text-sm sm:text-lg font-bold text-blue-700 mb-1 sm:mb-2 line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem] group-hover:text-blue-600 transition-colors">
              {contract.title}
            </h3>
            
            <p className="text-[10px] sm:text-sm text-slate-500 mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3 flex-grow">
              {contract.description}
            </p>
            
            <div className="flex items-center justify-between pt-2 sm:pt-4 border-t border-slate-50">
              <div className="flex flex-col">
                {/* Removed Cập nhật date */}
              </div>
              <div 
                className="p-1.5 sm:p-2.5 text-blue-600 bg-blue-50 group-hover:bg-blue-600 group-hover:text-white rounded-lg sm:rounded-xl transition-all shadow-sm opacity-0 group-hover:opacity-100"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 sm:p-4">
          <div className="bg-white rounded-none sm:rounded-[2.5rem] shadow-2xl w-full max-w-[1200px] h-full sm:h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-brand rounded-xl sm:rounded-2xl shrink-0">
                  <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-blue-700 truncate">{selectedContract.title}</h3>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-widest truncate">{selectedContract.category}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedContract(null)} 
                className="p-2 hover:bg-slate-100 rounded-xl shrink-0"
              >
                <ChevronRight className="w-6 h-6 text-slate-400 rotate-90 sm:rotate-0" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50/30 hide-scrollbar relative">
              {/* Preview Container - Always rendered but hidden when not in preview mode */}
              <div className={cn(
                "w-full",
                showPreview ? "block" : "absolute top-0 left-0 opacity-0 pointer-events-none z-[-1]"
              )}>
                <div 
                  ref={contractRef}
                  className="max-w-[800px] mx-auto bg-white p-6 sm:p-10 shadow-lg font-['Times_New_Roman',_Times,_serif] text-[14px] sm:text-[15px] leading-relaxed border border-slate-300 overflow-x-auto contract-preview-container relative [&_p]:break-inside-avoid [&_tr]:break-inside-avoid [&_li]:break-inside-avoid [&_h1]:break-inside-avoid [&_h2]:break-inside-avoid [&_h3]:break-inside-avoid [&_div]:break-inside-avoid"
                >
                  {selectedContract.id === 'contract-design' ? (
                    <>
                      <div className="text-center mb-6">
                        <p className="font-bold uppercase">Cộng Hoà Xã Hội Chủ Nghĩa Việt Nam</p>
                        <p className="font-bold underline">Độc Lập – Tự Do – Hạnh Phúc</p>
                        <p className="mt-2">*****</p>
                      </div>
                      <h1 className="text-center font-bold text-xl mb-2">HỢP ĐỒNG</h1>
                      <p className="text-center font-bold mb-4">Số: {contractData.soHopDong}</p>
                      
                      <div className="italic mb-6">
                        <p>Căn cứ Luật Xây dựng số 50/2014/QH13 ngày 18 tháng 06 năm 2014.</p>
                        <p>Căn cứ Luật Đấu thầu số 43/2013/QH13 ngày 26 tháng 11 năm 2013.</p>
                        <p>Căn cứ Nghị định số 37/2015/NĐ-CP ngày 22 tháng 04 năm 2015 của Chính phủ về Hợp đồng trong hoạt động xây dựng.</p>
                        <p>Căn cứ Nghị định số 63/2014/NĐ-CP ngày 26 tháng 06 năm 2014 của Chính phủ Hướng dẫn thi hành Luật Đấu thầu và lựa chọn nhà thầu xây dựng theo Luật Xây dựng.</p>
                      </div>

                      <p className="mb-4">Hôm nay, ngày {contractData.ngay} tháng {contractData.thang} năm {contractData.nam} tại {contractData.diaDiem} chúng tôi gồm có:</p>
                      
                      <p className="font-bold">1/ BÊN GIAO THẦU (Bên A)</p>
                      <div className="ml-8 mb-4">
                        <p>Chủ đầu tư: {contractData.benA}</p>
                        <p>Địa chỉ: {contractData.diaChiA}</p>
                        <p>Điện thoại: {contractData.dienThoaiA}</p>
                      </div>
                      
                      <p className="font-bold">2/ BÊN NHẬN THẦU (Bên B)</p>
                      <div className="ml-8 mb-4">
                        <p>Tên đơn vị: {contractData.benB}</p>
                        <p>Địa chỉ: {contractData.diaChiB}</p>
                        <p>Người đại diện: {contractData.nguoiDaiDienB} <span className="ml-8">Chức vụ: {contractData.chucVuB}</span></p>
                        <p>Điện thoại: {contractData.dienThoaiB}</p>
                        <p>Mã số thuế: {contractData.maSoThueB}</p>
                      </div>
                      
                      <p className="mb-4">Hai bên thống nhất ký kết hợp đồng tư vấn thiết kế xây dựng công trình với các điều khoản sau:</p>
                      
                      <p className="font-bold">ĐIỀU 1: NỘI DUNG CÔNG VIỆC</p>
                      <p>Bên A giao cho bên B thực hiện công việc tư vấn thiết kế xây dựng công trình:</p>
                      <p>- Công trình: {contractData.congTrinh}</p>
                      <p className="mb-4">- Địa điểm xây dựng: {contractData.diaDiemXayDung}</p>

                      <p className="font-bold">ĐIỀU 2: CHẤT LƯỢNG VÀ YÊU CẦU KỸ THUẬT</p>
                      <p>Hồ sơ thiết kế phải tuân thủ các quy chuẩn, tiêu chuẩn xây dựng hiện hành của Nhà nước.</p>
                      <p className="mb-4">Đảm bảo tính an toàn, thẩm mỹ và công năng sử dụng theo yêu cầu của Bên A.</p>

                      <p className="font-bold">ĐIỀU 3: GIÁ TRỊ HỢP ĐỒNG</p>
                      <table className="w-full border-collapse border border-black mb-4">
                        <thead>
                          <tr>
                            <th className="border border-black p-2">STT</th>
                            <th className="border border-black p-2">Diễn giải</th>
                            <th className="border border-black p-2">ĐVT</th>
                            <th className="border border-black p-2">Diện tích</th>
                            <th className="border border-black p-2">Đơn giá</th>
                            <th className="border border-black p-2">Thành tiền</th>
                          </tr>
                        </thead>
                        <tbody>
                          {contractData.dienTich.map((item, index) => (
                            <tr key={item.id}>
                              <td className="border border-black p-2 text-center">{index + 1}</td>
                              <td className="border border-black p-2">{item.name}</td>
                              <td className="border border-black p-2 text-center">{item.unit}</td>
                              <td className="border border-black p-2 text-right">{item.value}</td>
                              <td className="border border-black p-2 text-right">{item.pricePerUnit}</td>
                              <td className="border border-black p-2 text-right font-bold">{item.price}</td>
                            </tr>
                          ))}
                          <tr>
                            <td colSpan={5} className="border border-black p-2 font-bold text-right">Tổng cộng:</td>
                            <td className="border border-black p-2 font-bold text-right">{contractData.tongGiaTri} đồng</td>
                          </tr>
                        </tbody>
                      </table>
                      <p className="italic mb-4">(Bằng chữ: {contractData.tongGiaTriChu})</p>

                      <p className="font-bold">ĐIỀU 4: PHƯƠNG THỨC THANH TOÁN</p>
                      <p>4.1. Phương thức thanh toán:</p>
                      <p>- Bên A thanh toán cho bên B theo từng đợt ứng như sau:</p>
                      {contractData.paymentTerms.map((term) => (
                        <p key={term.id} className="ml-4">+ {term.detail}: {term.amount} vnđ.</p>
                      ))}
                      <p>- Hình thức thanh toán:</p>
                      <p className="ml-4">Thanh toán: bằng tiền mặt hoặc chuyển khoản.</p>
                      <p className="ml-4 mb-4">Loại tiền thanh toán là tiền Việt Nam đồng.</p>

                      <p className="font-bold">ĐIỀU 5. TIẾN ĐỘ THỰC HIỆN:</p>
                      <p>5.1. Thời gian bắt đầu: Ngay sau khi hợp đồng được ký kết;</p>
                      <p className="mb-4">5.2. Thời gian thực hiện hợp đồng: Sau {contractData.thoiGianThucHien} ngày (tính từ ngày ký kết hợp đồng, không tính thời gian sửa chữa phương án), Bên B sẽ hoàn thành bàn giao toàn bộ sản phẩm của Hợp đồng cho Bên A.</p>

                      <p className="font-bold">ĐIỀU 6. TRANH CHẤP VÀ GIẢI QUYẾT TRANH CHẤP:</p>
                      <div className="whitespace-pre-wrap mb-4">{contractData.dieu6Content}</div>

                      <p className="font-bold">ĐIỀU 7. BẤT KHẢ KHÁNG:</p>
                      <div className="whitespace-pre-wrap mb-4">{contractData.dieu7Content}</div>

                      <p className="font-bold">ĐIỀU 8. TẠM DỪNG, HỦY BỎ HỢP ĐỒNG:</p>
                      <p>8.1. Tạm dừng thực hiện hợp đồng:</p>
                      <p>- Các trường hợp tạm dừng thực hiện hợp đồng:</p>
                      <p className="ml-4">o Do lỗi của Bên A hoặc Bên B gây ra.</p>
                      <p className="ml-4">o Các trường hợp bất khả kháng.</p>
                      <p className="ml-4">o Các trường hợp khác do hai bên thoả thuận.</p>
                      <p>- Một bên có quyền quyết định tạm dừng hợp đồng do lỗi của bên kia gây ra, nhưng phải báo cho bên kia biết bằng văn bản và cùng bàn bạc giải quyết để tiếp tục thực hiện đúng hợp đồng xây dựng đã ký kết; trường hợp bên tạm dừng không thông báo mà tạm dừng gây thiệt hại thì phải bồi thường cho bên thiệt hại.</p>
                      <p className="mb-4">- Thời gian và mức độ đền bù thiệt hại do tạm dừng hợp đồng do hai bên thoả thuận để khắc phục.</p>
                      <p>8.2. Huỷ bỏ hợp đồng:</p>
                      <p>- Một bên huỷ bỏ hợp đồng và không phải bồi thường thiệt hại khi bên kia vi phạm hợp đồng là điều kiện huỷ bỏ mà các bên đã thoả thuận hoặc pháp luật có quy định.</p>
                      <p>- Bên huỷ bỏ hợp đồng phải thông báo ngay cho bên kia biết về việc huỷ bỏ; nếu không thông báo mà gây thiệt hại cho bên kia, thì bên huỷ bỏ hợp đồng phải bồi thường;</p>
                      <p className="mb-4">- Khi hợp đồng bị huỷ bỏ, thì hợp đồng có hiệu lực kể từ thời điểm bị huỷ bỏ và các bên phải hoàn trả cho nhau tài sản hoặc tiền.</p>

                      <p className="font-bold">ĐIỀU 9. QUYỀN VÀ NGHĨA VỤ CỦA BÊN A:</p>
                      <p>9.1. Cung cấp cho Bên B các tài liệu, thông tin có liên quan đến dự án đầu tư xây dựng công trình, các yêu cầu và tài liệu kỹ thuật cụ thể của dự án để Bên B có thể thực hiện công tác thiết kế một cách hợp lý.</p>
                      <p>9.2. Tạo điều kiện tốt nhất để Bên B thực hiện các nội dung công việc quy định trong điều 1.</p>
                      <p>9.3. Hỗ trợ Bên B giải quyết các vấn đề này sinh trong quá trình thực hiện Hợp đồng.</p>
                      <p>9.4. Phối hợp với Bên A trình bày, bảo vệ đồ án thiết kế của đơn vị trước cơ quan xét duyệt.</p>
                      <p className="mb-4">9.5. Thực hiện tạm ứng thiết kế phí và thanh toán cho Bên B đúng thời gian ghi trong Điều 4 của Hợp đồng.</p>

                      <p className="font-bold">ĐIỀU 10. QUYỀN VÀ NGHĨA VỤ CỦA BÊN B:</p>
                      <p>10.1. Có nhiệm vụ thực hiện đầy đủ nội dung công việc do Bên A yêu cầu ghi trong Điều 1 của Hợp đồng.</p>
                      <p>10.2. Đáp ứng các yêu cầu về chất lượng, kỹ thuật, mỹ thuật do Bên A yêu cầu ghi trong điều 2 Hợp đồng.</p>
                      <p className="mb-4">10.3. Thực hiện đúng các tiến độ quy định trong Hợp đồng.</p>

                      <p className="font-bold">ĐIỀU 11. ĐIỀU KHOẢN CHUNG:</p>
                      <p>11.1. Hợp đồng này cũng như tất cả các tài liệu, thông tin liên quan đến hợp đồng sẽ được các bên quản lý theo quy định hiện hành của Nhà nước về bảo mật.</p>
                      <p>11.2. Hai bên cam kết thực hiện tốt các điều khoản đã thoả thuận trong hợp đồng.</p>
                      <p>11.3. Hợp đồng làm thành 02 bản bằng tiếng Việt có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện.</p>
                      <p className="mb-8">11.4. Hợp đồng này có hiệu lực kể từ ngày các bên tham gia ký kết. Sau khi hai Bên hoàn thành toàn bộ quyền và nghĩa vụ của mình quy định trong Hợp đồng thì khi đó Hợp đồng mặc nhiên được thanh lý./.</p>

                      <div className="flex justify-between font-bold text-center px-10">
                        <div>
                          <p>ĐẠI DIỆN BÊN A</p>
                        </div>
                        <div>
                          <p>ĐẠI DIỆN BÊN B</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-center mb-6">
                        <p className="font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                        <p className="font-bold underline">Độc lập - Tự do - Hạnh phúc</p>
                      </div>
                      <h1 className="text-center font-bold text-xl mb-2">{selectedContract.title.toUpperCase()}</h1>
                      <p className="text-center font-bold mb-4">V/v: {contractData.veViec}</p>
                      <p className="text-right italic mb-6">Hôm nay, ngày {contractData.ngay} tháng {contractData.thang} năm {contractData.nam}, tại {contractData.diaDiem}</p>
                      
                      <p className="text-right mb-4">Chúng tôi gồm có:</p>
                      
                      <p className="font-bold">1. BÊN GIAO THẦU (BÊN A):</p>
                      <p>Chủ đầu tư: Ông/Bà: {contractData.benA}</p>
                      <p>Địa chỉ: {contractData.diaChiA}</p>
                      <p>CCCD số: {contractData.cccdA} cấp ngày {contractData.ngayCapCCCDA} tại {contractData.noiCapCCCDA}</p>
                      <p className="mb-4">Điện thoại: {contractData.dienThoaiA}</p>
                      
                      <p className="font-bold">2. BÊN NHẬN THẦU (BÊN B):</p>
                      <p>Đơn vị tư vấn: Ông {contractData.donViTuVan}</p>
                      <p>Địa chỉ: {contractData.diaChiB}</p>
                      <p className="mb-4">Số CCCD: {contractData.cccdB} cấp ngày {contractData.ngayCapCCCDB} tại {contractData.noiCapCCCDB}</p>
                      
                      <p className="mb-4">Sau khi thỏa thuận, hai bên thống nhất ký kết hợp đồng thi công xây dựng công trình (Sau đây gọi tắt là Hợp đồng) với các điều khoản sau:</p>
                      
                      <p className="font-bold">ĐIỀU 1. NỘI DUNG CƠ BẢN CỦA HỢP ĐỒNG</p>
                      <p>Bên A giao và Bên B đồng ý nhận thực hiện việc Thi công xây dựng công trình với những yêu cầu sau:</p>
                      <p>- Công trình: {contractData.congTrinh}</p>
                      <p>- Địa điểm xây dựng: {contractData.diaDiemXayDung}</p>
                      <p>- Diện tích lô đất: {contractData.dienTichLoDat} m2.</p>
                      <p>- Số tầng công trình: {contractData.soTang} tầng</p>
                      <p>- Tổng giá trị hợp đồng: {contractData.tongGiaTri} đồng.</p>
                      <p className="italic mb-4">  (Bằng chữ: {contractData.tongGiaTriChu})</p>
                      
                      <p className="font-bold">ĐIỀU 2. THỜI GIAN THI CÔNG:</p>
                      <p>Ngày bắt đầu: {contractData.ngayBatDau}</p>
                      <p>Thời gian dự kiến hoàn thành: {contractData.thoiGianHoanThanh}</p>
                      <p className="italic mb-4">Ghi chú : Trong thời gian thi công, nếu vì nguyên nhân khách quan (được cả hai bên A và B công nhận) mà việc thi công bị gián đoạn thì thời gian gián đoạn đó không tính vào thời gian thi công.</p>
                      
                      <p className="font-bold">ĐIỀU 3. GIÁ TRỊ HỢP ĐỒNG VÀ PHƯƠNG THỨC THANH TOÁN:</p>
                      <p>Căn cứ thỏa thuận thống nhất của 02 bên, giá trị hợp đồng được tính trên quy mô xây dựng theo thông tin ban đầu như sau:</p>
                      {contractData.dienTich.map((item, index) => (
                        <p key={item.id}>- {item.name}: {item.value} m2 - Thành tiền: {item.price ? item.price + ' đồng' : ''} ({index + 1})</p>
                      ))}
                      <p className="ml-8 mt-2">Tổng giá trị thi công phần nhân công</p>
                      <p className="font-bold">{contractData.congThucTinhTong} = {contractData.tongGiaTriNhanCong} đồng</p>
                      <p className="italic mb-4">(Bằng chữ: {contractData.tongGiaTriNhanCongChu})./.</p>
                      
                      <p className="font-bold">ĐIỀU 4.1: PHƯƠNG THỨC TẠM ỨNG, THANH TOÁN</p>
                      {contractData.paymentTerms.map((term, index) => (
                        <p key={term.id}>- Đợt {index + 1}: {term.detail} {term.amount ? `- Số tiền: ${term.amount} đồng` : ''}</p>
                      ))}
                      <p className="font-bold mt-4 uppercase">ĐIỀU 4.2: HÌNH THỨC THANH TOÁN</p>
                      <p className="mb-4 whitespace-pre-wrap">{contractData.hinhThucThanhToan}</p>
                      <p className="font-bold uppercase">ĐIỀU 5. QUYỀN VÀ NGHĨA VỤ CỦA BÊN A</p>
                      <p>- Bàn giao mặt bằng cho bên B để thi công.</p>
                      <p>- Bên A có nhiệm vụ giải quyết mọi vấn đề pháp lý khác có liên quan làm ảnh hưởng đến quá trình thi công của bên B.</p>
                      <p>- Tổ chức nghiệm thu kỹ thuật, khối lượng kịp thời gian và tiến độ do bên B đưa ra . Nếu vì lý do nào đó không thế tiến hành được, phải báo lại cho bên B chậm không quá 02 ngày.</p>
                      <p>- Bàn giao nguồn điện và nước cho bên B.</p>
                      <p className="mb-4">- Thực hiện tạm ứng và thanh toán cho Bên B đúng thời gian ghi trong Điều 4 của Hợp đồng.</p>
 
                      <p className="font-bold uppercase">ĐIỀU 6. QUYỀN VÀ NGHĨA VỤ CỦA BÊN B</p>
                      <p>- Tổ chức lực lượng thi công và toàn bộ phương tiện máy móc cần thiết để phục vụ trong quá trình thi công như Coppha, cây chống, dàn dáo, máy trọn, đầm dùi..v.v…</p>
                      <p>- Có biện pháp che chắn quanh công trình thi công.</p>
                      <p>- Có biện pháp bảo đảm an toàn lao động cho con người và bảo vệ vật tư (vật tư phần thô theo hợp đồng) trong công trường. Nếu để xảy ra mất mát thì bên B hoàn toàn chịu trách nhiệm.</p>
                      <p>- Đảm bảo đúng yêu cầu của Hồ sơ thiết kế.</p>
                      <p>- Đảm bảo chất lượng và khối lượng công việc thực hiện theo tiến độ đã qui định, bảo đảm về tính Kỹ - Mỹ thuật công trình.</p>
                      <p>- Bên B phải lo nơi ở, ăn uống hàng ngày cho công nhân lao động trong suốt thời gian thi công công trình. Cho người có trách nhiệm trông coi, bảo vệ vật tư máy móc.</p>
                      <p className="mb-4">- Bảo đảm thi công đúng chất lượng vữa mác, định mức trong vật liệu xây dựng, qui trình qui phạm xây dựng theo qui định hiện hành. Sử dụng bê tông thương phẩm.</p>
 
                      <p className="font-bold uppercase">ĐIỀU 7. BẤT KHẢ KHÁNG</p>
                      <p>- Sự kiện bất khả kháng là sự kiện xảy ra mang tính khách quan và nằm ngoài tầm kiểm soát của các bên như động đất, bão, lũ, lụt, lốc, sóng thần, lở đất; hỏa hoạn; chiến tranh hoặc có nguy cơ xảy ra chiến tranh,... và các thảm họa khác chưa lường hết được, sự thay đổi chính sách hoặc chỉ đạo của cơ quan có thẩm quyền.</p>
                      <p>- Việc một bên không hoàn thành nghĩa vụ của mình do sự kiện bất khả kháng sẽ không phải là cơ sở để bên kia chấm dứt hợp đồng. Tuy nhiên bên bị ảnh hưởng bởi sự kiện bất khả kháng có nghĩa vụ phải:</p>
                      <p>- Tiến hành các biện pháp ngăn ngừa hợp lý và các biện pháp thay thế cần thiết để hạn chế tối đa ảnh hưởng do sự kiện bất khả kháng gây ra.</p>
                      <p>- Thông báo ngay cho Bên A về sự kiện bất khả kháng gây ra trong vòng 7 ngày sau khi xảy ra sự kiện bất khả kháng và có xác nhận của cơ quan có thẩm quyền.</p>
                      <p className="mb-4">7.3. Trong trường hợp xảy ra sự kiện bất khả kháng, thời gian thực hiện hợp đồng sẽ được kéo dài bằng thời gian diễn ra sự kiện bất khả kháng mà Bên B chịu ảnh hưởng không thể thực hiện các nghĩa vụ theo hợp đồng của mình.</p>
 
                      <p className="font-bold uppercase">ĐIỀU 8. CÁC ĐIỀU KHOẢN KHÁC:</p>
                      <p>- Các công việc không có trong thiết kế và khối lượng trong dự toán mà do bên A yêu cầu làm thêm thì gọi là phát sinh, sẽ được hai bên bàn bạc và giải quyết trước khi thi công.</p>
                      <p>- Trong quá trình thi công, nếu bên A muốn thay đổi kích thước: Như cửa, diện tích phòng bên trong nhà, vị trí tường, v.v, thì phải thông báo hoặc điều chỉnh trực tiếp trong bản vẽ kỹ thuật trước khi thực hiện. Ngược lại nếu bên B đã thực hiện mà bên A mới thay đổi thì bên A sẽ chịu phần phát sinh do thay đổi của mình.</p>
                      <p className="mb-4">- Bên A tự bố trí giám sát để có trách nhiệm đôn đốc bàn bạc với bên B để công việc sớm hoàn thành và đạt chất lượng cao. Trong thời gian thi công, nếu có gì vướng mắc, hai bên A và B cùng nhau bàn bạc cách giải quyết.</p>
 
                      <p className="font-bold uppercase">ĐIỀU 9. BẢO HÀNH CÔNG TRÌNH:</p>
                      <p className="mb-4">Thời gian bảo hành phần thô công trình là {contractData.thoiGianBaoHanh} kể từ khi bàn giao với số tiền bảo hành công trình là {contractData.tienBaoHanh} đồng <span className="italic">({contractData.tienBaoHanhChu}).</span></p>
 
                      <p className="font-bold uppercase">ĐIỀU 10. ĐIỀU KHOẢN CHUNG:</p>
                      <p>- Hợp đồng này cũng như tất cả các tài liệu, thông tin liên quan đến hợp đồng sẽ được các bên quản lý theo quy định hiện hành của Nhà nước về bảo mật.</p>
                      <p>- Hai bên cam kết thực hiện tốt các điều khoản đã thoả thuận trong hợp đồng.</p>
                      <p>- Hợp đồng làm thành 02 bản bằng tiếng Việt có giá trị pháp lý như nhau, mỗi bên giữ 01 bản để thực hiện.</p>
                      <p className="mb-8">- Hợp đồng này có hiệu lực kể từ ngày các bên tham gia ký kết. Sau khi hai Bên hoàn thành toàn bộ quyền và nghĩa vụ của mình quy định trong Hợp đồng thì khi đó Hợp đồng mặc nhiên được thanh lý./.</p>

                      <div className="flex justify-between font-bold text-center px-10">
                        <div>
                          <p>ĐẠI DIỆN BÊN A</p>
                        </div>
                        <div>
                          <p>ĐẠI DIỆN BÊN B</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              {!showPreview && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 max-w-5xl mx-auto">
                {/* V/v Section */}
                {selectedContract.id !== 'contract-design' && (
                  <div className="md:col-span-2 space-y-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Về việc (V/v)</label>
                      <input name="veViec" value={contractData.veViec} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl" />
                    </div>
                  </div>
                )}

                {/* Party A */}
                <div className="space-y-4 bg-slate-50 p-4 sm:p-6 rounded-3xl border border-slate-100">
                  <h4 className="font-bold text-blue-600 border-b border-slate-300 pb-2 text-sm sm:text-base">Bên A (Chủ đầu tư)</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Chủ đầu tư</label>
                      <input name="benA" value={contractData.benA} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Địa chỉ</label>
                      <input name="diaChiA" value={contractData.diaChiA} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                    </div>
                    {selectedContract.id !== 'contract-design' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                           <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Số CCCD</label>
                            <input name="cccdA" value={contractData.cccdA} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                          </div>
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Ngày cấp</label>
                            <input type="text" placeholder="dd/mm/yyyy" name="ngayCapCCCDA" value={contractData.ngayCapCCCDA} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Nơi cấp</label>
                          <input name="noiCapCCCDA" value={contractData.noiCapCCCDA} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                      </>
                    )}
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Điện thoại</label>
                      <input name="dienThoaiA" value={contractData.dienThoaiA} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                    </div>
                  </div>
                </div>

                {/* Party B */}
                <div className="space-y-4 bg-slate-50 p-4 sm:p-6 rounded-3xl border border-slate-100">
                  <h4 className="font-bold text-blue-600 border-b border-slate-300 pb-2 text-sm sm:text-base">Bên B (Nhà thầu)</h4>
                  <div className="space-y-3">
                    {selectedContract.id === 'contract-design' ? (
                      <>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tên đơn vị</label>
                          <input name="benB" value={contractData.benB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Địa chỉ</label>
                          <input name="diaChiB" value={contractData.diaChiB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Người đại diện</label>
                            <input name="nguoiDaiDienB" value={contractData.nguoiDaiDienB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                          </div>
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Chức vụ</label>
                            <input name="chucVuB" value={contractData.chucVuB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Điện thoại</label>
                          <input name="dienThoaiB" value={contractData.dienThoaiB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Mã số thuế</label>
                          <input name="maSoThueB" value={contractData.maSoThueB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tên tổ chức/cá nhân</label>
                          <input name="benB" value={contractData.benB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Đơn vị tư vấn</label>
                          <input name="donViTuVan" value={contractData.donViTuVan} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Địa chỉ</label>
                          <input name="diaChiB" value={contractData.diaChiB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                           <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Số CCCD</label>
                            <input name="cccdB" value={contractData.cccdB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                          </div>
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Ngày cấp</label>
                            <input type="text" placeholder="dd/mm/yyyy" name="ngayCapCCCDB" value={contractData.ngayCapCCCDB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Nơi cấp</label>
                          <input name="noiCapCCCDB" value={contractData.noiCapCCCDB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Điện thoại</label>
                          <input name="dienThoaiB" value={contractData.dienThoaiB} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm" />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Contract Details */}
                <div className="md:col-span-2 space-y-4 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm">
                  <h4 className="font-bold text-blue-600 border-b border-slate-300 pb-2 text-sm sm:text-base">Chi tiết hợp đồng</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    {selectedContract.id === 'contract-design' && (
                      <div>
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Số hợp đồng</label>
                        <input name="soHopDong" value={contractData.soHopDong} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                      </div>
                    )}
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Công trình</label>
                      <input name="congTrinh" value={contractData.congTrinh} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Địa điểm xây dựng</label>
                      <input name="diaDiemXayDung" value={contractData.diaDiemXayDung} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Diện tích lô đất (m2)</label>
                      <input name="dienTichLoDat" value={contractData.dienTichLoDat} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Số tầng</label>
                      <input name="soTang" value={contractData.soTang} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tổng giá trị HĐ</label>
                      <input name="tongGiaTri" value={contractData.tongGiaTri} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Giá trị HĐ (chữ)</label>
                      <input name="tongGiaTriChu" value={contractData.tongGiaTriChu} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Ngày bắt đầu</label>
                      <input type="text" placeholder="dd/mm/yyyy" name="ngayBatDau" value={contractData.ngayBatDau} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Thời gian hoàn thành</label>
                      <input type="text" placeholder="dd/mm/yyyy" name="thoiGianHoanThanh" value={contractData.thoiGianHoanThanh} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
                    </div>
                    
                    {selectedContract.id === 'contract-design' && (
                      <>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tạm ứng (%)</label>
                          <input name="tamUngPhanTram" value={contractData.tamUngPhanTram} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" placeholder="Nhập % tạm ứng" />
                        </div>
                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Thời gian thực hiện (ngày)</label>
                          <input name="thoiGianThucHien" value={contractData.thoiGianThucHien} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm" placeholder="Nhập số ngày" />
                        </div>
                      </>
                    )}
                    
                    <div className="md:col-span-3 space-y-2 border-t border-slate-100 pt-4">
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">ĐIỀU 3: GIÁ TRỊ HỢP ĐỒNG</label>
                      <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
                        <table className="w-full min-w-[600px] border-collapse border border-slate-300 text-[10px] sm:text-xs md:text-sm">
                          <thead>
                            <tr className="bg-slate-100">
                              <th className="border border-slate-300 px-1 sm:px-2 py-1 w-8 sm:w-10">STT</th>
                              <th className="border border-slate-300 px-1 sm:px-2 py-1">Diễn giải</th>
                              <th className="border border-slate-300 px-1 sm:px-2 py-1 w-16 sm:w-20">ĐVT</th>
                              <th className="border border-slate-300 px-1 sm:px-2 py-1 w-20 sm:w-24">Diện tích</th>
                              <th className="border border-slate-300 px-1 sm:px-2 py-1 w-28 sm:w-32">Đơn giá</th>
                              <th className="border border-slate-300 px-1 sm:px-2 py-1 w-28 sm:w-32">Thành tiền</th>
                              <th className="border border-slate-300 px-1 sm:px-2 py-1 w-8 sm:w-10"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {contractData.dienTich.map((item, index) => (
                              <tr key={item.id}>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1 text-center">{index + 1}</td>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1">
                                  <input 
                                    value={item.name} 
                                    onChange={(e) => {
                                      const newDienTich = [...contractData.dienTich];
                                      newDienTich[index].name = e.target.value;
                                      setContractData(prev => ({ ...prev, dienTich: newDienTich }));
                                    }}
                                    className="w-full px-1 sm:px-2 py-1 bg-transparent border-none focus:ring-0 text-[10px] sm:text-xs md:text-sm"
                                    placeholder="Tên tầng"
                                  />
                                </td>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1">
                                  <input 
                                    value={item.unit} 
                                    onChange={(e) => {
                                      const newDienTich = [...contractData.dienTich];
                                      newDienTich[index].unit = e.target.value;
                                      setContractData(prev => ({ ...prev, dienTich: newDienTich }));
                                    }}
                                    className="w-full px-1 sm:px-2 py-1 bg-transparent border-none focus:ring-0 text-center text-[10px] sm:text-xs md:text-sm"
                                  />
                                </td>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1">
                                  <input 
                                    value={item.value} 
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      const newDienTich = [...contractData.dienTich];
                                      newDienTich[index].value = val;
                                      
                                      // Recalculate Thành tiền
                                      const area = parseFloat(val);
                                      const pricePerUnit = parseInt(newDienTich[index].pricePerUnit.replace(/\./g, ''));
                                      if (!isNaN(area) && !isNaN(pricePerUnit)) {
                                        const result = Math.round(area * pricePerUnit);
                                        newDienTich[index].price = result.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                      } else {
                                        newDienTich[index].price = '';
                                      }

                                      // Update totals
                                      let total = 0;
                                      newDienTich.forEach(dt => {
                                        const p = dt.price.replace(/\./g, '');
                                        if (p) total += parseInt(p, 10);
                                      });
                                      const newTotal = total > 0 ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") : '';
                                      const newTotalWords = total > 0 ? convertNumberToWords(total.toString()) + ' đồng chẵn' : '';

                                      setContractData(prev => {
                                        const newData = { 
                                          ...prev, 
                                          dienTich: newDienTich,
                                          tongGiaTri: newTotal,
                                          tongGiaTriChu: newTotalWords ? newTotalWords.charAt(0).toUpperCase() + newTotalWords.slice(1) : '',
                                          ...(selectedContract.id !== 'contract-design' ? {
                                            tongGiaTriNhanCong: newTotal,
                                            tongGiaTriNhanCongChu: newTotalWords ? newTotalWords.charAt(0).toUpperCase() + newTotalWords.slice(1) : ''
                                          } : {})
                                        };

                                        if (selectedContract.id === 'contract-design' && prev.tamUngPhanTram) {
                                          const percent = parseInt(prev.tamUngPhanTram) || 0;
                                          const totalRaw = total;
                                          const tamUng = Math.round(totalRaw * percent / 100);
                                          const conLai = totalRaw - tamUng;

                                          const formattedTamUng = tamUng.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                          const formattedConLai = conLai.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

                                          const newTerms = [...prev.paymentTerms];
                                          if (newTerms.length >= 2) {
                                            newTerms[0].amount = formattedTamUng;
                                            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
                                            newTerms[1].amount = formattedConLai;
                                            newTerms[1].detail = `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`;
                                          } else if (newTerms.length === 1) {
                                            newTerms[0].amount = formattedTamUng;
                                            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
                                            newTerms.push({ id: Date.now(), detail: `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`, amount: formattedConLai });
                                          }
                                          newData.paymentTerms = newTerms;
                                        }
                                        return newData;
                                      });
                                    }}
                                    className="w-full px-1 sm:px-2 py-1 bg-transparent border-none focus:ring-0 text-right text-[10px] sm:text-xs md:text-sm"
                                  />
                                </td>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1">
                                  <input 
                                    value={item.pricePerUnit} 
                                    onChange={(e) => {
                                      const rawValue = e.target.value.replace(/\D/g, '');
                                      const formattedPrice = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                      const newDienTich = [...contractData.dienTich];
                                      newDienTich[index].pricePerUnit = formattedPrice;
                                      
                                      // Recalculate Thành tiền
                                      const area = parseFloat(newDienTich[index].value);
                                      const pricePerUnit = parseInt(rawValue);
                                      if (!isNaN(area) && !isNaN(pricePerUnit)) {
                                        const result = Math.round(area * pricePerUnit);
                                        newDienTich[index].price = result.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                      } else {
                                        newDienTich[index].price = '';
                                      }

                                      // Update totals
                                      let total = 0;
                                      newDienTich.forEach(dt => {
                                        const p = dt.price.replace(/\./g, '');
                                        if (p) total += parseInt(p, 10);
                                      });
                                      const newTotal = total > 0 ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") : '';
                                      const newTotalWords = total > 0 ? convertNumberToWords(total.toString()) + ' đồng chẵn' : '';

                                      setContractData(prev => {
                                        const newData = { 
                                          ...prev, 
                                          dienTich: newDienTich,
                                          tongGiaTri: newTotal,
                                          tongGiaTriChu: newTotalWords ? newTotalWords.charAt(0).toUpperCase() + newTotalWords.slice(1) : '',
                                          ...(selectedContract.id !== 'contract-design' ? {
                                            tongGiaTriNhanCong: newTotal,
                                            tongGiaTriNhanCongChu: newTotalWords ? newTotalWords.charAt(0).toUpperCase() + newTotalWords.slice(1) : ''
                                          } : {})
                                        };

                                        if (selectedContract.id === 'contract-design' && prev.tamUngPhanTram) {
                                          const percent = parseInt(prev.tamUngPhanTram) || 0;
                                          const totalRaw = total;
                                          const tamUng = Math.round(totalRaw * percent / 100);
                                          const conLai = totalRaw - tamUng;

                                          const formattedTamUng = tamUng.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                          const formattedConLai = conLai.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

                                          const newTerms = [...prev.paymentTerms];
                                          if (newTerms.length >= 2) {
                                            newTerms[0].amount = formattedTamUng;
                                            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
                                            newTerms[1].amount = formattedConLai;
                                            newTerms[1].detail = `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`;
                                          } else if (newTerms.length === 1) {
                                            newTerms[0].amount = formattedTamUng;
                                            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
                                            newTerms.push({ id: Date.now(), detail: `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`, amount: formattedConLai });
                                          }
                                          newData.paymentTerms = newTerms;
                                        }
                                        return newData;
                                      });
                                    }}
                                    className="w-full px-1 sm:px-2 py-1 bg-transparent border-none focus:ring-0 text-right text-[10px] sm:text-xs md:text-sm"
                                  />
                                </td>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1 text-right font-bold text-[10px] sm:text-xs md:text-sm">
                                  {item.price}
                                </td>
                                <td className="border border-slate-300 px-1 sm:px-2 py-1 text-center">
                                  {contractData.dienTich.length > 1 && (
                                    <button onClick={() => {
                                      setContractData(prev => {
                                        const newDienTich = prev.dienTich.filter((_, i) => i !== index);
                                        let total = 0;
                                        newDienTich.forEach(dt => {
                                          const p = dt.price.replace(/\./g, '');
                                          if (p) total += parseInt(p, 10);
                                        });
                                        const newTotal = total > 0 ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") : '';
                                        const newTotalWords = total > 0 ? convertNumberToWords(total.toString()) + ' đồng chẵn' : '';
                                        
                                        const newData = { 
                                          ...prev, 
                                          dienTich: newDienTich,
                                          tongGiaTri: newTotal,
                                          tongGiaTriChu: newTotalWords ? newTotalWords.charAt(0).toUpperCase() + newTotalWords.slice(1) : '',
                                          ...(selectedContract.id !== 'contract-design' ? {
                                            tongGiaTriNhanCong: newTotal,
                                            tongGiaTriNhanCongChu: newTotalWords ? newTotalWords.charAt(0).toUpperCase() + newTotalWords.slice(1) : ''
                                          } : {})
                                        };

                                        if (selectedContract.id === 'contract-design' && prev.tamUngPhanTram) {
                                          const percent = parseInt(prev.tamUngPhanTram) || 0;
                                          const totalRaw = total;
                                          const tamUng = Math.round(totalRaw * percent / 100);
                                          const conLai = totalRaw - tamUng;

                                          const formattedTamUng = tamUng.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                          const formattedConLai = conLai.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

                                          const newTerms = [...prev.paymentTerms];
                                          if (newTerms.length >= 2) {
                                            newTerms[0].amount = formattedTamUng;
                                            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
                                            newTerms[1].amount = formattedConLai;
                                            newTerms[1].detail = `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`;
                                          } else if (newTerms.length === 1) {
                                            newTerms[0].amount = formattedTamUng;
                                            newTerms[0].detail = `Sau khi 2 bên thống nhất phương án, ký hợp đồng tạm ứng (${percent}%)`;
                                            newTerms.push({ id: Date.now(), detail: `Sau khi 2 bên thống nhất và giao hồ sơ thiết kế, thanh toán phần còn lại`, amount: formattedConLai });
                                          }
                                          newData.paymentTerms = newTerms;
                                        }
                                        return newData;
                                      });
                                    }} className="text-red-500 hover:text-red-700">×</button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="bg-slate-50 font-bold text-[10px] sm:text-xs md:text-sm">
                              <td colSpan={5} className="border border-slate-300 px-1 sm:px-2 py-1 text-right uppercase">Tổng cộng</td>
                              <td className="border border-slate-300 px-1 sm:px-2 py-1 text-right text-blue-600 font-bold">{contractData.tongGiaTri}</td>
                              <td className="border border-slate-300 px-1 sm:px-2 py-1"></td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                      <button 
                        onClick={() => setContractData(prev => ({
                          ...prev, 
                          dienTich: [...prev.dienTich, { id: Date.now(), name: '', unit: 'm2', value: '', pricePerUnit: '', price: '' }]
                        }))} 
                        className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-all text-xs sm:text-sm font-bold shadow-sm w-fit"
                      >
                        <span className="text-base sm:text-lg">+</span> Thêm dòng
                      </button>
                    </div>

                    {selectedContract.id !== 'contract-design' && (
                      <>
                        <div className="md:col-span-3">
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Công thức tính tổng diện tích</label>
                          <input name="congThucTinhTong" value={contractData.congThucTinhTong} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" placeholder="(1)+(2)+(3)..." />
                        </div>

                        <div>
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tổng giá trị nhân công</label>
                          <input name="tongGiaTriNhanCong" value={contractData.tongGiaTriNhanCong} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tổng giá trị nhân công (chữ)</label>
                          <input name="tongGiaTriNhanCongChu" value={contractData.tongGiaTriNhanCongChu} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" />
                        </div>

                        <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Thời gian bảo hành</label>
                            <input name="thoiGianBaoHanh" value={contractData.thoiGianBaoHanh} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" />
                          </div>
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tiền bảo hành</label>
                            <input name="tienBaoHanh" value={contractData.tienBaoHanh} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" />
                          </div>
                          <div>
                            <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase block mb-1">Tiền bảo hành (chữ)</label>
                            <input name="tienBaoHanhChu" value={contractData.tienBaoHanhChu} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="md:col-span-3 space-y-2 border-t border-slate-100 pt-4">
                      <label className="text-[10px] sm:text-xs font-bold text-blue-600 uppercase block mb-1">ĐIỀU 4.1: PHƯƠNG THỨC TẠM ỨNG, THANH TOÁN</label>
                      {contractData.paymentTerms.map((term, index) => (
                        <div key={term.id} className="flex flex-col sm:flex-row gap-2">
                          <input 
                            value={term.detail} 
                            onChange={(e) => {
                              const newTerms = [...contractData.paymentTerms];
                              newTerms[index].detail = e.target.value;
                              setContractData(prev => ({ ...prev, paymentTerms: newTerms }));
                            }}
                            className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm"
                            placeholder={`Nội dung đợt ${index + 1}`}
                          />
                          <div className="flex gap-2">
                            <input 
                              value={term.amount} 
                              onChange={(e) => {
                                const rawValue = e.target.value.replace(/\D/g, '');
                                if (/^\d*$/.test(rawValue)) {
                                  const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                                  const newTerms = [...contractData.paymentTerms];
                                  newTerms[index].amount = formattedValue;
                                  setContractData(prev => ({ ...prev, paymentTerms: newTerms }));
                                }
                              }}
                              className="flex-1 sm:w-40 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm"
                              placeholder="Số tiền (VNĐ)"
                            />
                            {contractData.paymentTerms.length > 1 && (
                              <button onClick={() => {
                                setContractData(prev => ({ ...prev, paymentTerms: prev.paymentTerms.filter((_, i) => i !== index) }));
                              }} className="px-3 py-1.5 sm:py-2 bg-red-100 text-red-600 rounded-xl text-xs sm:text-sm">Xóa</button>
                            )}
                          </div>
                        </div>
                      ))}
                      <button 
                        onClick={() => setContractData(prev => ({ 
                          ...prev, 
                          paymentTerms: [...prev.paymentTerms, { id: Date.now(), detail: '', amount: '' }] 
                        }))} 
                        className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-all text-xs sm:text-sm font-bold shadow-sm w-fit"
                      >
                        <span className="text-base sm:text-lg">+</span> Thêm đợt
                      </button>
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-[10px] sm:text-xs font-bold text-blue-600 uppercase block mb-1">ĐIỀU 4.2: HÌNH THỨC THANH TOÁN</label>
                      <textarea name="hinhThucThanhToan" value={contractData.hinhThucThanhToan} onChange={handleInputChange} rows={3} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm" />
                    </div>

                    {selectedContract.id === 'contract-design' && (
                      <>
                        <div className="md:col-span-3">
                          <label className="text-[10px] sm:text-xs font-bold text-blue-600 uppercase block mb-1">ĐIỀU 6: TRANH CHẤP VÀ GIẢI QUYẾT TRANH CHẤP</label>
                          <textarea name="dieu6Content" value={contractData.dieu6Content} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl min-h-[100px] text-xs sm:text-sm" />
                        </div>
                        <div className="md:col-span-3">
                          <label className="text-[10px] sm:text-xs font-bold text-blue-600 uppercase block mb-1">ĐIỀU 7: BẤT KHẢ KHÁNG</label>
                          <textarea name="dieu7Content" value={contractData.dieu7Content} onChange={handleInputChange} className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-300 rounded-xl min-h-[150px] text-xs sm:text-sm" />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              )}
            </div>

            <div className="p-4 sm:p-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50">
              <p className="text-[10px] sm:text-xs text-slate-400 italic text-center sm:text-left">
                * Dữ liệu được tự động điền vào mẫu hợp đồng chuẩn năm 2026.
              </p>
              <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3 w-full sm:w-auto">
                <button 
                  onClick={() => setSelectedContract(null)} 
                  className="px-4 sm:px-6 py-2 sm:py-2.5 text-slate-500 font-bold hover:bg-white rounded-xl transition-all text-xs sm:text-sm border border-transparent hover:border-slate-200"
                >
                  Đóng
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
                      Sửa
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                      Xem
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
