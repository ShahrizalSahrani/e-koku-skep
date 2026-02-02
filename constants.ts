
import { KokuCategory, KokuUnit, Student, Teacher } from './types';

export const CATEGORIES: KokuCategory[] = [
  'Unit Beruniform',
  'Kelab dan Persatuan',
  'Sukan dan Permainan'
];

export const UNITS: KokuUnit[] = [
  // Unit Beruniform
  { id: 'u1', name: 'Pengakap Kanak-kanak', category: 'Unit Beruniform' },
  { id: 'u2', name: 'Bulan Sabit Merah Malaysia', category: 'Unit Beruniform' },
  // Kelab & Persatuan
  { id: 'k1', name: 'Kelab Cegah Jenayah', category: 'Kelab dan Persatuan' },
  { id: 'k2', name: 'Kelab Pencinta Alam Sekitar', category: 'Kelab dan Persatuan' },
  // Sukan & Permainan
  { id: 's1', name: 'Kelab Bola Baling', category: 'Sukan dan Permainan' },
  { id: 's2', name: 'Kelab Catur', category: 'Sukan dan Permainan' },
];

export const MOCK_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Sabariah binti Mohamad' },
  { id: 't2', name: 'Tania Marissa Lee' },
  { id: 't3', name: 'Lily anak Lani' },
  { id: 't4', name: 'Goretti anak Sameh' },
  { id: 't6', name: 'Ainun Najihah binti Muhamad Masri' },
  { id: 't7', name: 'Gerald anak Mual' },
  { id: 't8', name: 'Nor Azlina binti Haron' },
  { id: 't9', name: 'Shahrizal bin Sahrani' },
  { id: 't10', name: 'Patriccia anak Jalak' },
  { id: 't11', name: 'Aida Raihana binti Zulkispili' },
  { id: 't12', name: 'Amirah binti Suhadat' },
  { id: 't13', name: 'Evarina anak Griffin' },
  { id: 't14', name: 'Anisah Ain binti Suhadat' },
];

export const MOCK_STUDENTS: Student[] = [
  // TAHUN 4
  { id: 's1', name: 'ADRIELLA ERENNA ANAK TRABIS', class: 'Tahun 4', unitIds: ['k2', 's2', 'u1'] },
  { id: 's2', name: 'CHERYL BELLA ANAK MARK', class: 'Tahun 4', unitIds: ['k1', 's2', 'u2'] },
  { id: 's3', name: 'CHRISSTINIE EMBUT ANAK JAWING', class: 'Tahun 4', unitIds: ['k2', 's2', 'u2'] },
  { id: 's4', name: 'DANNY HAREEZ BIN ROY HANAFIE', class: 'Tahun 4', unitIds: ['k2', 's1', 'u1'] },
  { id: 's5', name: 'IRRISA BELLA BINTI ABDULLAH', class: 'Tahun 4', unitIds: ['k1', 's1', 'u1'] },
  { id: 's6', name: 'MATHILDA CHANTEK ANAK JEREMY', class: 'Tahun 4', unitIds: ['k2', 's1', 'u1'] },
  { id: 's7', name: 'PUTRI QUSYAIRA ALYA BINTI ZAMRI', class: 'Tahun 4', unitIds: ['k1', 's1', 'u2'] },
  { id: 's8', name: 'SHERREN LIEUNIEY ANAK FALLEN MIXSTIL', class: 'Tahun 4', unitIds: ['k1', 's1', 'u1'] },
  { id: 's9', name: 'SYLVESTER NATAL ANAK CASILIARENNY', class: 'Tahun 4', unitIds: ['k1', 's2', 'u2'] },

  // TAHUN 5
  { id: 's10', name: 'AYDEN NYAYANG ANAK KELLY', class: 'Tahun 5', unitIds: ['k1', 's1', 'u1'] },
  { id: 's11', name: 'BREANNA MOLLY ANAK BILLY KUNEK', class: 'Tahun 5', unitIds: ['k2', 's1', 'u1'] },
  { id: 's12', name: 'EALLISTER JUNTANG ANAK FREDRICT', class: 'Tahun 5', unitIds: ['k2', 's1', 'u2'] },
  { id: 's13', name: 'EDEN ESTRELLA NOEL ANAK GAWAI', class: 'Tahun 5', unitIds: ['k2', 's2', 'u2'] },
  { id: 's14', name: 'FIYANA JANIELLE ANAK JEFFERY CHANGGAN', class: 'Tahun 5', unitIds: ['k1', 's2', 'u2'] },
  { id: 's15', name: 'REACHMOON JEMUT ANAK RICKY', class: 'Tahun 5', unitIds: ['k2', 's2', 'u2'] },
  { id: 's16', name: 'EKLYSSIA DORINTA ANAK RICKY', class: 'Tahun 5', unitIds: ['k1', 's2', 'u2'] },
  { id: 's17', name: 'NICODEMUS LAING NICHOLAS DING', class: 'Tahun 5', unitIds: ['k1', 's2', 'u1'] },

  // TAHUN 6
  { id: 's18', name: 'AREANNA ZARRA BINTI ROY HANAFIE', class: 'Tahun 6', unitIds: ['k2', 's1', 'u1'] },
  { id: 's19', name: 'BRADLEY ABIGAIL ANAK STEVEN', class: 'Tahun 6', unitIds: ['k2', 's2', 'u1'] },
  { id: 's20', name: 'CEROMIZA ANAK PETROS', class: 'Tahun 6', unitIds: ['k1', 's1', 'u1'] },
  { id: 's21', name: 'KHEAVYNIEA DYNDELEON UNYAN ANAK MUSA', class: 'Tahun 6', unitIds: ['k1', 's2', 'u2'] },
  { id: 's22', name: 'VANESSA KIMBLEY ANAK RUSTER', class: 'Tahun 6', unitIds: ['k2', 's1', 'u2'] },
];
