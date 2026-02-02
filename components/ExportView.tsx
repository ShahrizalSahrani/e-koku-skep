
import React, { useState } from 'react';
import { AttendanceRecord } from '../types';
import { UNITS, MOCK_TEACHERS, MOCK_STUDENTS } from '../constants';
import { FileDown, Calendar, Filter, Loader2, Trash2, FileText, CheckCircle2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LOGO_SEKOLAH } from '../assets';

interface ExportViewProps {
  records: AttendanceRecord[];
  onClearAll: () => void;
}

const ExportView: React.FC<ExportViewProps> = ({ records, onClearAll }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState('all');
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredRecords = records.filter(record => {
    const unitMatch = selectedUnitId === 'all' || record.unitId === selectedUnitId;
    const dateAfterStart = !startDate || new Date(record.date) >= new Date(startDate);
    const dateBeforeEnd = !endDate || new Date(record.date) <= new Date(endDate);
    return unitMatch && dateAfterStart && dateBeforeEnd;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const generatePDFBlob = async (record: AttendanceRecord): Promise<{blob: Blob, filename: string}> => {
    // Inisialisasi dokumen PDF
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - (margin * 2);
    
    const unit = UNITS.find(u => u.id === record.unitId);
    
    // Proses Senarai Murid
    const allUnitStudents = MOCK_STUDENTS.filter(s => s.unitIds.includes(record.unitId))
      .sort((a, b) => a.class.localeCompare(b.class) || a.name.localeCompare(b.name));
    
    const teachers = MOCK_TEACHERS.filter(t => record.reportingTeachers.includes(t.id)).map(t => t.name);

    const checkPageOverflow = (currentY: number, neededSpace: number) => {
      if (currentY + neededSpace > pageHeight - 20) {
        doc.addPage();
        return 20; 
      }
      return currentY;
    };

    // Header Laporan
    doc.setFillColor(29, 78, 216);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    if (LOGO_SEKOLAH && LOGO_SEKOLAH.startsWith('data:image')) {
      try { 
        // Letakkan logo di kiri sedikit jika teks di tengah, atau kekal di kanan
        doc.addImage(LOGO_SEKOLAH, 'PNG', pageWidth - 35, 5, 25, 25, undefined, 'FAST'); 
      } catch (e) {
        console.warn("Gagal memuatkan logo sekolah dalam PDF");
      }
    }

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    // Kemaskini: Teks di tengah (Center)
    doc.text('LAPORAN AKTIVITI KOKURIKULUM', pageWidth / 2, 12, { align: 'center' });
    doc.setFontSize(18);
    doc.text('SK KEPAYANG, SIMUNJAN', pageWidth / 2, 22, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Sistem Pengurusan E-Kokurikulum Digital', pageWidth / 2, 30, { align: 'center' });

    // 1. Maklumat Perjumpaan
    let currentY = 55;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('1. MAKLUMAT PERJUMPAAN', margin, currentY);
    currentY += 5;
    doc.setLineWidth(0.5);
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, currentY, pageWidth - margin, currentY);

    currentY += 8;
    doc.setFont('helvetica', 'bold');
    doc.text('Unit / Kelab:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(unit?.name || 'N/A', margin + 35, currentY);
    currentY += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Tarikh:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    const formattedDate = new Date(record.date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
    doc.text(formattedDate, margin + 35, currentY);
    currentY += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Tempat:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(record.venue || 'N/A', margin + 35, currentY);

    // Kotak Info Kehadiran
    const attendanceBoxY = 60;
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(248, 250, 252);
    doc.rect(pageWidth - 75, attendanceBoxY, 60, 25, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('KEHADIRAN', pageWidth - 45, attendanceBoxY + 7, { align: 'center' });
    doc.setFontSize(14);
    doc.setTextColor(29, 78, 216);
    doc.text(`${record.presentStudents.length} / ${allUnitStudents.length}`, pageWidth - 45, attendanceBoxY + 16, { align: 'center' });

    // 2. Fokus Aktiviti
    currentY = 90;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('2. FOKUS AKTIVITI', margin, currentY);
    currentY += 5;
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 8;
    doc.setFont('helvetica', 'bold');
    doc.text('Tajuk:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(record.topic || '-', margin + 30, currentY);
    currentY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Objektif:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    const splitObj = doc.splitTextToSize(record.objective || '-', contentWidth - 30);
    doc.text(splitObj, margin + 30, currentY);
    currentY += (splitObj.length * 5) + 8;

    // 3. Laporan Ringkas
    currentY = checkPageOverflow(currentY, 30);
    doc.setFont('helvetica', 'bold');
    doc.text('3. LAPORAN RINGKAS', margin, currentY);
    currentY += 5;
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 8;
    doc.setFont('helvetica', 'normal');
    const splitReport = doc.splitTextToSize(record.report || '-', contentWidth);
    doc.text(splitReport, margin, currentY);
    currentY += (splitReport.length * 5) + 12;

    // 4. Gambar Aktiviti
    currentY = checkPageOverflow(currentY, 40);
    doc.setFont('helvetica', 'bold');
    doc.text('4. GAMBAR AKTIVITI', margin, currentY);
    currentY += 5;
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 8;
    if (record.images && record.images.length > 0) {
      const imgWidth = (contentWidth - 10) / 3;
      const imgHeight = imgWidth * 0.75;
      record.images.forEach((imgData, idx) => {
        try { 
          if (imgData.startsWith('data:image')) {
            doc.addImage(imgData, 'JPEG', margin + (idx * (imgWidth + 5)), currentY, imgWidth, imgHeight); 
          }
        } catch (e) {
          console.error("Gagal menambah imej aktiviti ke PDF:", e);
        }
      });
      currentY += imgHeight + 15;
    } else {
      doc.text('Tiada gambar disertakan.', margin, currentY);
      currentY += 10;
    }

    // 5. Senarai Kehadiran Murid (Jadual)
    currentY = checkPageOverflow(currentY, 30);
    doc.setFont('helvetica', 'bold');
    doc.text('5. SENARAI KEHADIRAN MURID', margin, currentY);
    currentY += 5;
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 5;

    const tableData = allUnitStudents.map((student, index) => {
      const isPresent = record.presentStudents.includes(student.id);
      return [
        index + 1,
        student.name,
        student.class,
        isPresent ? 'HADIR' : 'TIDAK HADIR'
      ];
    });

    autoTable(doc, {
      startY: currentY,
      head: [['No.', 'Nama Murid', 'Kelas', 'Status Kehadiran']],
      body: tableData,
      margin: { left: margin, right: margin },
      theme: 'grid',
      headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8, textColor: [50, 50, 50] },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        2: { cellWidth: 25, halign: 'center' },
        3: { cellWidth: 35, halign: 'center' }
      },
      didParseCell: function(data: any) {
        if (data.column.index === 3 && data.cell.section === 'body') {
          if (data.cell.raw === 'HADIR') {
            data.cell.styles.textColor = [22, 101, 52];
            data.cell.styles.fontStyle = 'bold';
          } else {
            data.cell.styles.textColor = [185, 28, 28];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      }
    });

    // Ambil kedudukan Y terakhir selepas jadual
    currentY = (doc as any).lastAutoTable.finalY + 15;

    // 6. Pengesahan
    currentY = checkPageOverflow(currentY, 60);
    doc.setFont('helvetica', 'bold');
    doc.text('6. PENGESAHAN', margin, currentY);
    currentY += 5;
    doc.line(margin, currentY, pageWidth - margin, currentY);
    
    const startOfAuthY = currentY + 10;
    
    // Kiri: Disediakan oleh
    let leftY = startOfAuthY;
    doc.setFontSize(9);
    doc.text('Disediakan oleh:', margin, leftY);
    
    teachers.forEach((tName) => {
      leftY += 18; 
      doc.setLineWidth(0.2);
      doc.line(margin, leftY, margin + 70, leftY); 
      leftY += 4;
      doc.setFont('helvetica', 'bold');
      doc.text(`(${tName.toUpperCase()})`, margin, leftY);
      leftY += 4;
      doc.setFont('helvetica', 'normal');
      doc.text('Guru Penasihat', margin, leftY);
      leftY += 4;
      doc.text(`${unit?.name || ''}`, margin, leftY);
      leftY += 4;
      doc.text('SK Kepayang', margin, leftY);
      leftY += 10; 
    });

    // Kanan: Disahkan oleh
    let rightY = startOfAuthY;
    doc.setFont('helvetica', 'bold');
    doc.text('Disahkan oleh:', pageWidth / 2 + 10, rightY);
    const confirmationGap = Math.max(18, (teachers.length * 15) - 5);
    rightY += confirmationGap + 18;
    doc.line(pageWidth / 2 + 10, rightY, pageWidth - margin, rightY); 
    rightY += 4;
    doc.setFont('helvetica', 'bold');
    doc.text('(SHAHRIZAL BIN SAHRANI)', pageWidth / 2 + 10, rightY);
    rightY += 4;
    doc.setFont('helvetica', 'normal');
    doc.text('Penolong Kanan Kokurikulum', pageWidth / 2 + 10, rightY);
    rightY += 4;
    doc.text('SK Kepayang', pageWidth / 2 + 10, rightY);

    const safeUnitName = unit?.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'unit';
    const filename = `LAPORAN_${safeUnitName}_${record.date}.pdf`;
    
    return { blob: doc.output('blob'), filename };
  };

  const handleExportPDF = async () => {
    if (filteredRecords.length === 0) return alert("Tiada rekod untuk dieksport.");
    
    setIsGenerating(true);
    try {
      for (const record of filteredRecords) {
        const { blob, filename } = await generatePDFBlob(record);
        
        // Teknik muat turun yang lebih serasi dengan telefon bimbit
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        
        // Penting untuk sesetengah pelayar mudah alih
        document.body.appendChild(link);
        link.click();
        
        // Kemaskan semula
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }, 100);
      }
    } catch (e) {
      console.error("Ralat Penjanaan PDF:", e);
      alert("Maaf, ralat berlaku semasa menjana PDF. Sila pastikan pelayar anda dikemaskini.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-slate-800">Eksport Laporan</h2>
        <p className="text-slate-500 text-sm">Muat turun laporan kokurikulum rasmi SK Kepayang.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
              <Filter size={14} className="text-blue-600" /> Pilih Unit
            </label>
            <select 
              value={selectedUnitId}
              onChange={(e) => setSelectedUnitId(e.target.value)}
              className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-slate-50 text-slate-700 font-bold focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Semua Unit</option>
              {UNITS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Tarikh Mula</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-slate-50 text-xs font-bold" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Tarikh Akhir</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-slate-50 text-xs font-bold" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <button 
            disabled={filteredRecords.length === 0 || isGenerating}
            onClick={handleExportPDF}
            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-blue-100 disabled:opacity-50 active:scale-95 transition-all"
          >
            {isGenerating ? <Loader2 size={24} className="animate-spin" /> : <><FileDown size={24} /> Muat Turun PDF</>}
          </button>

          <button 
            onClick={onClearAll} 
            className="w-full py-4 text-slate-400 font-bold flex items-center justify-center gap-2 hover:text-red-600 transition-all text-xs mt-4"
          >
            <Trash2 size={16} /> Padam & Kosongkan Memori Telefon
          </button>
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
        <div className="flex items-center gap-3 text-blue-700 mb-2">
           <FileText size={20} />
           <h3 className="font-bold">Info Laporan</h3>
        </div>
        <ul className="text-xs text-blue-600 space-y-2 leading-relaxed font-medium">
          <li>• Laporan mengandungi maklumat perjumpaan, laporan aktiviti, gambar, dan senarai kehadiran penuh.</li>
          <li>• Jika muat turun tidak bermula, sila semak sekatan *pop-up* pada pelayar telefon anda.</li>
          <li>• Gunakan pelayar Google Chrome atau Safari untuk prestasi terbaik.</li>
        </ul>
      </div>
    </div>
  );
};

export default ExportView;
