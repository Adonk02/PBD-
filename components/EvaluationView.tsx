
import React, { useState } from 'react';
import { User, RKTItem, ProgramEvaluation } from '../types';
import { getRKTByNPSN, saveEvaluation, getEvaluationByRKTId } from '../services/mockData';
import { Card } from './ui/Card';
import { CheckSquare, Download, Loader2 } from 'lucide-react';

interface EvaluationViewProps {
  user: User;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({ user }) => {
  const rktItems = getRKTByNPSN(user.scopeId);
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    const element = document.getElementById('evaluation-report');
    
    // @ts-ignore
    if (typeof html2pdf === 'undefined') {
      alert('Library PDF belum dimuat. Silakan refresh halaman.');
      setIsGenerating(false);
      return;
    }

    const opt = {
      margin:       [0.5, 0.5],
      filename:     `Laporan_Evaluasi_${user.name}.pdf`,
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
             <div className="p-2 bg-rose-100 rounded-lg">
                <CheckSquare className="text-rose-600" size={24} />
             </div>
             <div>
                <h1 className="text-2xl font-bold text-slate-900">Evaluasi & Tindak Lanjut</h1>
                <p className="text-slate-500">Refleksi dampak program dan rencana perbaikan/penggantian program.</p>
             </div>
        </div>
        <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition font-medium disabled:opacity-50"
        >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
            Unduh Rekap PDF
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {rktItems.length === 0 ? (
            <div className="col-span-full p-8 text-center text-slate-500 bg-slate-50 rounded-lg">
                Belum ada RKT untuk dievaluasi.
            </div>
         ) : (
            rktItems.map(item => (
               <EvaluationCard key={item.id} rktItem={item} triggerUpdate={() => setUpdateTrigger(prev => prev + 1)} />
            ))
         )}
      </div>

      {/* Summary Table for Report/PDF */}
      <div className="mt-8">
        <Card title="Rekapitulasi Evaluasi Program" className="overflow-hidden">
            <div id="evaluation-report" className="p-2">
                <div className="mb-4 hidden print:block text-center">
                    <h3 className="text-lg font-bold">Laporan Evaluasi & Tindak Lanjut</h3>
                    <p>{user.name}</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse border border-slate-200">
                        <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-xs">
                            <tr>
                                <th className="border p-3">Kegiatan Benahi</th>
                                <th className="border p-3">Dampak Program</th>
                                <th className="border p-3">Kekurangan</th>
                                <th className="border p-3 w-32">Status</th>
                                <th className="border p-3">Rencana Tindak Lanjut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rktItems.length === 0 ? (
                                <tr><td colSpan={5} className="p-4 text-center border">Tidak ada data</td></tr>
                            ) : (
                                rktItems.map(item => {
                                    const ev = getEvaluationByRKTId(item.id);
                                    return (
                                        <tr key={item.id} className="hover:bg-slate-50 align-top">
                                            <td className="border p-3 font-medium">{item.kegiatan_benahi}</td>
                                            <td className="border p-3 text-emerald-800">{ev?.dampak_program || '-'}</td>
                                            <td className="border p-3 text-rose-800">{ev?.kekurangan_program || '-'}</td>
                                            <td className="border p-3">
                                                {ev ? (
                                                     <span className={`text-xs px-2 py-1 rounded font-bold border block text-center ${ev.tindak_lanjut === 'LANJUT' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                        {ev.tindak_lanjut === 'LANJUT' ? 'LANJUT' : 'GANTI'}
                                                     </span>
                                                ) : '-'}
                                            </td>
                                            <td className="border p-3">
                                                {ev?.tindak_lanjut === 'LANJUT' ? ev.deskripsi_tambahan : ev?.rencana_program_baru || '-'}
                                            </td>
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

const EvaluationCard: React.FC<{rktItem: RKTItem, triggerUpdate: () => void}> = ({ rktItem, triggerUpdate }) => {
  const existingData = getEvaluationByRKTId(rktItem.id);
  const [isEditing, setIsEditing] = useState(false);
  const [data, setData] = useState<Partial<ProgramEvaluation>>(existingData || {
    dampak_program: '',
    kekurangan_program: '',
    tindak_lanjut: 'LANJUT',
    deskripsi_tambahan: '',
    rencana_program_baru: ''
  });

  const handleSave = () => {
    saveEvaluation({
      rkt_id: rktItem.id,
      dampak_program: data.dampak_program!,
      kekurangan_program: data.kekurangan_program!,
      tindak_lanjut: data.tindak_lanjut as 'LANJUT' | 'GANTI',
      deskripsi_tambahan: data.deskripsi_tambahan,
      rencana_program_baru: data.rencana_program_baru
    });
    setIsEditing(false);
    triggerUpdate();
  };

  const handleCheck = (type: 'LANJUT' | 'GANTI') => {
      setData({...data, tindak_lanjut: type});
  };

  if (!isEditing && existingData) {
     return (
       <Card className={`h-full border-t-4 ${existingData.tindak_lanjut === 'LANJUT' ? 'border-t-blue-500' : 'border-t-amber-500'}`}>
          <div className="mb-4">
              <h4 className="font-bold text-slate-800 mb-1">{rktItem.kegiatan_benahi}</h4>
              <div className="flex items-center gap-2">
                 <span className={`text-xs px-2 py-0.5 rounded font-bold border ${existingData.tindak_lanjut === 'LANJUT' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                   {existingData.tindak_lanjut === 'LANJUT' ? 'DILANJUTKAN' : 'DIGANTI'}
                 </span>
              </div>
           </div>

           <div className="space-y-3 text-sm">
             <div className="grid grid-cols-1 gap-4">
                <div>
                   <span className="text-xs font-semibold text-emerald-600 block">Dampak Positif</span>
                   <p className="whitespace-pre-wrap">{existingData.dampak_program}</p>
                </div>
                <div>
                   <span className="text-xs font-semibold text-rose-600 block">Kekurangan</span>
                   <p className="whitespace-pre-wrap">{existingData.kekurangan_program}</p>
                </div>
             </div>
             
             <div className="pt-3 border-t border-slate-100">
               <span className="text-xs font-semibold text-slate-500 block mb-1">
                  {existingData.tindak_lanjut === 'LANJUT' ? 'Rencana Perbaikan / Tambahan:' : 'Rencana Program Pengganti:'}
               </span>
               <p className="font-medium text-slate-800 whitespace-pre-wrap">
                  {existingData.tindak_lanjut === 'LANJUT' ? existingData.deskripsi_tambahan : existingData.rencana_program_baru}
               </p>
             </div>
           </div>
           
           <button onClick={() => setIsEditing(true)} className="mt-4 w-full py-2 bg-slate-100 text-slate-600 text-sm rounded hover:bg-slate-200 font-medium">
              Evaluasi Ulang
           </button>
       </Card>
     );
  }

  return (
    <Card className="h-full flex flex-col">
      <h4 className="font-bold text-slate-800 mb-4 text-lg">{rktItem.kegiatan_benahi}</h4>
      <div className="space-y-4 flex-1">
         <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">Dampak Program</label>
            <textarea 
                className="w-full p-3 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                rows={4} 
                value={data.dampak_program} 
                onChange={e => setData({...data, dampak_program: e.target.value})} 
                placeholder="Jelaskan dampak positif yang terjadi setelah program dilaksanakan..." 
            />
         </div>
         <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">Kekurangan Program</label>
            <textarea 
                className="w-full p-3 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                rows={4} 
                value={data.kekurangan_program} 
                onChange={e => setData({...data, kekurangan_program: e.target.value})} 
                placeholder="Jelaskan kendala atau kekurangan yang ditemukan..." 
            />
         </div>
         
         <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <label className="text-sm font-bold text-slate-700 block mb-3">Rencana Tindak Lanjut (Pilih Salah Satu):</label>
            <div className="space-y-3 mb-4">
               <label className="flex items-center gap-3 p-3 bg-white border rounded cursor-pointer hover:bg-blue-50 transition">
                  <input 
                      type="checkbox" 
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                      checked={data.tindak_lanjut === 'LANJUT'} 
                      onChange={() => handleCheck('LANJUT')} 
                  />
                  <div>
                      <span className="font-medium text-slate-800 block">Program Dilanjutkan</span>
                      <span className="text-xs text-slate-500">Program efektif dan perlu diteruskan tahun depan.</span>
                  </div>
               </label>

               <label className="flex items-center gap-3 p-3 bg-white border rounded cursor-pointer hover:bg-amber-50 transition">
                  <input 
                      type="checkbox" 
                      className="w-5 h-5 text-amber-600 rounded focus:ring-amber-500"
                      checked={data.tindak_lanjut === 'GANTI'} 
                      onChange={() => handleCheck('GANTI')} 
                  />
                  <div>
                      <span className="font-medium text-slate-800 block">Program Diganti</span>
                      <span className="text-xs text-slate-500">Program kurang efektif dan perlu diganti strategi baru.</span>
                  </div>
               </label>
            </div>

            {data.tindak_lanjut === 'LANJUT' ? (
               <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                  <label className="text-sm font-medium text-blue-700 block mb-2">Deskripsi Tambahan / Perbaikan</label>
                  <textarea 
                    className="w-full p-3 border border-blue-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                    rows={3}
                    value={data.deskripsi_tambahan || ''} 
                    onChange={e => setData({...data, deskripsi_tambahan: e.target.value})} 
                    placeholder="Apa yang akan ditingkatkan untuk periode berikutnya?" 
                  />
               </div>
            ) : (
               <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                  <label className="text-sm font-medium text-amber-700 block mb-2">Rencana Program Baru</label>
                  <textarea 
                    className="w-full p-3 border border-amber-200 rounded-md text-sm focus:ring-2 focus:ring-amber-500 outline-none" 
                    rows={3}
                    value={data.rencana_program_baru || ''} 
                    onChange={e => setData({...data, rencana_program_baru: e.target.value})} 
                    placeholder="Program apa yang lebih efektif untuk menggantikannya?" 
                  />
               </div>
            )}
         </div>

         <div className="flex gap-3 pt-4">
            <button onClick={handleSave} className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm transition">Simpan Evaluasi</button>
            {existingData && <button onClick={() => setIsEditing(false)} className="px-6 py-2.5 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition">Batal</button>}
         </div>
      </div>
    </Card>
  );
}
