
import React, { useState } from 'react';
import { User, RaporPendidikan } from '../types';
import { getRaporByNPSN, getRKTByNPSN, getAllRKASByNPSN, getImplementationByRKTId, getEvaluationByRKTId, getUsers } from '../services/mockData';
import { Card } from './ui/Card';
import { Download, Printer, FileText, CheckCircle, Loader2 } from 'lucide-react';

interface ReportViewProps {
  user: User;
}

export const ReportView: React.FC<ReportViewProps> = ({ user }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const schoolData = getRaporByNPSN(user.scopeId);
  const rktItems = getRKTByNPSN(user.scopeId);
  const rkasItems = getAllRKASByNPSN(user.scopeId);
  
  // Find Pengawas for this school's district
  const allUsers = getUsers();
  const pengawas = allUsers.find(u => u.role === 'PENGAWAS' && u.district === user.district);
  
  const LOGO_URL = "https://iili.io/fnat3mX.png";

  if (!schoolData) {
    return <div className="p-6 text-center text-slate-500">Data laporan tidak tersedia.</div>;
  }

  const totalAnggaran = rkasItems.reduce((acc, curr) => acc + curr.total, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    const element = document.getElementById('printable-area');
    
    // @ts-ignore
    if (typeof html2pdf === 'undefined') {
      alert('Library PDF belum dimuat. Silakan refresh halaman.');
      setIsGenerating(false);
      return;
    }

    const opt = {
      margin:       [0.3, 0.3],
      filename:     `Laporan_PBD_${schoolData.nama_sekolah}_${new Date().getFullYear()}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
      setIsGenerating(false);
    });
  };

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan Saya</h1>
          <p className="text-slate-500">Pratinjau dokumen sebelum dicetak atau diunduh.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
          >
            <Printer size={16} /> Cetak
          </button>
          <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
            {isGenerating ? 'Memproses...' : 'Unduh PDF'}
          </button>
        </div>
      </div>

      {/* Area yang akan dicetak/diunduh */}
      <div id="printable-area" className="bg-white p-8 md:p-10 shadow-lg md:shadow-none max-w-5xl mx-auto text-slate-900">
        
        {/* KOP SURAT RESMI */}
        <div className="border-b-4 border-double border-black pb-4 mb-6">
            <div className="flex items-center justify-between">
                <div className="w-24 shrink-0 flex items-center justify-center">
                    <img src={LOGO_URL} alt="Logo" className="w-20 h-auto object-contain" />
                </div>
                <div className="flex-1 text-center px-4 font-serif text-black">
                    <h3 className="text-sm font-bold uppercase tracking-wide">
                        PEMERINTAH DAERAH {schoolData.kabupaten.replace('Kab.', 'KABUPATEN').toUpperCase()}
                    </h3>
                    <h2 className="text-lg font-bold uppercase tracking-wider my-0.5">
                        DINAS PENDIDIKAN DAN KEBUDAYAAN
                    </h2>
                    <h1 className="text-xl font-extrabold uppercase tracking-widest mt-1">
                        {schoolData.nama_sekolah}
                    </h1>
                    <p className="text-xs font-normal italic mt-1">
                        {schoolData.provinsi}
                    </p>
                </div>
                {/* Spacer untuk menyeimbangkan layout logo */}
                <div className="w-24 hidden md:block"></div> 
            </div>
        </div>

        {/* JUDUL LAPORAN */}
        <div className="text-center mb-8">
           <h2 className="text-xl font-bold uppercase underline decoration-2 underline-offset-4 text-slate-900">
             Laporan Lengkap PBD
           </h2>
           <p className="text-sm text-slate-600 mt-2 font-medium uppercase">
             Rekapitulasi Perencanaan, Pelaksanaan, dan Evaluasi
           </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* Summary Card */}
          <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-700 uppercase mb-3 border-b border-slate-200 pb-2">Ringkasan Dokumen</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                   <span className="text-slate-500 block text-xs">Tahun Anggaran</span>
                   <span className="font-semibold">{new Date().getFullYear() + 1}</span>
                </div>
                <div>
                   <span className="text-slate-500 block text-xs">Jumlah Kegiatan</span>
                   <span className="font-semibold">{rktItems.length} Kegiatan</span>
                </div>
                <div>
                   <span className="text-slate-500 block text-xs">Total Anggaran</span>
                   <span className="font-bold text-emerald-700">Rp {totalAnggaran.toLocaleString('id-ID')}</span>
                </div>
            </div>
          </div>
            
            {/* 1. RKT Summary */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 font-bold text-slate-800 uppercase text-sm">
                    1. Rencana Kerja Tahunan (RKT)
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                    <thead className="bg-white text-slate-600 uppercase text-[10px] border-b border-slate-200">
                        <tr>
                        <th className="px-3 py-2 border-r">Masalah & Akar</th>
                        <th className="px-3 py-2 border-r">Kegiatan Benahi</th>
                        <th className="px-3 py-2 text-center">Biaya?</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rktItems.length === 0 ? (
                        <tr><td colSpan={3} className="p-4 text-center text-slate-500">Data kosong</td></tr>
                        ) : (
                        rktItems.map((item, idx) => (
                            <tr key={idx} className="break-inside-avoid">
                            <td className="px-3 py-2 border-r align-top">
                                <div className="font-semibold text-xs">{item.indikator_identifikasi}</div>
                                <div className="text-[10px] text-slate-500 mt-1 italic">{item.akar_masalah}</div>
                            </td>
                            <td className="px-3 py-2 border-r align-top">{item.kegiatan_benahi}</td>
                            <td className="px-3 py-2 text-center align-top">
                                {item.butuh_biaya ? '✅' : '-'}
                            </td>
                            </tr>
                        ))
                        )}
                    </tbody>
                    </table>
                </div>
            </div>

            {/* 2. RKAS Summary */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 font-bold text-slate-800 uppercase text-sm">
                    2. Rencana Kegiatan dan Anggaran Sekolah (RKAS)
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                    <thead className="bg-white text-slate-600 uppercase text-[10px] border-b border-slate-200">
                        <tr>
                        <th className="px-3 py-2 border-r">Kode Kegiatan</th>
                        <th className="px-3 py-2 border-r">Uraian</th>
                        <th className="px-3 py-2 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rkasItems.length === 0 ? (
                        <tr><td colSpan={3} className="p-4 text-center text-slate-500">Data kosong</td></tr>
                        ) : (
                        rkasItems.map((item, idx) => (
                            <tr key={idx} className="break-inside-avoid">
                            <td className="px-3 py-2 font-medium border-r align-top text-xs">{item.kegiatan_arkas}</td>
                            <td className="px-3 py-2 border-r align-top">
                                <div className="text-xs">{item.uraian_kegiatan}</div>
                                <div className="text-[10px] text-slate-500">{item.jumlah} {item.satuan} x {item.harga_satuan.toLocaleString('id-ID')}</div>
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-slate-900 align-top text-xs">
                                Rp {item.total.toLocaleString('id-ID')}
                            </td>
                            </tr>
                        ))
                        )}
                        {rkasItems.length > 0 && (
                        <tr className="bg-slate-50 font-bold text-xs">
                            <td colSpan={2} className="px-3 py-2 text-right border-r">TOTAL</td>
                            <td className="px-3 py-2 text-right text-emerald-700">Rp {totalAnggaran.toLocaleString('id-ID')}</td>
                        </tr>
                        )}
                    </tbody>
                    </table>
                </div>
            </div>

            <div className="print:page-break-before-always h-4"></div>

            {/* 3. Implementation Summary */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 font-bold text-slate-800 uppercase text-sm">
                    3. Keterlaksanaan Program
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                    <thead className="bg-white text-slate-600 uppercase text-[10px] border-b border-slate-200">
                        <tr>
                        <th className="px-3 py-2 border-r">Kegiatan</th>
                        <th className="px-3 py-2 border-r">Waktu & PJ</th>
                        <th className="px-3 py-2">Hambatan</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rktItems.length === 0 ? (
                        <tr><td colSpan={3} className="p-4 text-center text-slate-500">Data kosong</td></tr>
                        ) : (
                        rktItems.map((item, idx) => {
                            const impl = getImplementationByRKTId(item.id);
                            return (
                                <tr key={idx} className="break-inside-avoid">
                                    <td className="px-3 py-2 border-r font-medium align-top text-xs">{item.kegiatan_benahi}</td>
                                    <td className="px-3 py-2 border-r align-top text-xs">
                                        <div className="mb-1">
                                            <span className="font-semibold text-slate-500">Waktu:</span> {impl?.waktu_pelaksanaan || '-'}
                                        </div>
                                        <div>
                                            <span className="font-semibold text-slate-500">PJ:</span> {impl?.penanggung_jawab || '-'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 text-rose-700 text-xs align-top">
                                        {impl?.hambatan_kendala || '-'}
                                    </td>
                                </tr>
                            );
                        })
                        )}
                    </tbody>
                    </table>
                </div>
            </div>

            {/* 4. Evaluation Summary */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 font-bold text-slate-800 uppercase text-sm">
                    4. Evaluasi & Tindak Lanjut
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                    <thead className="bg-white text-slate-600 uppercase text-[10px] border-b border-slate-200">
                        <tr>
                        <th className="px-3 py-2 border-r">Kegiatan</th>
                        <th className="px-3 py-2 border-r">Hasil Evaluasi</th>
                        <th className="px-3 py-2">Tindak Lanjut</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rktItems.length === 0 ? (
                        <tr><td colSpan={3} className="p-4 text-center text-slate-500">Data kosong</td></tr>
                        ) : (
                        rktItems.map((item, idx) => {
                            const ev = getEvaluationByRKTId(item.id);
                            return (
                                <tr key={idx} className="break-inside-avoid">
                                    <td className="px-3 py-2 border-r font-medium align-top text-xs">{item.kegiatan_benahi}</td>
                                    <td className="px-3 py-2 border-r text-xs align-top">
                                        <div className="mb-1"><span className="text-emerald-700 font-bold">+:</span> {ev?.dampak_program || '-'}</div>
                                        <div><span className="text-rose-700 font-bold">-:</span> {ev?.kekurangan_program || '-'}</div>
                                    </td>
                                    <td className="px-3 py-2 text-xs align-top">
                                        {ev ? (
                                            <div>
                                                <span className={`font-bold px-1.5 py-0.5 rounded border text-[10px] ${ev.tindak_lanjut === 'LANJUT' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
                                                    {ev.tindak_lanjut}
                                                </span>
                                                <div className="mt-1 italic text-slate-600 text-[10px]">
                                                    {ev.tindak_lanjut === 'LANJUT' ? ev.deskripsi_tambahan : ev.rencana_program_baru}
                                                </div>
                                            </div>
                                        ) : '-'}
                                    </td>
                                </tr>
                            );
                        })
                        )}
                    </tbody>
                    </table>
                </div>
            </div>
            
            {/* Tanda Tangan */}
            <div className="mt-8 pt-4 page-break-inside-avoid font-serif">
               {/* Baris 1: Komite & Kepala Sekolah */}
               <div className="flex justify-between text-center text-sm mb-8">
                  <div className="w-1/3">
                     <p className="mb-20">Menyetujui,<br/>Komite Sekolah</p>
                     <p className="font-bold border-b border-black inline-block min-w-[150px]"></p>
                  </div>
                  <div className="w-1/3">
                     <p className="mb-2">Ditetapkan di: {schoolData.kabupaten.replace('Kab. ', '')}</p>
                     <p className="mb-20">Kepala Sekolah</p>
                     <p className="font-bold underline mb-1">{user.name}</p>
                     <p>NIP. {user.nip || '...................................'}</p>
                  </div>
               </div>
               
               {/* Baris 2: Pengawas (Tengah Bawah) */}
               <div className="flex justify-center text-center text-sm">
                  <div className="w-1/3">
                     <p className="mb-20">Mengetahui,<br/>Pengawas Sekolah</p>
                     <p className="font-bold underline mb-1">{pengawas ? pengawas.name : '(...................................)'}</p>
                     <p>NIP. {pengawas?.nip || '...................................'}</p>
                  </div>
               </div>
            </div>

            {/* FOOTER CATATAN */}
            <div className="mt-8 pt-4 border-t-2 border-slate-300 text-[10px] text-slate-500 font-mono italic">
               <p className="font-bold text-slate-700 mb-1 not-italic">CATATAN SISTEM:</p>
               <ul className="list-disc list-inside space-y-0.5">
                   <li>Bukti Perencanaan Berbasis Data telah dilakukan.</li>
                   <li>Catatan ini dicetak dari Web Aplikasi Perencanaan Berbasis Data BPMP Papua Barat.</li>
                   <li>Tanggal Unduh: {currentDate}.</li>
               </ul>
            </div>

          </div>
      </div>
    </div>
  );
};
