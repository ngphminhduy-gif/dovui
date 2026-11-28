import { PresentationState, Round2Item, Round3Question } from '../types/quiz';

export const DEFAULT_ROUND2_ITEMS: Round2Item[] = [
  {
    id: 'r2-3',
    number: 3,
    answers: [
      'Sau 3 ngày Chúa Giê-xu sống lại',
      'Giô-na ở trong bụng cá 3 ngày đêm',
      'Phi-e-rơ chối Chúa 3 lần',
    ],
  },
  {
    id: 'r2-5',
    number: 5,
    answers: ['5 ổ bánh trong phép lạ Chúa hóa bánh cho 5000 người ăn'],
  },
  {
    id: 'r2-6',
    number: 6,
    answers: ['Đức Chúa Trời dựng nên trời đất trong 6 ngày'],
  },
  {
    id: 'r2-7',
    number: 7,
    answers: [
      'Đức Chúa Trời tạo dựng trời đất trong 6 ngày và nghỉ ngày thứ 7',
      'Nô-ê được báo trước 7 ngày trước khi nước lụt đến',
      'Nô-ê sai chim bồ câu ra khỏi tàu, đợi thêm 7 ngày rồi lại thả ra',
      'Giô-sép giải mộng Pha-ra-ôn về 7 năm được mùa và 7 năm đói kém',
      'Dân Y-sơ-ra-ên đi vòng quanh thành Giê-ri-cô 7 ngày',
      'Ngày thứ 7, dân Y-sơ-ra-ên đi vòng quanh thành Giê-ri-cô 7 lần',
      'Na-a-man tắm dưới sông Giô-đanh 7 lần và được sạch bệnh phung',
      'Ê-li sai đầy tớ nhìn về phía biển 7 lần khi cầu xin mưa',
      'Chúa Giê-xu dạy Phi-e-rơ phải tha thứ không phải đến 7 lần mà đến 70 lần 7',
    ],
  },
  {
    id: 'r2-8',
    number: 8,
    answers: ['8 người trong gia đình Nô-ê vào tàu'],
  },
  {
    id: 'r2-10',
    number: 10,
    answers: [
      '10 Điều răn',
      '10 tai vạ giáng xuống Ai Cập',
      '10 người phung',
    ],
  },
  {
    id: 'r2-12',
    number: 12,
    answers: ['12 sứ đồ', '12 giỏ bánh dư'],
  },
  {
    id: 'r2-30',
    number: 30,
    answers: ['Giu-đa nhận 30 miếng bạc để phản bội Chúa Giê-xu'],
  },
  {
    id: 'r2-40',
    number: 40,
    answers: [
      'Mưa tuôn xuống đất thời Nô-ê 40 ngày đêm',
      'Môi-se ở trên núi Si-na-i 40 ngày đêm',
      'Môi-se cầu thay cho dân Y-sơ-ra-ên 40 ngày đêm',
      'Các thám tử do thám xứ Ca-na-an 40 ngày',
      'Dân Y-sơ-ra-ên lang thang trong đồng vắng 40 năm',
      'Đa-vít nghe lời thách thức của Gô-li-át 40 ngày',
      'Ê-li đi 40 ngày đêm đến núi Hô-rếp',
      'Chúa Giê-xu kiêng ăn trong đồng vắng 40 ngày đêm',
      'Chúa Giê-xu ở với các môn đồ 40 ngày sau khi sống lại trước khi thăng thiên',
    ],
  },
  {
    id: 'r2-99',
    number: 99,
    answers: ['Người chăn chiên bỏ 99 con chiên để đi tìm một con bị lạc'],
  },
];

