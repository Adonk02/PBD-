
import React, { useState } from 'react';
import { User } from '../types';
import { getRKTByNPSN, getAllRKASByNPSN, getImplementationByRKTId, getEvaluationByRKTId } from '../services/mockData';
import { Download, Printer, Loader2 } from 'lucide-react';

interface DinasReportViewProps {
  user: User;
}

export const DinasReportView: React.FC<DinasReportViewProps> = ({ user }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const rktItems = getRKTByNPSN(user.scopeId);
  const rkasItems = getAllRKASByNPSN(user.scopeId);
  const totalAnggaran = rkasItems.reduce((acc, curr) => acc + curr.total, 0);

  const LOGO_URL = "https://iili.io/fnat3mX.png";

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    const element = document.getElementById('dinas-printable-area');
    
    // @ts-ignore
    if (typeof html2pdf === 'undefined') {
      alert('Library PDF belum dimuat. Silakan refresh halaman.');
      setIsGenerating(false);
      return;
    }

    const opt = {
      margin:       [0.5, 0.5],
      filename:     `Laporan_PBD_Dinas_${user.district}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
      setIsGenerating(false);
    });
  };

  const currentDate = "Senin, 1 Desember 2025";

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center no-print">
         <div>
            <h1 className="text-2xl font-bold text-slate-900">Laporan PBD Dinas Pendidikan</h1>
            <p className="text-slate-500">Laporan Perencanaan, Pelaksanaan & Evaluasi Tingkat Daerah.</p>
         </div>
         <div className="flex gap-2">
            <button onClick={() => window.print()} className="px-4 py-2 border rounded-lg hover:bg-slate-50 flex items-center gap-2"><Printer size={16}/> Cetak</button>
            <button onClick={handleDownloadPDF} disabled={isGenerating} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50">
               {isGenerating ? <Loader2 size={16} className="animate-spin"/> : <Download size={16}/>} Unduh PDF
            </button>
         </div>
      </div>

      <div id="dinas-printable-area" className="bg-white p-10 shadow-lg max-w-5xl mx-auto text-slate-900">
          {/* Header */}
          <div className="border-b-4 border-double border-black pb-4 mb-6 flex items-center justify-between">
                <div className="w-24"><img src={LOGO_URL} alt="Logo" className="w-20 h-auto"/></div>
                <div className="text-center flex-1">
                    <h2 className="text-lg font-bold uppercase">PEMERINTAH KABUPATEN {user.district?.replace('Kab. ', '').toUpperCase()}</h2>
                    <h1 className="text-2xl font-extrabold uppercase">DINAS PENDIDIKAN DAN KEBUDAYAAN</h1>
                    <p className="italic">Laporan Perencanaan Berbasis Data Tahun {new Date().getFullYear() + 1}</p>
                </div>
                <div className="w-24"></div>
          </div>

          <div className="mb-6">
              <h3 className="font-bold border-b mb-2">1. Ringkasan Anggaran</h3>
              <p>Total Kegiatan: <strong>{rktItems.length}</strong></p>
              <p>Total Anggaran: <strong className="text-lg">Rp {totalAnggaran.toLocaleString('id-ID')}</strong></p>
          </div>

          {/* Tables (Simplified for brevity as logic duplicates School Report) */}
          <div className="space-y-6">
              <div>
                  <h3 className="font-bold bg-slate-100 p-2 border mb-0 text-sm uppercase">2. Rencana Kerja (RKT)</h3>
                  <table className="w-full text-sm border-collapse border border-slate-300">
                      <thead>
                          <tr className="bg-slate-50"><th className="border p-2">Masalah</th><th className="border p-2">Kegiatan</th></tr>
                      </thead>
                      <tbody>
                          {rktItems.map((r, i) => (
                              <tr key={i}><td className="border p-2">{r.indikator_identifikasi}</td><td className="border p-2">{r.kegiatan_benahi}</td></tr>
                          ))}
                      </tbody>
                  </table>
              </div>
              
              <div>
                  <h3 className="font-bold bg-slate-100 p-2 border mb-0 text-sm uppercase">3. Realisasi & Evaluasi</h3>
                  <table className="w-full text-sm border-collapse border border-slate-300">
                      <thead>
                          <tr className="bg-slate-50"><th className="border p-2">Kegiatan</th><th className="border p-2">Status</th><th className="border p-2">Evaluasi</th></tr>
                      </thead>
                      <tbody>
                          {rktItems.map((r, i) => {
                              const impl = getImplementationByRKTId(r.id);
                              const ev = getEvaluationByRKTId(r.id);
                              return (
                                  <tr key={i}>
                                      <td className="border p-2">{r.kegiatan_benahi}</td>
                                      <td className="border p-2">{impl ? 'Terlaksana' : 'Belum'}</td>
                                      <td className="border p-2">{ev ? ev.tindak_lanjut : '-'}</td>
                                  </tr>
                              );
                          })}
                      </tbody>
                  </table>
              </div>
          </div>

          {/* SIGNATURE SECTION - SPECIFIC REQUEST */}
          <div className="mt-16 pt-8 page-break-inside-avoid">
              <div className="flex justify-between text-center text-sm mb-12">
                  <div className="w-1/3">
                      <p className="mb-20">Operator SIPD</p>
                      <p className="font-bold underline">...................................</p>
                      <p>NIP. ...................................</p>
                  </div>
                  <div className="w-1/3">
                      <p className="mb-20">Kasubang Perencanaan</p>
                      <p className="font-bold underline">...................................</p>
                      <p>NIP. ...................................</p>
                  </div>
              </div>
              <div className="flex justify-center text-center text-sm">
                  <div className="w-1/3">
                      <p className="mb-2">Mengetahui,</p>
                      <p className="mb-20">Kepala Dinas Pendidikan</p>
                      <p className="font-bold underline">...................................</p>
                      <p>NIP. ...................................</p>
                  </div>
              </div>
          </div>

           {/* FOOTER CATATAN SISTEM - NEW */}
           <div className="mt-8 pt-4 border-t-2 border-slate-300 text-[10px] text-slate-500 font-mono italic page-break-inside-avoid">
               <p className="font-bold text-slate-700 mb-1 not-italic">CATATAN SISTEM:</p>
               <ul className="list-disc list-inside space-y-0.5">
                   <li>Bukti Perencanaan Berbasis Data telah dilakukan Dinas Pendidikan {user.district}.</li>
                   <li>Catatan ini dicetak dari Web Aplikasi Perencanaan Berbasis Data BPMP Papua Barat.</li>
                   <li>Tanggal Unduh: {currentDate}.</li>
               </ul>
            </div>
      </div>
    </div>
  );
};
