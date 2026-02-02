
import React, { useState } from 'react';
import { AttendanceRecord } from '../types';
import { UNITS, MOCK_STUDENTS } from '../constants';
import { 
  Search,
  UserCheck,
  Database,
  AlertTriangle,
  LayoutGrid,
  Filter as FilterIcon
} from 'lucide-react';

interface DashboardViewProps {
  records: AttendanceRecord[];
  storageUsage: number;
}

const DashboardView: React.FC<DashboardViewProps> = ({ records, storageUsage }) => {
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedUnitFilter, setSelectedUnitFilter] = useState('all');

  const getFilteredStudentStats = () => {
    const baseStudents = selectedUnitFilter === 'all' 
      ? MOCK_STUDENTS 
      : MOCK_STUDENTS.filter(s => s.unitIds.includes(selectedUnitFilter));

    const stats = baseStudents.map(student => {
      let attendedCount = 0;
      let totalMeetingsForContext = 0;

      if (selectedUnitFilter === 'all') {
        const relevantRecords = records.filter(r => student.unitIds.includes(r.unitId));
        attendedCount = relevantRecords.filter(r => r.presentStudents.includes(student.id)).length;
        totalMeetingsForContext = relevantRecords.length;
      } else {
        const relevantRecords = records.filter(r => r.unitId === selectedUnitFilter);
        attendedCount = relevantRecords.filter(r => r.presentStudents.includes(student.id)).length;
        totalMeetingsForContext = relevantRecords.length;
      }

      const percentage = totalMeetingsForContext > 0 
        ? Math.round((attendedCount / totalMeetingsForContext) * 100) 
        : 0;

      return {
        id: student.id,
        name: student.name,
        class: student.class,
        unitIds: student.unitIds,
        attendedCount,
        totalMeetingsForContext,
        percentage
      };
    });

    return stats.filter(s => 
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
      s.class.toLowerCase().includes(studentSearch.toLowerCase())
    ).sort((a, b) => a.class.localeCompare(b.class) || a.name.localeCompare(b.name));
  };

  const filteredStudentStats = getFilteredStudentStats();

  const unitSummaryStats = UNITS.map(unit => {
    const unitRecords = records.filter(r => r.unitId === unit.id);
    return {
      id: unit.id,
      name: unit.name,
      category: unit.category,
      count: unitRecords.length,
    };
  });

  const maxUnitCount = Math.max(...unitSummaryStats.map(u => u.count), 1);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 pt-4">
      
      {/* Branding Header & Logo removed to avoid broken image icons */}

      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Ringkasan Statistik</h2>
          <p className="text-slate-400 text-xs font-medium">Analisis perjumpaan dan kehadiran kokurikulum murid.</p>
        </div>
        <div className={`flex flex-col items-end p-2.5 rounded-2xl border shadow-sm ${storageUsage > 80 ? 'bg-red-50 border-red-100' : 'bg-white border-slate-100'}`}>
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-slate-400">
             <Database size={12} className={storageUsage > 80 ? 'text-red-500' : 'text-blue-500'} /> Storaj Telefon
          </div>
          <div className="flex items-center gap-2 mt-1">
             <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${storageUsage > 80 ? 'bg-red-500' : storageUsage > 50 ? 'bg-amber-500' : 'bg-blue-600'}`}
                  style={{ width: `${storageUsage}%` }}
                ></div>
             </div>
             <span className={`text-xs font-black ${storageUsage > 80 ? 'text-red-600' : 'text-slate-700'}`}>{storageUsage}%</span>
          </div>
        </div>
      </div>

      {storageUsage > 90 && (
        <div className="bg-red-600 text-white p-4 rounded-2xl flex items-center gap-3 shadow-lg animate-pulse">
           <AlertTriangle size={24} className="flex-shrink-0" />
           <p className="text-xs font-bold leading-relaxed">
             AMARAN: Memori telefon hampir penuh! Sila eksport PDF dan padam rekod lama segera.
           </p>
        </div>
      )}

      {/* Unit Summary Grid */}
      <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid size={18} className="text-blue-600" />
            <h3 className="font-bold text-slate-800">Bilangan Perjumpaan</h3>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-1 rounded-lg">
            Status Terkini
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {unitSummaryStats.map(unit => (
            <div key={unit.id} className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors">
              <div className="flex flex-col">
                <span className={`text-[9px] font-black uppercase mb-1 ${
                  unit.category === 'Unit Beruniform' ? 'text-blue-600' : 
                  unit.category === 'Kelab dan Persatuan' ? 'text-purple-600' : 'text-orange-600'
                }`}>
                  {unit.category}
                </span>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800 leading-tight pr-2">{unit.name}</span>
                  <div className="flex flex-col items-end">
                    <span className="text-lg font-black text-blue-700">{unit.count}</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase -mt-1">Sesi</span>
                  </div>
                </div>
              </div>
              
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    unit.category === 'Unit Beruniform' ? 'bg-blue-600' : 
                    unit.category === 'Kelab dan Persatuan' ? 'bg-purple-600' : 'bg-orange-500'
                  }`}
                  style={{ width: `${(unit.count / maxUnitCount) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Student Analysis Table */}
      <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck size={20} className="text-green-600" />
            <h3 className="font-bold text-slate-800">Analisis Kehadiran Murid</h3>
          </div>
          
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Cari nama murid atau kelas..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="pl-9 pr-4 py-3 text-xs border-2 border-slate-100 rounded-xl focus:border-blue-500 focus:outline-none w-full bg-slate-50 font-bold text-slate-900 shadow-sm placeholder:text-slate-400"
              />
            </div>
            <div className="relative md:w-72">
              <FilterIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <select
                value={selectedUnitFilter}
                onChange={(e) => setSelectedUnitFilter(e.target.value)}
                className="pl-9 pr-4 py-3 text-xs border-2 border-slate-100 rounded-xl focus:border-blue-500 focus:outline-none w-full bg-blue-50 font-bold text-blue-700 appearance-none shadow-sm cursor-pointer"
              >
                <option value="all">Keseluruhan Unit</option>
                {UNITS.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="max-h-[450px] overflow-y-auto custom-scrollbar border border-slate-100 rounded-2xl overflow-hidden shadow-inner">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-100 z-10">
              <tr>
                <th className="p-3 text-[10px] font-black text-slate-500 uppercase tracking-wider">Murid</th>
                <th className="p-3 text-[10px] font-black text-slate-500 uppercase text-center tracking-wider">Status</th>
                <th className="p-3 text-[10px] font-black text-slate-500 uppercase text-center tracking-wider">Hadir</th>
                <th className="p-3 text-[10px] font-black text-slate-500 uppercase text-right tracking-wider">Prestasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudentStats.length > 0 ? filteredStudentStats.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3">
                    <p className="text-xs font-bold text-slate-800 leading-tight">{s.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{s.class}</p>
                  </td>
                  <td className="p-3 text-center">
                    {selectedUnitFilter === 'all' ? (
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                        {s.unitIds.length} Unit
                      </span>
                    ) : (
                      <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                        Aktif
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-xs font-black text-slate-600">{s.attendedCount} / {s.totalMeetingsForContext}</span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex flex-col items-end">
                      <span className={`text-xs font-black ${s.percentage >= 80 ? 'text-green-600' : s.percentage >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {s.percentage}%
                      </span>
                      <div className="w-12 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                        <div 
                          className={`h-full ${s.percentage >= 80 ? 'bg-green-500' : s.percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${s.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-slate-400 text-xs italic font-medium">
                    Tiada data murid untuk dipaparkan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
