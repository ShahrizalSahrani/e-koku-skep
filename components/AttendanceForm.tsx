
import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Trash2, 
  PlusCircle, 
  CheckCircle2, 
  Sparkles,
  Search,
  Loader2,
  AlertCircle,
  MapPin,
  Clock,
  Hash,
  Calendar as CalendarIcon,
  Send,
  Target,
  BookOpen,
  FileText,
  Edit3
} from 'lucide-react';
import { CATEGORIES, UNITS, MOCK_STUDENTS, MOCK_TEACHERS } from '../constants';
import { AttendanceRecord, KokuCategory, KokuUnit } from '../types';
import { enhanceReport } from '../geminiService';

interface AttendanceFormProps {
  onSave: (record: AttendanceRecord) => void;
  storageUsage: number;
  initialData?: AttendanceRecord | null;
}

const AttendanceForm: React.FC<AttendanceFormProps> = ({ onSave, storageUsage, initialData }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [category, setCategory] = useState<KokuCategory | null>(initialData?.category || null);
  const [unit, setUnit] = useState<KokuUnit | null>(null);
  const [meetingNo, setMeetingNo] = useState<number>(initialData?.meetingNo || 1);
  const [date, setDate] = useState<string>(initialData?.date || new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState<string>(initialData?.startTime || '14:30');
  const [endTime, setEndTime] = useState<string>(initialData?.endTime || '16:30');
  const [venue, setVenue] = useState<string>(initialData?.venue || '');
  const [topic, setTopic] = useState<string>(initialData?.topic || '');
  const [objective, setObjective] = useState<string>(initialData?.objective || '');
  const [presentStudents, setPresentStudents] = useState<string[]>(initialData?.presentStudents || []);
  const [report, setReport] = useState<string>(initialData?.report || '');
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [reportingTeachers, setReportingTeachers] = useState<string[]>(initialData?.reportingTeachers || []);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize unit if editing
  useEffect(() => {
    if (initialData) {
      const foundUnit = UNITS.find(u => u.id === initialData.unitId);
      if (foundUnit) setUnit(foundUnit);
    }
  }, [initialData]);

  const filteredUnits = UNITS.filter(u => u.category === category);
  const unitStudents = MOCK_STUDENTS.filter(s => unit && s.unitIds.includes(unit.id));
  const filteredStudents = unitStudents.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.class.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const COMMON_VENUES = ["Padang Sekolah", "Dewan Perdana", "Bilik Darjah", "Makmal Komputer", "Perpustakaan"];

  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 350; 
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.3)); 
      };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && images.length < 3) {
      setLoading(true);
      const remaining = 3 - images.length;
      const filesToProcess = Array.from(files).slice(0, remaining) as File[];
      
      for (const file of filesToProcess) {
        try {
          const reader = new FileReader();
          const promise = new Promise<string>((resolve) => {
            reader.onloadend = () => resolve(reader.result as string);
          });
          reader.readAsDataURL(file);
          const base64 = await promise;
          const compressed = await compressImage(base64);
          setImages(prev => [...prev, compressed]);
        } catch (err) {
          console.error("Gagal mampat gambar:", err);
        }
      }
      setLoading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const toggleStudent = (id: string) => {
    setPresentStudents(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const toggleTeacher = (id: string) => {
    setReportingTeachers(prev => 
      prev.includes(id) ? prev.filter(tid => tid !== id) : [...prev, id]
    );
  };

  const handleEnhanceReport = async () => {
    if (!report) return;
    setLoading(true);
    const enhanced = await enhanceReport(report);
    setReport(enhanced);
    setLoading(false);
  };

  const submitForm = () => {
    if (!unit || !category || isSubmitting) return;

    if (reportingTeachers.length === 0) {
      alert("Sila pilih sekurang-kurangnya seorang guru pelapor di Langkah 5.");
      return;
    }

    setIsSubmitting(true);
    const record: AttendanceRecord = {
      id: initialData ? initialData.id : Math.random().toString(36).substr(2, 9),
      unitId: unit.id,
      category,
      meetingNo,
      date,
      startTime,
      endTime,
      venue,
      topic,
      objective,
      presentStudents,
      report,
      images,
      reportingTeachers,
      timestamp: initialData ? initialData.timestamp : Date.now()
    };

    onSave(record);
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const isStep2Valid = meetingNo > 0 && date !== '' && venue.trim() !== '';
  const isStep4Valid = topic.trim() !== '' && objective.trim() !== '' && report.trim() !== '';

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Progress Stepper */}
      <div className="flex justify-between items-center mb-8 px-2 max-w-xs mx-auto">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="relative flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all z-10 ${step >= s ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-200 text-slate-500'}`}>
              {step > s ? <CheckCircle2 size={16} /> : s}
            </div>
            {s < 5 && (
              <div className={`absolute left-8 top-4 w-[calc(100%-1rem)] h-0.5 -z-0 ${step > s ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
            )}
          </div>
        ))}
      </div>

      {initialData && (
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl flex items-center gap-3 shadow-sm animate-pulse">
           <Edit3 size={20} className="text-blue-600" />
           <p className="text-xs font-bold text-blue-800">Sesi Kemaskini Rekod: {initialData.id}</p>
        </div>
      )}

      {storageUsage > 85 && step === 1 && !initialData && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
          <AlertCircle size={20} className="text-amber-500 flex-shrink-0" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-amber-800">Amaran Memori Telefon</p>
            <p className="text-[10px] text-amber-700 leading-relaxed">
              Memori simpanan hampir penuh ({storageUsage}%). Sila eksport PDF dan padam rekod lama di menu "Eksport Laporan" untuk memastikan laporan baru dapat disimpan.
            </p>
          </div>
        </div>
      )}

      {/* Step 1: Unit Selection */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-800">
              {initialData ? 'Kemaskini Unit' : 'Langkah 1: Pilih Unit'}
            </h2>
            <p className="text-slate-500 text-sm">Sila tentukan kategori dan unit kokurikulum.</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => { setCategory(cat); setUnit(null); }}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${category === cat ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-100 bg-white hover:border-slate-300'}`}
              >
                <p className={`text-sm font-bold ${category === cat ? 'text-blue-700' : 'text-slate-600'}`}>{cat}</p>
              </button>
            ))}
          </div>

          {category && (
            <div className="grid grid-cols-1 gap-2 animate-in fade-in zoom-in-95">
              {filteredUnits.map(u => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`p-4 rounded-2xl border-2 text-center transition-all ${unit?.id === u.id ? 'border-blue-600 bg-blue-600 text-white shadow-lg' : 'border-slate-100 bg-white hover:border-slate-300 text-slate-700'}`}
                >
                  <p className="font-bold">{u.name}</p>
                </button>
              ))}
            </div>
          )}

          <div className="pt-4">
            <button
              type="button"
              disabled={!unit}
              onClick={nextStep}
              className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg active:scale-95 transition-transform"
            >
              Seterusnya <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Meeting Details */}
      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-800">Langkah 2: Perincian</h2>
            <p className="text-slate-500 text-sm">Lengkapkan butiran masa dan tempat.</p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                <Hash size={14} className="text-blue-600" /> Bilangan Perjumpaan
              </label>
              <div className="flex items-center gap-3">
                 <button 
                  type="button"
                  onClick={() => setMeetingNo(Math.max(1, meetingNo - 1))}
                  className="w-12 h-12 rounded-xl bg-slate-200 flex items-center justify-center text-xl font-bold text-slate-800 active:bg-slate-300 shadow-sm"
                 >-</button>
                 <input 
                  type="number" 
                  value={meetingNo} 
                  onChange={(e) => setMeetingNo(Math.max(1, parseInt(e.target.value) || 1))}
                  className="flex-1 p-4 text-center rounded-xl border-2 border-slate-400 focus:border-blue-600 focus:outline-none font-black text-2xl text-slate-900 bg-white"
                 />
                 <button 
                  type="button"
                  onClick={() => setMeetingNo(meetingNo + 1)}
                  className="w-12 h-12 rounded-xl bg-slate-200 flex items-center justify-center text-xl font-bold text-slate-800 active:bg-slate-300 shadow-sm"
                 >+</button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                <CalendarIcon size={14} className="text-blue-600" /> Tarikh Aktiviti
              </label>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-4 rounded-xl border-2 border-slate-300 focus:border-blue-500 focus:outline-none bg-white font-bold text-slate-900 shadow-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                  <Clock size={14} className="text-blue-600" /> Masa Mula
                </label>
                <input 
                  type="time" 
                  value={startTime} 
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full p-4 rounded-xl border-2 border-slate-300 focus:border-blue-500 focus:outline-none bg-white font-bold text-slate-900 shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                  <Clock size={14} className="text-blue-600" /> Masa Tamat
                </label>
                <input 
                  type="time" 
                  value={endTime} 
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full p-4 rounded-xl border-2 border-slate-300 focus:border-blue-500 focus:outline-none bg-white font-bold text-slate-900 shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                <MapPin size={14} className="text-blue-600" /> Tempat / Lokasi
              </label>
              <input 
                type="text" 
                placeholder="cth: Dewan Perdana, Padang Sekolah"
                value={venue} 
                onChange={(e) => setVenue(e.target.value)}
                className="w-full p-4 rounded-xl border-2 border-slate-300 focus:border-blue-500 focus:outline-none bg-white font-bold text-slate-900 placeholder:text-slate-400 shadow-sm"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {COMMON_VENUES.map(v => (
                  <button 
                    key={v}
                    type="button"
                    onClick={() => setVenue(v)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-black border transition-colors shadow-sm ${venue === v ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-900 border-slate-300 hover:border-blue-400'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={prevStep} className="flex-1 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-sm">
              <ChevronLeft size={20} /> Kembali
            </button>
            <button 
              type="button"
              disabled={!isStep2Valid}
              onClick={nextStep} 
              className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg disabled:opacity-50"
            >
              Seterusnya <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Attendance */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-800">Langkah 3: Kehadiran</h2>
              <p className="text-slate-500 text-sm">{presentStudents.length} / {unitStudents.length} murid hadir</p>
            </div>
            <button 
              type="button"
              onClick={() => setPresentStudents(unitStudents.map(s => s.id))}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Tanda Semua Hadir
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari nama murid atau kelas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none bg-white transition-all font-medium text-slate-900 shadow-sm"
            />
          </div>

          <div className="max-h-[350px] overflow-y-auto border-2 border-slate-100 rounded-2xl divide-y divide-slate-100 bg-white shadow-inner custom-scrollbar">
            {filteredStudents.length > 0 ? filteredStudents.map(student => (
              <div 
                key={student.id} 
                onClick={() => toggleStudent(student.id)}
                className={`p-4 flex items-center justify-between cursor-pointer transition-colors ${presentStudents.includes(student.id) ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
              >
                <div>
                  <p className="font-bold text-slate-700">{student.name}</p>
                  <p className="text-xs font-medium text-slate-400">{student.class}</p>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${presentStudents.includes(student.id) ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'border-slate-300 bg-white'}`}>
                   {presentStudents.includes(student.id) && <CheckCircle2 size={16} />}
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-slate-400 italic text-sm">Tiada murid dijumpai.</div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={prevStep} className="flex-1 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-sm">
              <ChevronLeft size={20} /> Kembali
            </button>
            <button type="button" onClick={nextStep} className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg">
              Seterusnya <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Topic, Objective & Report */}
      {step === 4 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-800">Langkah 4: Laporan</h2>
            <p className="text-slate-500 text-sm">Isi fokus aktiviti dan laporan ringkas.</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                <BookOpen size={14} className="text-blue-600" /> Topik / Tajuk Aktiviti
              </label>
              <input 
                type="text" 
                placeholder="cth: Pengenalan Simpulan & Ikatan"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none bg-white font-bold text-slate-900 shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                <Target size={14} className="text-blue-600" /> Objektif Perjumpaan
              </label>
              <textarea 
                rows={2} 
                placeholder="cth: Murid dapat melakukan sekurang-kurangnya 3 jenis ikatan asas dengan betul."
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none resize-none bg-white font-medium text-slate-900 shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 uppercase flex items-center gap-2">
                <FileText size={14} className="text-blue-600" /> Laporan Ringkas Aktiviti
              </label>
              <div className="relative">
                <textarea 
                  rows={4} 
                  placeholder="Tulis ringkasan aktiviti hari ini..."
                  value={report}
                  onChange={(e) => setReport(e.target.value)}
                  className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none resize-none bg-white font-medium text-slate-900 shadow-sm"
                />
                <button 
                  type="button"
                  onClick={handleEnhanceReport}
                  disabled={loading || !report}
                  className="absolute bottom-4 right-4 bg-slate-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-2 hover:bg-black transition-colors disabled:opacity-50 shadow-md"
                >
                  {loading ? <Loader2 size={12} className="animate-spin" /> : <><Sparkles size={12} /> Gilap Laporan</>}
                </button>
              </div>
            </div>

            <div className="space-y-3">
               <label className="text-xs font-black text-slate-500 uppercase px-1 flex justify-between">
                 <span>Gambar Aktiviti ({images.length}/3)</span>
                 {loading && <span className="text-blue-600 animate-pulse">Memproses...</span>}
               </label>
               <div className="grid grid-cols-3 gap-3">
                 {images.map((img, idx) => (
                   <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-100 group shadow-sm">
                      <img src={img} className="w-full h-full object-cover" alt={`Activity ${idx}`} />
                      <button 
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-md shadow-md"
                      >
                        <Trash2 size={12} />
                      </button>
                   </div>
                 ))}
                 {images.length < 3 && (
                   <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-all bg-slate-50 disabled:opacity-50 shadow-sm"
                   >
                     <PlusCircle size={24} />
                     <span className="text-[10px] font-bold mt-1">Ambil Gambar</span>
                   </button>
                 )}
               </div>
               <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*" 
                multiple 
               />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={prevStep} className="flex-1 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-sm">
              <ChevronLeft size={20} /> Kembali
            </button>
            <button 
              type="button" 
              disabled={!isStep4Valid}
              onClick={nextStep} 
              className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg disabled:opacity-50"
            >
              Seterusnya <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Teachers & Final Submit */}
      {step === 5 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-800">Langkah 5: Hantar</h2>
            <p className="text-slate-500 text-sm">Pilih guru pelapor sebelum simpan.</p>
          </div>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
             {MOCK_TEACHERS.map(teacher => (
               <div 
                key={teacher.id} 
                onClick={() => !isSubmitting && toggleTeacher(teacher.id)}
                className={`p-4 flex items-center justify-between rounded-xl border-2 cursor-pointer transition-all ${reportingTeachers.includes(teacher.id) ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-slate-100 bg-white hover:bg-slate-50'} ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
               >
                 <p className="font-bold text-slate-700 text-sm">{teacher.name}</p>
                 <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${reportingTeachers.includes(teacher.id) ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'border-slate-300 bg-white'}`}>
                    {reportingTeachers.includes(teacher.id) && <CheckCircle2 size={14} />}
                 </div>
               </div>
             ))}
          </div>

          <div className="pt-4 space-y-4">
            {reportingTeachers.length === 0 && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-red-800 font-bold">
                  Sila pilih sekurang-kurangnya satu guru pelapor.
                </p>
              </div>
            )}
            
            <div className="flex gap-3">
              <button 
                type="button"
                disabled={isSubmitting}
                onClick={prevStep} 
                className="flex-1 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
              >
                <ChevronLeft size={20} /> Kembali
              </button>
              <button 
                type="button"
                disabled={reportingTeachers.length === 0 || isSubmitting}
                onClick={submitForm} 
                className={`flex-[2] py-4 rounded-2xl font-extrabold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${reportingTeachers.length > 0 ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
              >
                {isSubmitting ? (
                  <><Loader2 size={20} className="animate-spin" /> Sedang Simpan...</>
                ) : (
                  <><Send size={20} /> {initialData ? 'Kemaskini Laporan' : 'Simpan Laporan'}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceForm;
