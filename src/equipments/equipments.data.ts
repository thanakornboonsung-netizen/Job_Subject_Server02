export type Equipment = {
  id: number;
  name: string;
  type: 'camera' | 'laptop' | 'sensor' | 'projector';
  status: 'available' | 'borrowed' | 'repair';
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  {
    id: 1,
    name: 'กล้อง DSLR Canon',
    type: 'camera',
    status: 'available',
    pricePerDay: 500,
    year: 2566,
  },
  {
    id: 2,
    name: 'โน้ตบุ๊ก Dell Latitude',
    type: 'laptop',
    status: 'borrowed',
    pricePerDay: 800,
    year: 2567,
  },
  {
    id: 3,
    name: 'เซ็นเซอร์อุณหภูมิ',
    type: 'sensor',
    status: 'available',
    pricePerDay: 200,
    year: 2565,
  },
  {
    id: 4,
    name: 'โปรเจคเตอร์ Epson',
    type: 'projector',
    status: 'repair',
    pricePerDay: 700,
    year: 2564,
  },
  {
    id: 5,
    name: 'กล้องวิดีโอ Sony',
    type: 'camera',
    status: 'available',
    pricePerDay: 900,
    year: 2568,
  },
  {
    id: 6,
    name: 'โน้ตบุ๊ก Lenovo ThinkPad',
    type: 'laptop',
    status: 'available',
    pricePerDay: 750,
    year: 2566,
  },
  {
    id: 7,
    name: 'เซ็นเซอร์ความชื้น',
    type: 'sensor',
    status: 'borrowed',
    pricePerDay: 180,
    year: 2567,
  },
  {
    id: 8,
    name: 'โปรเจคเตอร์ BenQ',
    type: 'projector',
    status: 'available',
    pricePerDay: 650,
    year: 2565,
  },
  {
    id: 9,
    name: 'กล้องไมโครสโคป',
    type: 'camera',
    status: 'repair',
    pricePerDay: 450,
    year: 2563,
  },
  {
    id: 10,
    name: 'โน้ตบุ๊ก MacBook Air',
    type: 'laptop',
    status: 'available',
    pricePerDay: 1000,
    year: 2569,
  },
];
