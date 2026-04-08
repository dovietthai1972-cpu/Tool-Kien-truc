import { Project, SiteLog } from './types';

export const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'Tòa nhà Skyline',
    location: 'Quận 1, TP.HCM',
    status: 'In Progress',
    progress: 65,
    budget: 1200000,
    spent: 780000,
    startDate: '2025-01-15',
    endDate: '2026-06-30',
  },
  {
    id: '2',
    name: 'Biệt thự Green Valley',
    location: 'Thảo Điền, Quận 2',
    status: 'Planning',
    progress: 15,
    budget: 450000,
    spent: 25000,
    startDate: '2025-05-01',
    endDate: '2026-02-15',
  },
  {
    id: '3',
    name: 'Cầu Riverfront',
    location: 'Quận 7, TP.HCM',
    status: 'On Hold',
    progress: 40,
    budget: 3500000,
    spent: 1400000,
    startDate: '2024-11-10',
    endDate: '2026-12-20',
  },
  {
    id: '4',
    name: 'Cải tạo Trung tâm Thương mại',
    location: 'Quận 3, TP.HCM',
    status: 'Completed',
    progress: 100,
    budget: 200000,
    spent: 195000,
    startDate: '2024-06-01',
    endDate: '2025-02-28',
  },
];

export const MOCK_LOGS: SiteLog[] = [
  {
    id: 'l1',
    projectId: '1',
    date: '2026-03-28',
    author: 'Nguyễn Văn A',
    content: 'Hoàn thành đổ bê tông sàn tầng 15. Chất lượng bê tông đã được kiểm định. Thời tiết tạnh ráo.',
    weather: 'Nắng',
    photos: ['https://picsum.photos/seed/site1/400/300', 'https://picsum.photos/seed/site2/400/300'],
  },
  {
    id: 'l2',
    projectId: '1',
    date: '2026-03-27',
    author: 'Trần Thị B',
    content: 'Kiểm tra cốt thép tầng 16. Cần điều chỉnh nhẹ tại cột C4.',
    weather: 'Nhiều mây',
    photos: ['https://picsum.photos/seed/site3/400/300'],
  },
];
