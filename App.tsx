
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import DashboardView from './components/DashboardView';
import AttendanceForm from './components/AttendanceForm';
import HistoryView from './components/HistoryView';
import ExportView from './components/ExportView';
import { AttendanceRecord } from './types';
import { CheckCircle, AlertTriangle, Loader2, Database } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'new' | 'history' | 'export'>('dashboard');
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [storageUsage, setStorageUsage] = useState(0); 

  const calculateStorage = () => {
    let _lsTotal = 0, _xLen, _x;
    for (_x in localStorage) {
      if (!localStorage.hasOwnProperty(_x)) continue;
      _xLen = ((localStorage[_x].length + _x.length) * 2);
      _lsTotal += _xLen;
    }
    const usage = Math.min(Math.round((_lsTotal / (5 * 1024 * 1024)) * 100), 100);
    setStorageUsage(usage);
  };

  useEffect(() => {
    const loadRecords = () => {
      try {
        const saved = localStorage.getItem('koku_records');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setRecords(parsed);
          }
        }
        calculateStorage();
      } catch (e) {
        console.error("Gagal muat rekod:", e);
      }
    };
    loadRecords();
  }, []);

  const saveRecord = async (record: AttendanceRecord) => {
    setIsProcessing(true);
    
    const currentSaved = localStorage.getItem('koku_records');
    const currentRecords: AttendanceRecord[] = currentSaved ? JSON.parse(currentSaved) : [];
    
    let updatedRecords: AttendanceRecord[];
    const existingIndex = currentRecords.findIndex(r => r.id === record.id);
    
    if (existingIndex > -1) {
      updatedRecords = [...currentRecords];
      updatedRecords[existingIndex] = record;
    } else {
      updatedRecords = [record, ...currentRecords];
    }

    try {
      localStorage.setItem('koku_records', JSON.stringify(updatedRecords));
      setRecords(updatedRecords);
      setEditingRecord(null);
      calculateStorage();
      
      setTimeout(() => {
        setIsProcessing(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setActiveTab('history');
        }, 2000);
      }, 800);
    } catch (e) {
      console.error("Ralat Simpanan:", e);
      setIsProcessing(false);
      setShowError(true);
    }
  };

  const deleteRecord = (id: string) => {
    // Gunakan fungsi update untuk elak masalah stale closures
    setRecords(prevRecords => {
      const updated = prevRecords.filter(r => r.id !== id);
      try {
        localStorage.setItem('koku_records', JSON.stringify(updated));
        // Trigger pengiraan storage selepas update
        setTimeout(calculateStorage, 100);
      } catch (e) {
        console.error("Gagal padam dari storage:", e);
      }
      return updated;
    });
  };

  const startEditing = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setActiveTab('new');
  };

  const clearAllRecords = () => {
    // Hanya clearAllRecords dikekalkan window.confirm kerana ia kritikal
    if (window.confirm("PADAM SEMUA REKOD? Memori telefon anda akan dikosongkan.")) {
      setRecords([]);
      localStorage.removeItem('koku_records');
      setStorageUsage(0);
      setActiveTab('dashboard');
    }
  };

  useEffect(() => {
    if (activeTab !== 'new') {
      setEditingRecord(null);
    }
  }, [activeTab]);

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {isProcessing ? (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
           <div className="relative">
             <Database size={80} className="text-blue-100" />
             <Loader2 size={40} className="text-blue-600 animate-spin absolute top-5 left-5" />
           </div>
           <h2 className="text-xl font-bold text-slate-800 mt-6">Menyimpan ke Telefon...</h2>
           <p className="text-slate-500 text-sm mt-2">Mohon jangan tutup aplikasi ini.</p>
        </div>
      ) : showSuccess ? (
        <div className="flex flex-col items-center justify-center py-20 animate-in zoom-in duration-300">
           <div className="bg-green-100 text-green-600 p-6 rounded-full mb-6">
              <CheckCircle size={64} />
           </div>
           <h2 className="text-2xl font-bold text-slate-800">
             {editingRecord ? 'Berjaya Dikemaskini!' : 'Laporan Berjaya!'}
           </h2>
           <p className="text-slate-500 font-medium text-center px-4 mt-2">Data telah selamat disimpan dalam memori telefon.</p>
           <button 
             onClick={() => { setShowSuccess(false); setActiveTab('history'); }}
             className="mt-8 px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg active:scale-95 transition-transform"
           >
             Lihat Rekod Sesi
           </button>
        </div>
      ) : showError ? (
        <div className="flex flex-col items-center justify-center py-20 animate-in shake duration-500">
           <div className="bg-red-100 text-red-600 p-6 rounded-full mb-6">
              <AlertTriangle size={64} />
           </div>
           <h2 className="text-2xl font-bold text-slate-800 text-center px-4">Memori Telefon Penuh!</h2>
           <p className="text-slate-500 font-medium text-center mt-3 px-8 leading-relaxed">
             Aplikasi tidak dapat menyimpan laporan baru kerana ruang storan pelayar anda telah mencapai had 5MB.
           </p>
           <div className="mt-8 flex flex-col gap-3 w-full max-w-xs px-6">
             <button 
               onClick={() => { setShowError(false); setActiveTab('export'); }}
               className="px-6 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-md"
             >
               Kosongkan Memori (Eksport/Padam)
             </button>
             <button 
               onClick={() => setShowError(false)}
               className="px-6 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-bold"
             >
               Kembali ke Borang
             </button>
           </div>
        </div>
      ) : (
        <>
          {activeTab === 'dashboard' && <DashboardView records={records} storageUsage={storageUsage} />}
          {activeTab === 'new' && <AttendanceForm onSave={saveRecord} storageUsage={storageUsage} initialData={editingRecord} />}
          {activeTab === 'history' && <HistoryView records={records} onDelete={deleteRecord} onEdit={startEditing} />}
          {activeTab === 'export' && <ExportView records={records} onClearAll={clearAllRecords} />}
        </>
      )}
    </Layout>
  );
};

export default App;
