
export type KokuCategory = 'Unit Beruniform' | 'Kelab dan Persatuan' | 'Sukan dan Permainan';

export interface KokuUnit {
  id: string;
  name: string;
  category: KokuCategory;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  unitIds: string[]; // List of unit IDs this student belongs to
}

export interface Teacher {
  id: string;
  name: string;
}

export interface AttendanceRecord {
  id: string;
  unitId: string;
  category: KokuCategory;
  meetingNo: number;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  topic: string; // New field: Topik/Tajuk
  objective: string; // New field: Objektif
  presentStudents: string[]; // IDs of present students
  report: string;
  images: string[]; // Base64 images
  reportingTeachers: string[]; // IDs of teachers
  timestamp: number;
}
