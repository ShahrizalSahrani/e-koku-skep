
import React, { useState } from 'react';
import { AttendanceRecord } from '../types';
import { UNITS, MOCK_STUDENTS } from '../constants';
import { Calendar, MapPin, Users, FileText, Trash2, BookOpen, Target, Edit3, AlertCircle, X } from 'lucide-react';

interface HistoryViewProps {
  records: AttendanceRecord[];
  onDelete: (id: string) => void;
  onEdit: (record: AttendanceRecord) => void;
}

type SortOption = 'date-desc' | 'date-asc' | 'unit-asc';

const HistoryView: React.FC<HistoryViewProps> = ({ records, onDelete, onEdit }) => {
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [recordToDelete, setRecordToDelete] = useState<AttendanceRecord | null>(null);

  const confirmDelete = (record: AttendanceRecord) => {
    setRecordToDelete(record);
  };

  const executeDelete = () => {
    if (recordToDelete) {
      onDelete(recordToDelete.id);
      setRecordToDelete(null);
    }
  };

  const sortedRecords = [...records].sort((a, b) => {
    if (sortBy === 'date-desc') return b.timestamp - a.timestamp;
    if (sortBy === 'date-asc') return a.timestamp - b.timestamp;
    if (sortBy === 'unit-asc') {
      const nameA = UNITS.find(u => u.id === a.unitId)?.name || '';
      const nameB = UNITS.find(u => u.id === b.unitId)?.name || '';
      return nameA.localeCompare(nameB);
    }
    return 0;
  });

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
        <div className="bg-slate-50 p-6 rounded-full border border-slate-100 shadow-inner">
          <FileText size={48} className="opacity-20" />
        </div>
        <p className="font-bold text-sm text-center text-slate-500">Tiada rekod buat masa ini.<br/><span className="font-medium text-slate-400">Sila mula melapor di tab 'Lapor Baru'.</span></p>
      </div>
    );
  }

  const deleteTargetUnit = recordToDelete ? UNITS.find(u => u.id === recordToDelete.unitId) : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      
      {/* Custom Delete Confirmation Modal */}
      {recordToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-2">
                <AlertCircle size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-800">Padam Rekod Sesi?</h3>
                <p className="text-slate-500 text-sm leading-relaxed px-2">
                  Anda akan memadam rekod <span className="font-bold text-slate-700">{deleteTargetUnit?.name}</span> bertarikh <span className="font-bold text-slate-700">{new Date(recordToDelete.date).toLocaleDateString('ms-MY')}</span> secara kekal.
                </p>
              </div>
            </div>
            <div className="flex flex-col p-4 gap-2 bg-slate-50">
              <button 
                onClick={executeDelete}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-black shadow-lg shadow-red-100 active:scale-95 transition-transform"
              >
                YA, PADAM SEKARANG
              </button>
              <button 
                onClick={() => setRecordToDelete(null)}
                className="w-full py-4 bg-white text-slate-600 rounded-2xl font-bold border-2 border-slate-200 active:scale-95 transition-transform"
              >
                BATAL
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Rekod Pelaporan</h2>
          <p className="text-slate-500 text-xs font-medium">Senarai aktiviti yang telah didaftarkan dalam memori telefon.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white border-2 border-slate-100 p-1 rounded-xl self-start shadow-sm">
           <span className="text-[10px] font-black text-slate-400 uppercase px-2">Susun:</span>
           <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="text-xs font-bold text-blue-600 bg-transparent focus:outline-none cursor-pointer pr-2"
           >
             <option value="date-desc">Terbaru</option>
             <option value="date-asc">Terlama</option>
             <option value="unit-asc">Unit A-Z</option>
           </select>
        </div>
      </div>

      <div className="space-y-4 pb-24">
        {sortedRecords.map(record => {
          const unit = UNITS.find(u => u.id === record.unitId);
          const unitStudentsCount = MOCK_STUDENTS.filter(s => s.unitIds.includes(record.unitId)).length;
          const percentage = unitStudentsCount > 0 
            ? Math.round((record.presentStudents.length / unitStudentsCount) * 100) 
            : 0;
          
          return (
            <div key={record.id} className="relative bg-white rounded-3xl border-2 border-slate-100 p-5 space-y-4 hover:border-blue-200 transition-all shadow-sm active:shadow-md">
              
              {/* Toolbar Aksi Utama */}
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => onEdit(record)}
                  className="p-4 bg-blue-50 text-blue-600 rounded-2xl transition-all shadow-sm active:scale-90 flex items-center justify-center border border-blue-100"
                  aria-label="Kemaskini Rekod"
                >
                  <Edit3 size={20} />
                </button>
                <button 
                  onClick={() => confirmDelete(record)}
                  className="p-4 bg-red-50 text-red-600 rounded-2xl transition-all shadow-sm active:scale-90 flex items-center justify-center border border-red-100"
                  aria-label="Padam Rekod"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="pr-28">
                <div className="space-y-1.5">
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                    record.category === 'Unit Beruniform' ? 'bg-blue-100 text-blue-700' :
                    record.category === 'Kelab dan Persatuan' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {record.category}
                  </span>
                  <h3 className="font-black text-lg text-slate-800 leading-tight">{unit?.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">Bil. {record.meetingNo}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <Calendar size={14} className="text-slate-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Tarikh</span>
                    <span className="text-xs font-bold text-slate-800">
                      {new Date(record.date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <Users size={14} className="text-slate-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Hadir</span>
                    <span className="text-xs font-bold text-slate-800">{record.presentStudents.length} / {unitStudentsCount} ({percentage}%)</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 space-y-2">
                <div className="flex items-start gap-2">
                  <BookOpen size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs font-bold text-slate-700 line-clamp-1">{record.topic || 'Tiada Topik'}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Target size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] font-medium text-slate-500 line-clamp-1 italic">{record.objective || 'Tiada Objektif'}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                 <div className="flex -space-x-2">
                    {record.images.length > 0 ? record.images.slice(0, 3).map((img, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-slate-200 shadow-sm ring-1 ring-slate-100">
                        <img src={img} className="w-full h-full object-cover" alt="Activity" />
                      </div>
                    )) : (
                      <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center ring-1 ring-slate-100">
                        <FileText size={12} className="text-slate-300" />
                      </div>
                    )}
                 </div>
                 <div className="flex items-center gap-1.5 text-slate-400">
                    <MapPin size={10} />
                    <span className="text-[10px] font-bold">{record.venue || 'Tiada Lokasi'}</span>
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryView;
