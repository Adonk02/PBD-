
import React, { useState, useEffect } from 'react';
import { User, CoachingPlan, CoachingDocumentation, CoachingRecommendation } from '../types';
import { 
    getSchoolsByDistrict, getCoachingPlans, getCoachingDocs, getCoachingRecs,
    getRKTByNPSN, getAllRKASByNPSN, getImplementationByRKTId, getEvaluationByRKTId
} from '../services/mockData';
import { Card } from './ui/Card';
import { Download, FileText, Loader2 } from 'lucide-react';

interface PengawasReportProps {
  user: User;
}

type ReportType = 'program_pendampingan' | 'pendampingan_perencanaan' | 'pendampingan_pelaksanaan' | 'evaluasi_tindak_lanjut';

export const PengawasReport: React.FC<PengawasReportProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<ReportType>('program_pendampingan');
  const [schools, setSchools] = useState<User[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Data State
  const [plans, setPlans] = useState<CoachingPlan[]>([]);
  const [docs, setDocs] = useState<CoachingDocumentation[]>([]);
  const [recs, setRecs] = useState<CoachingRecommendation[]>([]);

  const LOGO_URL = "https://iili.io/fnat3mX.png";

  useEffect(() => {
    if (user.district) {
      setSchools(getSchoolsByDistrict(user.district));
    }
    setPlans(getCoachingPlans(user.id));
    setDocs(getCoachingDocs(user.id));
    setRecs(getCoachingRecs(user.id));
  }, [user]);

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    const element = document.getElementById('printable-report');
    
    // @ts-ignore
    if (typeof html2pdf === 'undefined') {
      alert('Library PDF belum dimuat. Silakan refresh halaman.');
      setIsGenerating(false);
      return;
    }

    const titleSlug = getReportTitle().replace(/\s+/g, '_');

    const opt = {
      margin:       [0.3, 0.3],
      filename:     `${titleSlug}_${user.name}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'a4', orientation: activeTab === 'program_pendampingan' ? 'landscape' : 'portrait' },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
      setIsGenerating(false);
    });
  };

  const getReportTitle = () => {
    switch (activeTab) {
        case 'program_pendampingan': return 'LAPORAN PROGRAM PENDAMPINGAN';
        case 'pendampingan_perencanaan': return 'LAPORAN PENDAMPINGAN PERENCANAAN';
        case 'pendampingan_pelaksanaan': return 'LAPORAN PENDAMPINGAN PELAKSANAAN';
        case 'evaluasi_tindak_lanjut': return 'LAPORAN EVALUASI & TINDAK LANJUT';
    }
  };

  const getPriorityColor = (priority: string) => {
      switch(priority) {
          case 'Utama': return 'bg-rose-500 text-white border-rose-600';
          case 'Menengah': return 'bg-amber-300 text-slate-900 border-amber-400';
          case 'Akhir': return 'bg-emerald-500 text-white border-emerald-600';
          default: return 'bg-slate-100 text-black border-slate-200';
      }
  };

  const getPriorityLabel = (priority: string) => {
       if (priority === 'Utama') return 'Prioritas Utama';
       if (priority === 'Menengah') return 'Prioritas Menengah';
       if (priority === 'Akhir') return 'Prioritas Akhir';
       return priority;
  };

  // Helper to render lists from textarea inputs
  const renderList = (text: string) => {
    if (!text) return '-';
    const items = text.split('\n').filter(i => i.trim() && i.trim() !== '•');
    if (items.length === 0) return '-';
    
    return (
        <ul className="list-disc list-outside ml-4 space-y-1">
            {items.map((item, idx) => (
                <li key={idx}>{item.replace(/^[•\-\*]\s*/, '')}</li>
            ))}
        </ul>
    );
  };

  // Helper to get Plan for a specific school (or return null if none)
  const getSchoolPlan = (npsn: string) => plans.find(p => p.npsn_sekolah === npsn);

  const currentDate = "Senin, 1 Desember 2025";

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan Pengawas</h1>
          <p className="text-slate-500">Unduh dokumen laporan hasil pendampingan.</p>
        </div>
        <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
        >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
            {isGenerating ? 'Memproses PDF...' : 'Download Laporan'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap space-x-1 border-b border-slate-200 overflow-x-auto">
        <button onClick={() => setActiveTab('program_pendampingan')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'program_pendampingan' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          1. Program Pendampingan
        </button>
        <button onClick={() => setActiveTab('pendampingan_perencanaan')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'pendampingan_perencanaan' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          2. Pendampingan Perencanaan
        </button>
        <button onClick={() => setActiveTab('pendampingan_pelaksanaan')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'pendampingan_pelaksanaan' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          3. Pendampingan Pelaksanaan
        </button>
        <button onClick={() => setActiveTab('evaluasi_tindak_lanjut')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'evaluasi_tindak_lanjut' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          4. Evaluasi & Tindak Lanjut
        </button>
      </div>

      {/* Printable Area Wrapper */}
      <div className="overflow-auto bg-slate-100 p-4 border rounded-lg">
        <div id="printable-report" className="bg-white p-8 md:p-12 shadow-sm max-w-5xl mx-auto min-h-[800px] text-slate-900">
            
            {/* KOP SURAT (Formal Header) */}
            <div className="flex items-center justify-between border-b-4 border-double border-black pb-4 mb-8">
               <div className="w-24 shrink-0 flex items-center justify-center">
                    <img src={LOGO_URL} alt="Logo" className="w-20 h-auto object-contain" />
               </div>
               <div className="flex-1 text-center px-4 font-serif">
                    <h3 className="text-lg font-medium uppercase tracking-wide">PEMERINTAH DAERAH KABUPATEN {user.district?.replace('Kab. ', '')?.toUpperCase() || '...'}</h3>
                    <h1 className="text-2xl font-bold uppercase tracking-wider my-1">DINAS PENDIDIKAN DAN KEBUDAYAAN</h1>
                    <p className="text-sm font-normal italic">Alamat: Komplek Perkantoran Pemerintah Daerah Kabupaten {user.district?.replace('Kab. ', '')}</p>
               </div>
               {/* Spacer to center text */}
               <div className="w-24"></div> 
            </div>

            {/* Title Section */}
            <div className="text-center mb-8">
               <h2 className="text-xl font-bold uppercase underline decoration-2 underline-offset-4">{getReportTitle()}</h2>
               <p className="text-sm text-slate-600 mt-2">Tahun Anggaran {new Date().getFullYear() + 1}</p>
            </div>

            {/* 1. Laporan Program Pendampingan */}
            {activeTab === 'program_pendampingan' && (
                <div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse border border-slate-400">
                            <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[11px]">
                                <tr>
                                    <th className="p-2 border border-slate-400 w-24 text-center">Prioritas</th>
                                    <th className="p-2 border border-slate-400 w-1/5">Satuan Pendidikan</th>
                                    <th className="p-2 border border-slate-400 w-1/6">Strategi</th>
                                    <th className="p-2 border border-slate-400 w-1/6">Metode</th>
                                    <th className="p-2 border border-slate-400">Deskripsi/Kebutuhan</th>
                                    <th className="p-2 border border-slate-400 w-1/6">Target</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schools.length === 0 ? (
                                    <tr><td colSpan={6} className="p-8 text-center text-slate-500 border border-slate-400 italic">Tidak ada sekolah binaan.</td></tr>
                                ) : (
                                    // Iterate through ALL schools to show full recapitulation
                                    schools.sort((a,b) => {
                                        // Sort schools by plan priority if plan exists, else put at bottom
                                        const pA = getSchoolPlan(a.scopeId);
                                        const pB = getSchoolPlan(b.scopeId);
                                        const priorityOrder: Record<string, number> = { 'Utama': 1, 'Menengah': 2, 'Akhir': 3 };
                                        const valA = pA ? (priorityOrder[pA.skala_prioritas] || 99) : 999;
                                        const valB = pB ? (priorityOrder[pB.skala_prioritas] || 99) : 999;
                                        return valA - valB;
                                    }).map(school => {
                                        const plan = getSchoolPlan(school.scopeId);
                                        
                                        if (!plan) {
                                            // Empty State Row for Recapitulation
                                            return (
                                                <tr key={school.scopeId} className="bg-red-50">
                                                    <td className="p-2 border border-slate-400 text-center font-bold text-xs text-red-500">Belum Disusun</td>
                                                    <td className="p-2 border border-slate-400 font-bold text-xs text-slate-800">{school.name}</td>
                                                    <td colSpan={4} className="p-2 border border-slate-400 text-center text-xs text-red-400 italic">
                                                        Data rencana pendampingan belum dilengkapi
                                                    </td>
                                                </tr>
                                            );
                                        }

                                        return (
                                            <tr key={plan.id}>
                                                <td className={`p-2 border border-slate-400 text-center font-bold align-middle text-xs ${getPriorityColor(plan.skala_prioritas)}`}>
                                                    {getPriorityLabel(plan.skala_prioritas)}
                                                </td>
                                                <td className="p-2 border border-slate-400 font-bold align-top text-slate-800 text-xs">{school.name}</td>
                                                <td className="p-2 border border-slate-400 align-top text-slate-800 text-xs">{plan.strategi_pendampingan}</td>
                                                <td className="p-2 border border-slate-400 align-top text-slate-800 text-xs">{plan.metode_pendampingan}</td>
                                                <td className="p-2 border border-slate-400 align-top text-slate-700 leading-relaxed text-xs">
                                                    {renderList(plan.deskripsi_kebutuhan)}
                                                </td>
                                                <td className="p-2 border border-slate-400 align-top text-slate-700 leading-relaxed text-xs">
                                                    {renderList(plan.target_luaran)}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 2. Laporan Pendampingan Perencanaan (UPDATED) */}
            {activeTab === 'pendampingan_perencanaan' && (
                <div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse border border-slate-400">
                            <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-xs">
                                <tr>
                                    <th className="p-3 border border-slate-400 w-1/4">Sekolah & Status</th>
                                    <th className="p-3 border border-slate-400 w-1/2">Rincian 5 Langkah Pendampingan</th>
                                    <th className="p-3 border border-slate-400 w-1/6">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schools.map(school => {
                                    const rkt = getRKTByNPSN(school.scopeId);
                                    const rkas = getAllRKASByNPSN(school.scopeId);
                                    let statusDoc = 'Belum Mulai';
                                    if (rkt.length > 0) statusDoc = 'Draft RKT';
                                    if (rkas.length > 0) statusDoc = 'RKT & RKAS Final';
                                    
                                    // Get all docs for this phase
                                    const schoolDocs = docs.filter(d => d.npsn_sekolah === school.scopeId && d.fase === 'PERENCANAAN');
                                    
                                    if (schoolDocs.length === 0) {
                                         return (
                                            <tr key={school.id}>
                                                <td className="p-3 border border-slate-400 align-top">
                                                    <div className="font-bold text-slate-800">{school.name}</div>
                                                    <div className="text-xs text-slate-500 mt-1">Status: {statusDoc}</div>
                                                </td>
                                                <td className="p-3 border border-slate-400 text-center text-slate-400 italic align-top">Belum ada laporan pendampingan tersimpan.</td>
                                                <td className="p-3 border border-slate-400 text-center align-top">-</td>
                                            </tr>
                                         );
                                    }

                                    // Render multiple rows if multiple docs exists, or just concatenate
                                    return schoolDocs.map((doc, idx) => (
                                        <tr key={doc.id}>
                                            <td className="p-3 border border-slate-400 align-top">
                                                {idx === 0 && (
                                                    <>
                                                        <div className="font-bold text-slate-800">{school.name}</div>
                                                        <span className={`mt-2 inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                                            statusDoc === 'RKT & RKAS Final' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                            statusDoc === 'Draft RKT' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-500 border-slate-200'
                                                        }`}>
                                                            {statusDoc}
                                                        </span>
                                                    </>
                                                )}
                                            </td>
                                            <td className="p-3 border border-slate-400 text-slate-800 align-top bg-white">
                                                <div className="whitespace-pre-wrap font-mono text-xs leading-relaxed font-medium">
                                                    {doc.catatan_pendampingan}
                                                </div>
                                            </td>
                                            <td className="p-3 border border-slate-400 align-top text-xs">{doc.tanggal_realisasi}</td>
                                        </tr>
                                    ));
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 3. Laporan Pendampingan Pelaksanaan */}
            {activeTab === 'pendampingan_pelaksanaan' && (
                <div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse border border-slate-400">
                            <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-xs">
                                <tr>
                                    <th className="p-3 border border-slate-400 w-1/4">Sekolah</th>
                                    <th className="p-3 border border-slate-400 w-1/6">Progres Realisasi</th>
                                    <th className="p-3 border border-slate-400 w-1/3">Catatan Monitoring</th>
                                    <th className="p-3 border border-slate-400 w-1/6">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schools.map(school => {
                                    const rkt = getRKTByNPSN(school.scopeId);
                                    const rktIds = rkt.map(r => r.id);
                                    let implCount = 0;
                                    rktIds.forEach(id => { if(getImplementationByRKTId(id)) implCount++; });
                                    const progress = rkt.length > 0 ? Math.round((implCount / rkt.length) * 100) : 0;
                                    
                                    // Get all docs for this phase
                                    const schoolDocs = docs.filter(d => d.npsn_sekolah === school.scopeId && d.fase === 'PELAKSANAAN');

                                    if (schoolDocs.length === 0) {
                                         return (
                                            <tr key={school.id}>
                                                <td className="p-3 border border-slate-400 font-bold">{school.name}</td>
                                                <td className="p-3 border border-slate-400">
                                                    <div className="text-xs font-bold mb-1">{progress}% Terealisasi</div>
                                                    <div className="w-full bg-slate-200 h-1.5 rounded-full">
                                                        <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                                    </div>
                                                </td>
                                                <td className="p-3 border border-slate-400 text-center text-slate-400 italic">-</td>
                                                <td className="p-3 border border-slate-400 text-center">-</td>
                                            </tr>
                                         );
                                    }

                                    return schoolDocs.map((doc, idx) => (
                                        <tr key={doc.id}>
                                            <td className="p-3 border border-slate-400">
                                                {idx === 0 && (
                                                    <>
                                                        <div className="font-bold text-slate-800">{school.name}</div>
                                                        <div className="text-xs text-slate-500">Total Program: {rkt.length}</div>
                                                    </>
                                                )}
                                            </td>
                                            <td className="p-3 border border-slate-400">
                                                {idx === 0 && (
                                                    <>
                                                        <div className="text-xs font-bold mb-1">{progress}% Terealisasi</div>
                                                        <div className="w-full bg-slate-200 h-1.5 rounded-full">
                                                            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                                        </div>
                                                    </>
                                                )}
                                            </td>
                                            <td className="p-3 border border-slate-400 text-slate-700">
                                                {doc.catatan_pendampingan}
                                            </td>
                                            <td className="p-3 border border-slate-400">{doc.tanggal_realisasi}</td>
                                        </tr>
                                    ));
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* 4. Laporan Evaluasi dan Tindak Lanjut */}
            {activeTab === 'evaluasi_tindak_lanjut' && (
                <div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse border border-slate-400">
                            <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-xs">
                                <tr>
                                    <th className="p-3 border border-slate-400 w-1/4">Sekolah</th>
                                    <th className="p-3 border border-slate-400 w-1/4">Hasil Evaluasi Internal</th>
                                    <th className="p-3 border border-slate-400 w-1/3">Rekomendasi Pengawas (Ke Dinas)</th>
                                    <th className="p-3 border border-slate-400 w-1/6">Tanggal Input</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schools.map(school => {
                                    const rkt = getRKTByNPSN(school.scopeId);
                                    let lanjutCount = 0;
                                    let gantiCount = 0;
                                    rkt.forEach(r => {
                                        const ev = getEvaluationByRKTId(r.id);
                                        if(ev?.tindak_lanjut === 'LANJUT') lanjutCount++;
                                        if(ev?.tindak_lanjut === 'GANTI') gantiCount++;
                                    });
                                    const rec = recs.find(r => r.npsn_sekolah === school.scopeId);

                                    return (
                                        <tr key={school.id}>
                                            <td className="p-3 border border-slate-400">
                                                <div className="font-bold text-slate-800">{school.name}</div>
                                            </td>
                                            <td className="p-3 border border-slate-400 text-xs">
                                                {lanjutCount + gantiCount === 0 ? (
                                                    <span className="text-slate-400">Belum Evaluasi</span>
                                                ) : (
                                                    <ul className="list-disc list-inside">
                                                        <li className="text-emerald-700"><b>{lanjutCount}</b> Program Dilanjut</li>
                                                        <li className="text-amber-700"><b>{gantiCount}</b> Program Diganti</li>
                                                    </ul>
                                                )}
                                            </td>
                                            <td className="p-3 border border-slate-400">
                                                {rec ? (
                                                    <div className="text-xs">
                                                        <div className="mb-1"><span className="font-bold text-slate-600">Masalah:</span> {rec.masalah_utama}</div>
                                                        <div className="bg-blue-50 p-2 rounded border border-blue-100 text-blue-800 italic">
                                                            " {rec.rekomendasi_dinas} "
                                                        </div>
                                                    </div>
                                                ) : '-'}
                                            </td>
                                            <td className="p-3 border border-slate-400">{rec ? rec.tanggal_input : '-'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Footer / Signature Block */}
            <div className="mt-16 flex justify-end page-break-inside-avoid">
                 <div className="w-64 text-center">
                    <p className="mb-1 font-medium">{user.district?.replace('Kab.', 'Kabupaten')}, {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
                    <p className="font-bold mb-24">Pengawas Sekolah</p>
                    
                    <p className="font-bold underline decoration-1 underline-offset-2 uppercase">{user.name}</p>
                    <p className="text-sm">NIP. {user.nip || '........................................'}</p>
                 </div>
            </div>

            {/* FOOTER CATATAN SISTEM - NEW */}
            <div className="mt-8 pt-4 border-t-2 border-slate-300 text-[10px] text-slate-500 font-mono italic page-break-inside-avoid">
               <p className="font-bold text-slate-700 mb-1 not-italic">CATATAN SISTEM:</p>
               <ul className="list-disc list-inside space-y-0.5">
                   <li>Bukti Pendampingan Perencanaan Berbasis Data telah dilakukan ke satuan pendidikan.</li>
                   <li>Catatan ini dicetak dari Web Aplikasi Perencanaan Berbasis Data BPMP Papua Barat.</li>
                   <li>Tanggal Unduh: {currentDate}.</li>
               </ul>
            </div>

        </div>
      </div>
    </div>
  );
};
