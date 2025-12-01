

import React, { useState } from 'react';
import { RaporPendidikan, RKTItem, RKASItem, IndikatorRefleksi } from '../types';
import { 
  saveRKT, getRKTByNPSN, saveRKAS, getAllRKASByNPSN
} from '../services/mockData';
import { Card } from './ui/Card';
import { PlusCircle, Save, Banknote, ClipboardList, Layers, Wallet } from 'lucide-react';

interface PlanningModuleProps {
  schoolData: RaporPendidikan;
  suggestions: IndikatorRefleksi[];
  isDinas?: boolean; // Prop baru untuk mode Dinas
}

export const PlanningModule: React.FC<PlanningModuleProps> = ({ schoolData, suggestions, isDinas = false }) => {
  const [activeTab, setActiveTab] = useState<'rkt' | 'rkas'>('rkt');
  const [rktItems, setRktItems] = useState<RKTItem[]>(getRKTByNPSN(schoolData.npsn));
  const [rkasItems, setRkasItems] = useState<RKASItem[]>(getAllRKASByNPSN(schoolData.npsn));
  
  // NEW: Budget Ceiling State
  const [budgetCeiling, setBudgetCeiling] = useState<number>(0); 

  // Label Switching based on Role
  const budgetLabel = isDinas ? "SIPD" : "ARKAS";
  const budgetLongLabel = isDinas ? "Sistem Informasi Pembangunan Daerah" : "Anggaran Sekolah";
  
  // RKT Form State
  const [newRkt, setNewRkt] = useState<Partial<RKTItem>>({
    indikator_identifikasi: '',
    akar_masalah: '',
    kegiatan_benahi: '',
    penjelasan_kegiatan: '',
    butuh_biaya: false,
  });

  // RKAS/SIPD Form State
  const [newRkas, setNewRkas] = useState<Partial<RKASItem>>({
    rkt_id: '',
    kegiatan_arkas: '',
    uraian_kegiatan: '',
    bulan: 1,
    jumlah: 1,
    satuan: 'Paket',
    harga_satuan: 0,
  });

  // Handle Suggestion Selection
  const handleSuggestionSelect = (suggestion: IndikatorRefleksi) => {
    setNewRkt({
      ...newRkt,
      indikator_identifikasi: suggestion.indikator,
      akar_masalah: suggestion.akar_masalah_l2
    });
  };

  const handleAddRKT = () => {
    if (!newRkt.indikator_identifikasi || !newRkt.kegiatan_benahi) return;

    const saved = saveRKT({
      npsn: schoolData.npsn,
      tahun_rkt: new Date().getFullYear() + 1,
      indikator_identifikasi: newRkt.indikator_identifikasi!,
      akar_masalah: newRkt.akar_masalah || '',
      kegiatan_benahi: newRkt.kegiatan_benahi!,
      penjelasan_kegiatan: newRkt.penjelasan_kegiatan || '',
      butuh_biaya: newRkt.butuh_biaya || false,
      status: 'DRAFT'
    });

    setRktItems([...rktItems, saved]);
    setNewRkt({
      indikator_identifikasi: '',
      akar_masalah: '',
      kegiatan_benahi: '',
      penjelasan_kegiatan: '',
      butuh_biaya: false,
    });
  };

  const handleAddRKAS = () => {
    if (!newRkas.rkt_id || !newRkas.kegiatan_arkas) return;

    const total = (newRkas.jumlah || 0) * (newRkas.harga_satuan || 0);
    const saved = saveRKAS({
      rkt_id: newRkas.rkt_id!,
      kegiatan_arkas: newRkas.kegiatan_arkas!,
      uraian_kegiatan: newRkas.uraian_kegiatan || '',
      bulan: newRkas.bulan || 1,
      jumlah: newRkas.jumlah || 0,
      satuan: newRkas.satuan || 'Paket',
      harga_satuan: newRkas.harga_satuan || 0,
      total: total
    });

    setRkasItems([...rkasItems, saved]);
    setNewRkas({
      ...newRkas,
      kegiatan_arkas: '',
      uraian_kegiatan: '',
      jumlah: 1,
      harga_satuan: 0,
    });
  };

  // Filter RKT items that need budget for RKAS dropdown
  const rktNeedBudget = rktItems.filter(item => item.butuh_biaya);
  
  // Logic: Verify RKT Status
  const isApproved = rktItems.some(item => item.status === 'DISETUJUI');

  // Budget Calculations
  const totalPlanned = rkasItems.reduce((acc, curr) => acc + curr.total, 0);
  const remainingBudget = budgetCeiling - totalPlanned;

  return (
    <div className="space-y-6">
      
      {/* GLOBAL STATUS BANNER */}
      {isApproved && (
          <div className="bg-emerald-100 border-l-4 border-emerald-500 text-emerald-800 p-4 rounded shadow-sm flex items-center gap-3">
             <div className="bg-white p-1 rounded-full"><Save size={16} className="text-emerald-600"/></div>
             <div>
                <p className="font-bold">DOKUMEN DISETUJUI</p>
                <p className="text-sm">Rencana Kerja (RKT) sekolah telah diverifikasi dan disetujui oleh Pengawas.</p>
             </div>
          </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap space-x-1 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab('rkt')}
          className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'rkt'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <ClipboardList size={16} /> Lembar RKT
          </span>
        </button>
        <button
          onClick={() => setActiveTab('rkas')}
          className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'rkas'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <Banknote size={16} /> Rancangan {budgetLabel}
          </span>
        </button>
      </div>

      {/* RKT Content */}
      {activeTab === 'rkt' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <Card title="Input Rencana Kerja Tahunan" className="lg:col-span-1 h-fit">
            <div className="space-y-4">
              {suggestions.length > 0 && (
                 <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mb-2">
                    <span className="text-xs font-bold text-blue-700 uppercase block mb-2">Rekomendasi Masalah:</span>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((s, idx) => (
                        <button 
                           key={idx}
                           onClick={() => handleSuggestionSelect(s)}
                           className="text-xs bg-white border border-blue-200 text-blue-700 px-2 py-1 rounded hover:bg-blue-100 transition"
                        >
                          + {s.indikator}
                        </button>
                      ))}
                    </div>
                 </div>
              )}
            
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Identifikasi Masalah</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm"
                  value={newRkt.indikator_identifikasi}
                  onChange={e => setNewRkt({...newRkt, indikator_identifikasi: e.target.value})}
                >
                  <option value="">Pilih Indikator...</option>
                  <option value="Kemampuan Literasi">Kemampuan Literasi</option>
                  <option value="Kemampuan Numerasi">Kemampuan Numerasi</option>
                  <option value="Karakter">Karakter</option>
                  <option value="Iklim Keamanan Sekolah">Iklim Keamanan Sekolah</option>
                  <option value="Iklim Kebinekaan">Iklim Kebinekaan</option>
                  <option value="Kualitas Pembelajaran">Kualitas Pembelajaran</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Refleksi Akar Masalah</label>
                <input 
                  type="text" 
                  className="w-full p-2 border rounded-md text-sm"
                  placeholder="Contoh: Metode pembelajaran kurang interaktif..."
                  value={newRkt.akar_masalah}
                  onChange={e => setNewRkt({...newRkt, akar_masalah: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kegiatan Benahi (Nama Program)</label>
                <input 
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  placeholder="Contoh: Peningkatan Kompetensi Guru..."
                  value={newRkt.kegiatan_benahi}
                  onChange={e => setNewRkt({...newRkt, kegiatan_benahi: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Penjelasan Implementasi</label>
                <textarea 
                  className="w-full p-2 border rounded-md text-sm"
                  rows={3}
                  placeholder="Rincian spesifik kegiatan..."
                  value={newRkt.penjelasan_kegiatan}
                  onChange={e => setNewRkt({...newRkt, penjelasan_kegiatan: e.target.value})}
                />
              </div>

              <div className="flex items-center">
                <input 
                  type="checkbox" 
                  id="biaya"
                  className="h-4 w-4 text-blue-600 rounded"
                  checked={newRkt.butuh_biaya}
                  onChange={e => setNewRkt({...newRkt, butuh_biaya: e.target.checked})}
                />
                <label htmlFor="biaya" className="ml-2 text-sm text-slate-700 font-medium">Apakah Membutuhkan Biaya?</label>
              </div>

              <button 
                onClick={handleAddRKT}
                disabled={isApproved}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                <PlusCircle size={16} /> Simpan ke Tabel RKT
              </button>
            </div>
          </Card>

          {/* Table */}
          <Card title={`Dokumen RKT Tahun ${new Date().getFullYear() + 1}`} className="lg:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                  <tr>
                    <th className="px-4 py-3 w-1/4">Identifikasi & Refleksi</th>
                    <th className="px-4 py-3 w-1/4">Kegiatan Benahi</th>
                    <th className="px-4 py-3 w-1/3">Penjelasan Implementasi</th>
                    <th className="px-4 py-3 text-center">Biaya</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rktItems.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        Belum ada rencana kerja. Silakan isi form disamping.
                      </td>
                    </tr>
                  ) : (
                    rktItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 align-top">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 mb-1">{item.indikator_identifikasi}</div>
                          <div className="text-xs text-slate-500 bg-slate-100 p-1.5 rounded inline-block">Akar: {item.akar_masalah}</div>
                        </td>
                        <td className="px-4 py-3 font-medium text-blue-900">{item.kegiatan_benahi}</td>
                        <td className="px-4 py-3 text-slate-600 text-xs leading-relaxed">{item.penjelasan_kegiatan}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.butuh_biaya ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
                            {item.butuh_biaya ? 'YA' : 'TIDAK'}
                          </span>
                        </td>
                         <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* RKAS/SIPD Content */}
      {activeTab === 'rkas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {/* Form */}
           <Card title={`Input Rincian ${budgetLabel}`} className="lg:col-span-1 h-fit">
            <div className="space-y-4">
              
              {/* BUDGET CEILING INPUT */}
              <div className="bg-slate-800 text-white p-4 rounded-lg mb-2">
                 <div className="flex items-center gap-2 mb-2">
                    <Wallet size={16} className="text-emerald-400"/>
                    <span className="text-xs font-bold uppercase">Pagu Anggaran (BOP/BOS)</span>
                 </div>
                 <input 
                    type="number" 
                    placeholder="Masukkan Total Dana..."
                    className="w-full bg-slate-700 border-none text-white font-bold rounded p-1 mb-2 focus:ring-1 focus:ring-blue-500"
                    value={budgetCeiling || ''}
                    onChange={e => setBudgetCeiling(parseFloat(e.target.value))}
                 />
                 <div className="flex justify-between text-xs pt-2 border-t border-slate-600">
                    <span>Terencana: Rp {totalPlanned.toLocaleString('id-ID')}</span>
                    <span className={remainingBudget < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        Sisa: Rp {remainingBudget.toLocaleString('id-ID')}
                    </span>
                 </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-xs text-amber-800 mb-2">
                 Hanya kegiatan RKT yang ditandai <strong>"Butuh Biaya"</strong> yang muncul disini.
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sumber Kegiatan RKT</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm"
                  value={newRkas.rkt_id}
                  onChange={e => setNewRkas({...newRkas, rkt_id: e.target.value})}
                >
                  <option value="">Pilih Kegiatan RKT...</option>
                  {rktNeedBudget.map(r => (
                    <option key={r.id} value={r.id}>{r.kegiatan_benahi}</option>
                  ))}
                </select>
                {rktNeedBudget.length === 0 && <p className="text-xs text-red-500 mt-1">Belum ada RKT yang butuh biaya.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kode/Kegiatan {budgetLabel}</label>
                <input 
                  type="text" 
                  className="w-full p-2 border rounded-md text-sm"
                  placeholder={isDinas ? "Contoh: Sub Kegiatan Penyediaan..." : "Contoh: Belanja Alat Tulis Kantor"}
                  value={newRkas.kegiatan_arkas}
                  onChange={e => setNewRkas({...newRkas, kegiatan_arkas: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Uraian Barang/Jasa</label>
                <textarea 
                  className="w-full p-2 border rounded-md text-sm"
                  rows={2}
                  placeholder={isDinas ? "Rincian Belanja" : "Contoh: Kertas HVS A4 80gr"}
                  value={newRkas.uraian_kegiatan}
                  onChange={e => setNewRkas({...newRkas, uraian_kegiatan: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Vol</label>
                   <input type="number" className="w-full p-2 border rounded-md text-sm" value={newRkas.jumlah} onChange={e => setNewRkas({...newRkas, jumlah: parseInt(e.target.value)})} />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Satuan</label>
                   <input type="text" className="w-full p-2 border rounded-md text-sm" value={newRkas.satuan} onChange={e => setNewRkas({...newRkas, satuan: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Harga Satuan (Rp)</label>
                <input 
                  type="number" 
                  className="w-full p-2 border rounded-md text-sm"
                  value={newRkas.harga_satuan}
                  onChange={e => setNewRkas({...newRkas, harga_satuan: parseInt(e.target.value)})}
                />
              </div>

              <div className="p-3 bg-slate-100 rounded text-right">
                <span className="text-xs text-slate-500">Total Estimasi</span>
                <div className="text-lg font-bold text-slate-800">
                  Rp {((newRkas.jumlah || 0) * (newRkas.harga_satuan || 0)).toLocaleString('id-ID')}
                </div>
              </div>

              <button 
                onClick={handleAddRKAS}
                disabled={!newRkas.rkt_id || isApproved}
                className="w-full bg-emerald-600 text-white py-2 px-4 rounded-md hover:bg-emerald-700 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={16} /> Simpan ke Rancangan
              </button>
            </div>
           </Card>

           {/* Table */}
           <Card title={`Rancangan ${budgetLabel} (${budgetLongLabel})`} className="lg:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                  <tr>
                    <th className="px-4 py-3">Kegiatan {budgetLabel} & Uraian</th>
                    <th className="px-4 py-3">Vol</th>
                    <th className="px-4 py-3 text-right">Harga Satuan</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rkasItems.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                        Belum ada rancangan anggaran.
                      </td>
                    </tr>
                  ) : (
                    /* Group by RKT Items that need budget */
                    rktNeedBudget.map(rkt => {
                        const subItems = rkasItems.filter(i => i.rkt_id === rkt.id);
                        // Only show RKT headers if there are RKAS items or we want to show it's empty
                        if (subItems.length === 0) return null;

                        return (
                           <React.Fragment key={rkt.id}>
                              {/* Group Header */}
                              <tr className="bg-blue-50/50">
                                 <td colSpan={4} className="px-4 py-2 text-blue-800 font-semibold border-b border-blue-100">
                                    <div className="flex items-center gap-2">
                                       <Layers size={14} /> 
                                       Sumber: {rkt.kegiatan_benahi}
                                    </div>
                                 </td>
                              </tr>
                              {/* Items */}
                              {subItems.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 pl-8">
                                        <div className="font-medium text-slate-900">{item.kegiatan_arkas}</div>
                                        <div className="text-xs text-slate-500 mt-0.5">{item.uraian_kegiatan}</div>
                                    </td>
                                    <td className="px-4 py-3">{item.jumlah} {item.satuan}</td>
                                    <td className="px-4 py-3 text-right">Rp {item.harga_satuan.toLocaleString('id-ID')}</td>
                                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                                        Rp {item.total.toLocaleString('id-ID')}
                                    </td>
                                </tr>
                              ))}
                           </React.Fragment>
                        )
                    })
                  )}
                  {rkasItems.length > 0 && (
                    <tr className="bg-slate-50 font-bold border-t border-slate-300">
                      <td colSpan={3} className="px-4 py-4 text-right">TOTAL RENCANA ANGGARAN</td>
                      <td className={`px-4 py-4 text-right text-base ${budgetCeiling > 0 && totalPlanned > budgetCeiling ? 'text-rose-600' : 'text-emerald-700'}`}>
                        Rp {rkasItems.reduce((acc, curr) => acc + curr.total, 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};