export const DEFAULT_ROUND3_QUESTIONS: Round3Question[] = [
  {
    id: 'r3-1',
    image: '/assets/aistudio/hinh1_4eb34d75.jpg',
    hint: '',
    answer: 'Giô-na bị cá lớn nuốt',
    reference: 'Giô-na 1–2',
    testament: 'Cựu Ước',
  },
  {
    id: 'r3-2',
    image: '/assets/aistudio/hinh2_1627b03b.jpg',
    hint: '',
    answer: 'Chúa Giê-xu hóa bánh và cá cho năm ngàn người ăn',
    reference: 'Giăng 6:1–14',
    testament: 'Tân Ước',
  },
  {
    id: 'r3-3',
    image: '/assets/aistudio/hinh3_3250c6dc.jpg',
    hint: 'Một con đường khô ráo xuất hiện giữa biển, dân sự đi qua trên đất khô.',
    answer: 'Môi-se rẽ Biển Đỏ',
    reference: 'Xuất Ê-díp-tô Ký 14',
    testament: 'Cựu Ước',
  },
  {
    id: 'r3-4',
    image: '/assets/aistudio/hinh4_0c7b0b2a.jpg',
    hint: 'Một chàng trai trẻ đối đầu với một chiến binh khổng lồ chỉ bằng một chiếc trành ném đá.',
    answer: 'Đa-vít đánh bại Gô-li-át',
    reference: 'I Sa-mu-ên 17',
    testament: 'Cựu Ước',
  },
  {
    id: 'r3-5',
    image: '/assets/aistudio/hinh5_b8b57826.jpg',
    hint: 'Một người đàn ông dùng sức mạnh đẩy đổ hai cây trụ của một ngôi nhà lớn.',
    answer: 'Sam-sôn phá đổ đền thờ người Phi-li-tin',
    reference: 'Các Quan Xét 16',
    testament: 'Cựu Ước',
  },
  {
    id: 'r3-6',
    image: '/assets/aistudio/hinh6_e72975eb.jpg',
    hint: 'Một người thấp bé trèo lên cây để nhìn thấy Chúa Giê-xu.',
    answer: 'Xa-chê trèo lên cây sung',
    reference: 'Lu-ca 19:1–10',
    testament: 'Tân Ước',
  },
  {
    id: 'r3-7',
    image: '/assets/aistudio/hinh7_ea4fa02d.jpg',
    hint: 'Một công trình cao lớn được xây dựng, nhưng mọi người bỗng nói những ngôn ngữ khác nhau.',
    answer: 'Tháp Ba-bên',
    reference: 'Sáng Thế Ký 11:1–9',
    testament: 'Cựu Ước',
  },
  {
    id: 'r3-8',
    image: '/assets/aistudio/hinh8_f2bff719.jpg',
    hint: 'Một người bước đi trên mặt nước giữa biển hồ đang có sóng gió.',
    answer: 'Chúa Giê-xu đi trên mặt biển',
    reference: 'Ma-thi-ơ 14:22–33',
    testament: 'Tân Ước',
  },
];

export const DEFAULT_PRESENTATION_STATE: PresentationState = {
  activeRound: 'idle',
  round2Index: 0,
  round2RevealedIndices: [],
  round3Index: 0,
  round3RevealStep: 0,
};

export const ORB_PALETTES = [
  { bg: 'from-amber-300 to-orange-500', text: 'text-slate-900', pill: 'bg-amber-300 text-slate-900' },
  { bg: 'from-sky-300 to-blue-500', text: 'text-white', pill: 'bg-sky-500 text-white' },
  { bg: 'from-emerald-300 to-green-500', text: 'text-slate-900', pill: 'bg-emerald-400 text-slate-900' },
  { bg: 'from-pink-300 to-rose-500', text: 'text-white', pill: 'bg-rose-500 text-white' },
  { bg: 'from-violet-300 to-purple-600', text: 'text-white', pill: 'bg-violet-500 text-white' },
  { bg: 'from-yellow-300 to-amber-500', text: 'text-slate-900', pill: 'bg-yellow-300 text-slate-900' },
  { bg: 'from-cyan-300 to-teal-500', text: 'text-slate-900', pill: 'bg-teal-400 text-slate-900' },
  { bg: 'from-fuchsia-300 to-pink-600', text: 'text-white', pill: 'bg-pink-500 text-white' },
];
