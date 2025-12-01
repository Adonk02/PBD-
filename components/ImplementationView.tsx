
import React, { useState } from 'react';
import { User, RKTItem, ProgramImplementation } from '../types';
import { getRKTByNPSN, saveImplementation, getImplementationByRKTId } from '../services/mockData';
import { Card } from './ui/Card';
import { PlayCircle, ExternalLink, Download, Printer, Loader2 } from 'lucide-react';

interface ImplementationViewProps {
  user: User;
}

const MONTHS = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const PIC_ROLES = [
    'Waksek Kurikulum',
    'Waksek Kesiswaan',
    'Waksek Sarana dan Prasarana',
    'Waksek Humas',
    'Ketua Jurusan',
    'Kepala Laboratorium',
    'Kepala Bengkel',
    'Kepala Perpustakaan',
    'Tim',
    'Guru'
];

export const ImplementationView: React.FC<ImplementationViewProps> = ({ user }) => {
  const rktItems = getRKTByNPSN(user.scopeId);
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    const element = document.getElementById('implementation-report');
    
    // @ts-ignore
    if (typeof html2pdf === 'undefined') {
      alert('Library PDF belum dimuat. Silakan refresh halaman.');
      setIsGenerating(false);
      return;
    }

    const opt = {
      margin:       [0.5, 0.5],
      filename:     `Laporan_Keterlaksanaan_${user.name}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'landscape' }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
      setIsGenerating(false);
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg">
                <PlayCircle className="text-emerald-600" size={24} />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Keterlaksanaan Program</h1>
                <p className="text-slate-500">Laporkan realisasi kegiatan RKT yang telah direncanakan.</p>
            </div>
        </div>
        <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium disabled:opacity-50"
        >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
            Unduh Rekap PDF
        </button>
      </div>
      
      {/* Input Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rktItems.length === 0 ? (
            <div className="col-span-full p-8 text-center text-slate-500 bg-slate-50 rounded-lg">
                Belum ada RKT yang disusun. Silakan selesaikan Perencanaan terlebih dahulu.
            </div>
        ) : (
            rktItems.map(item => (
                <ImplementationCard key={item.id} rktItem={item} triggerUpdate={() => setUpdateTrigger(prev => prev + 1)} />
            ))
        )}
      </div>

      {/* Summary Table for Report/PDF */}
      <div className="mt-8">
        <Card title="Rekapitulasi Keterlaksanaan Program" className="overflow-hidden">
            <div id="implementation-report" className="p-2">
                <div className="mb-4 hidden print:block text-center">
                    <h3 className="text-lg font-bold">Laporan Keterlaksanaan Program</h3>
                    <p>{user.name}</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse border border-slate-200">
                        <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-xs">
                            <tr>
                                <th className="border p-3">Kegiatan Benahi (RKT)</th>
                                <th className="border p-3">Tujuan Program</th>
                                <th className="border p-3">Waktu</th>
                                <th className="border p-3">Penanggung Jawab</th>
                                <th className="border p-3">Hambatan / Kendala</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rktItems.length === 0 ? (
                                <tr><td colSpan={5} className="p-4 text-center border">Tidak ada data</td></tr>
                            ) : (
                                rktItems.map(item => {
                                    const impl = getImplementationByRKTId(item.id);
                                    return (
                                        <tr key={item.id} className="hover:bg-slate-50">
                                            <td className="border p-3 font-medium">{item.kegiatan_benahi}</td>
                                            <td className="border p-3">{impl?.tujuan_program || '-'}</td>
                                            <td className="border p-3">{impl?.waktu_pelaksanaan || '-'}</td>
                                            <td className="border p-3">{impl?.penanggung_jawab || '-'}</td>
                                            <td className="border p-3 text-rose-700">{impl?.hambatan_kendala || '-'}</td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Card>
      </div>
    </div>
  );
};

const ImplementationCard: React.FC<{rktItem: RKTItem, triggerUpdate: () => void}> = ({ rktItem, triggerUpdate }) => {
  const existingData = getImplementationByRKTId(rktItem.id);
  const [isEditing, setIsEditing] = useState(false);
  const [data, setData] = useState<Partial<ProgramImplementation>>(existingData || {
    tujuan_program: '',
    waktu_pelaksanaan: '',
    penanggung_jawab: '',
    hambatan_kendala: '',
    link_dokumentasi: ''
  });

  const handleSave = () => {
    saveImplementation({
      rkt_id: rktItem.id,
      tujuan_program: data.tujuan_program!,
      waktu_pelaksanaan: data.waktu_pelaksanaan!,
      penanggung_jawab: data.penanggung_jawab!,
      hambatan_kendala: data.hambatan_kendala!,
      link_dokumentasi: data.link_dokumentasi!
    });
    setIsEditing(false);
    triggerUpdate();
  };

  if (!isEditing && existingData) {
     return (
        <Card className="h-full border-t-4 border-t-emerald-500">
           <div className="mb-4">
              <h4 className="font-bold text-slate-800 mb-1">{rktItem.kegiatan_benahi}</h4>
              <p className="text-xs text-slate-500 bg-slate-100 inline-block px-2 py-1 rounded">Masalah: {rktItem.indikator_identifikasi}</p>
           </div>
           
           <div className="space-y-3 text-sm">
             <div>
               <span className="text-xs font-semibold text-slate-500 block">Tujuan</span>
               <p>{existingData.tujuan_program}</p>
             </div>
             <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Waktu</span>
                  <p>{existingData.waktu_pelaksanaan}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">PJ</span>
                  <p>{existingData.penanggung_jawab}</p>
                </div>
             </div>
             <div>
               <span className="text-xs font-semibold text-slate-500 block">Hambatan</span>
               <p className="text-rose-600">{existingData.hambatan_kendala || '-'}</p>
             </div>
             {existingData.link_dokumentasi && (
                <a href={existingData.link_dokumentasi} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 text-xs hover:underline mt-2">
                   <ExternalLink size={12} /> Lihat Dokumentasi
                </a>
             )}
           </div>

           <button onClick={() => setIsEditing(true)} className="mt-4 w-full py-2 bg-slate-100 text-slate-600 text-sm rounded hover:bg-slate-200 font-medium">
              Edit Laporan
           </button>
        </Card>
     );
  }

  return (
    <Card className="h-full">
      <h4 className="font-bold text-slate-800 mb-2">{rktItem.kegiatan_benahi}</h4>
      <div className="space-y-3">
         <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">Tujuan Program</label>
            <input type="text" className="w-full p-2 border rounded text-sm text-slate-900" value={data.tujuan_program} onChange={e => setData({...data, tujuan_program: e.target.value})} placeholder="Tujuan spesifik..." />
         </div>
         <div className="grid grid-cols-2 gap-2">
            <div>
               <label className="text-xs font-medium text-slate-700 block mb-1">Waktu Pelaksanaan</label>
               <select 
                  className="w-full p-2 border rounded text-sm bg-white text-slate-900 font-medium" 
                  value={data.waktu_pelaksanaan} 
                  onChange={e => setData({...data, waktu_pelaksanaan: e.target.value})}
               >
                  <option value="">Pilih Bulan...</option>
                  {MONTHS.map(m => (
                      <option key={m} value={m}>{m}</option>
                  ))}
               </select>
            </div>
            <div>
               <label className="text-xs font-medium text-slate-700 block mb-1">Penanggung Jawab</label>
               <select 
                  className="w-full p-2 border rounded text-sm bg-white text-slate-900 font-medium" 
                  value={data.penanggung_jawab} 
                  onChange={e => setData({...data, penanggung_jawab: e.target.value})}
               >
                  <option value="">Pilih PJ...</option>
                  {PIC_ROLES.map(role => (
                      <option key={role} value={role}>{role}</option>
                  ))}
               </select>
            </div>
         </div>
         <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">Hambatan/Kendala</label>
            <textarea className="w-full p-2 border rounded text-sm text-slate-900" rows={2} value={data.hambatan_kendala} onChange={e => setData({...data, hambatan_kendala: e.target.value})} placeholder="Tuliskan kendala..." />
         </div>
         <div>
            <label className="text-xs font-medium text-slate-700 block mb-1">Link Dokumentasi (Drive/Foto)</label>
            <input type="text" className="w-full p-2 border rounded text-sm text-slate-900" value={data.link_dokumentasi} onChange={e => setData({...data, link_dokumentasi: e.target.value})} placeholder="https://..." />
         </div>
         <div className="flex gap-2 mt-2">
            <button onClick={handleSave} className="flex-1 py-2 bg-emerald-600 text-white rounded text-sm font-medium hover:bg-emerald-700">Simpan</button>
            {existingData && <button onClick={() => setIsEditing(false)} className="px-3 py-2 border rounded text-sm">Batal</button>}
         </div>
      </div>
    </Card>
  );
}
