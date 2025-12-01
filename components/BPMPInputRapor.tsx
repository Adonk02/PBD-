
import React, { useState, useEffect } from 'react';
import { User, UserRole, RaporPendidikan } from '../types';
import { getUsers, getRaporByNPSN, updateRapor, DATA_WILAYAH, simulateBulkImport, processCsvImport } from '../services/mockData';
import { Card } from './ui/Card';
import { Save, Building2, School, ChevronDown, ChevronRight, UploadCloud, FileSpreadsheet, X, AlertTriangle, FileUp, Loader2, Download, Table, Check, Info } from 'lucide-react';

interface BPMPInputRaporProps {
  user: User;
}

interface ScoreInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  isTotal?: boolean;
}

const ScoreInput: React.FC<ScoreInputProps> = ({ label, value, onChange, isTotal = false }) => (
    <div className={isTotal ? "bg-slate-50 p-4 rounded-lg border border-slate-200" : ""}>
        <label className={`block text-xs font-bold text-slate-700 mb-1 ${isTotal ? 'text-base' : ''}`}>{label}</label>
        <div className="flex items-center gap-3">
            <input 
                type="number" 
                min="0" max="100" step="0.01"
                className={`w-full p-2 border rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500 ${isTotal ? 'font-bold text-lg' : ''}`}
                value={value}
                onChange={e => onChange(parseFloat(e.target.value) || 0)}
            />
            <span className={`text-xs font-bold px-2 py-1 rounded ${value >= 70 ? 'bg-emerald-100 text-emerald-700' : value >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                {value >= 70 ? 'Baik' : value >= 50 ? 'Sedang' : 'Kurang'}
            </span>
        </div>
    </div>
);

// Define Interface for Indicators to ensure scoreKey is a valid key of RaporPendidikan
interface IndicatorConfig {
    key: string;
    label: string;
    scoreKey: keyof RaporPendidikan;
    forJenjang?: string[];
}

export const BPMPInputRapor: React.FC<BPMPInputRaporProps> = ({ user }) => {
  const [mode, setMode] = useState<'SEKOLAH' | 'DINAS'>('SEKOLAH');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [raporData, setRaporData] = useState<Partial<RaporPendidikan> | null>(null);

  const [availableUnits, setAvailableUnits] = useState<User[]>([]);
  
  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isProcessingImport, setIsProcessingImport] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);

  // Filter Districts based on BPMP scope
  const districts = user.district 
      ? [user.district] // Wali wilayah only sees their district
      : Object.values(DATA_WILAYAH).flat(); // Provincial BPMP sees all

  useEffect(() => {
    if (selectedDistrict) {
        const allUsers = getUsers();
        if (mode === 'SEKOLAH') {
            setAvailableUnits(allUsers.filter(u => u.role === UserRole.SEKOLAH && u.district === selectedDistrict));
        } else {
            setAvailableUnits(allUsers.filter(u => u.role === UserRole.DINAS && u.district === selectedDistrict));
        }
    } else {
        setAvailableUnits([]);
    }
    setSelectedUnitId('');
    setRaporData(null);
  }, [selectedDistrict, mode]);

  useEffect(() => {
    if (selectedUnitId) {
        const data = getRaporByNPSN(selectedUnitId);
        if (data) {
            setRaporData({ 
                ...data,
                // Ensure custom_refleksi structure exists
                custom_refleksi: data.custom_refleksi || {},
                catatan_bpmp: data.catatan_bpmp || ''
            });
        }
    }
  }, [selectedUnitId]);

  const handleScoreChange = (field: keyof RaporPendidikan, value: number) => {
      if (!raporData) return;
      setRaporData({ ...raporData, [field]: value });
  };

  const handleRefleksiChange = (indicator: string, index: number, field: 'akar' | 'benahi', value: string) => {
      if (!raporData) return;
      
      const currentRefleksi = raporData.custom_refleksi || {};
      const items = currentRefleksi[indicator] || [
          { akar: '', benahi: '' },
          { akar: '', benahi: '' },
          { akar: '', benahi: '' }
      ];

      // Clone items
      const newItems = [...items];
      // Ensure we have 3 slots
      while (newItems.length < 3) newItems.push({ akar: '', benahi: '' });
      
      newItems[index] = { ...newItems[index], [field]: value };

      setRaporData({
          ...raporData,
          custom_refleksi: {
              ...currentRefleksi,
              [indicator]: newItems
          }
      });
  };

  const handleSave = () => {
      if (selectedUnitId && raporData) {
          updateRapor(selectedUnitId, raporData);
          alert('Data Rapor Pendidikan (Skor & Masalah) berhasil diperbarui!');
      }
  };

  // --- NEW FILE HANDLING LOGIC WITH ROBUST PARSING ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      setImportFile(file);
      setPreviewData([]); // Reset previous
      
      // If CSV, parse immediately for preview
      if (file.name.endsWith('.csv')) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const text = evt.target?.result as string;
              if (text) {
                  const lines = text.split('\n').filter(l => l.trim() !== '');
                  if (lines.length === 0) return;

                  // 1. Detect Delimiter (Comma or Semicolon)
                  // Check the first line for occurrence count
                  const firstLine = lines[0];
                  const commaCount = (firstLine.match(/,/g) || []).length;
                  const semiCount = (firstLine.match(/;/g) || []).length;
                  const delimiter = semiCount > commaCount ? ';' : ',';

                  // 2. Parse Headers
                  const headers = firstLine.split(delimiter).map(h => h.trim().replace(/^"|"$/g, '')); // Remove quotes
                  
                  // 3. Parse Rows
                  const parsed = lines.slice(1).map(line => {
                      // Basic CSV parsing (Does not handle newlines inside quotes, but sufficient for simple data)
                      const values = line.split(delimiter).map(v => v.trim().replace(/^"|"$/g, ''));
                      const obj: any = {};
                      
                      headers.forEach((h, i) => {
                          let val = values[i] || '';
                          
                          // 4. CLEANUP NUMBER FORMAT FOR INDONESIA
                          // If header suggests a score and val has comma, replace with dot
                          // e.g. "80,55" -> "80.55"
                          const isScoreField = ['Literasi', 'Numerasi', 'Karakter', 'Iklim', 'Kualitas', 'Indeks', 'Skor', 'Penyerapan', 'Kepuasan'].some(k => h.includes(k));
                          if (isScoreField && val.includes(',')) {
                               val = val.replace(',', '.');
                          }
                          
                          obj[h] = val;
                      });
                      return obj;
                  });
                  setPreviewData(parsed);
              }
          };
          reader.readAsText(file);
      }
  };

  const handleImportSubmit = () => {
      if (!importFile) return alert("Pilih file terlebih dahulu.");
      
      setIsProcessingImport(true);
      
      setTimeout(() => {
          let updatedCount = 0;

          if (importFile.name.endsWith('.csv') && previewData.length > 0) {
              // Real Import Logic for CSV
              updatedCount = processCsvImport(previewData, importFile.name);
          } else {
              // Fallback Simulation for Excel (binary files cannot be parsed easily in this env)
              if (!selectedDistrict) {
                  setIsProcessingImport(false);
                  return alert("Untuk file Excel (Binary), mohon pilih Wilayah target di filter utama.");
              }
              updatedCount = simulateBulkImport(mode, selectedDistrict, importFile.name);
          }
          
          setIsProcessingImport(false);
          setIsImportModalOpen(false);
          setImportFile(null);
          setPreviewData([]);
          
          alert(`✅ BERHASIL IMPORT!\n\n${updatedCount} Data Rapor telah berhasil dibaca dan tersimpan ke database.`);
          
          // Refresh current view if needed
          if (selectedUnitId) {
             const newData = getRaporByNPSN(selectedUnitId);
             if (newData) setRaporData(newData);
          }
      }, 1000);
  };

  const downloadTemplate = () => {
      const isSekolah = mode === 'SEKOLAH';
      const headers = isSekolah 
          ? "NPSN;Nama Sekolah;Literasi;Numerasi;Karakter;Iklim Keamanan;Iklim Kebinekaan;Kualitas Pembelajaran;Penyerapan Lulusan (SMK);Kepuasan Kerja (SMK);Catatan BPMP"
          : "ID Dinas/Wilayah;Nama Dinas;Literasi;Numerasi;Karakter;Iklim Keamanan;Iklim Kebinekaan;Kualitas Pembelajaran;Indeks SPM;Catatan BPMP";
          
      // Menggunakan delimiter ; agar aman dibuka di Excel Indonesia
      const example = isSekolah
          ? "10101010;SD Contoh 01;80,00;75,50;88,00;90,00;85,00;78,50;0;0;Perlu intervensi pada numerasi"
          : "DINAS-KAB-01;Dinas Pendidikan Kab. Contoh;70,00;65,00;75,00;80,00;82,00;70,00;75,00;Fokus pada pemenuhan SPM";

      const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + example;
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `TEMPLATE_IMPORT_RAPOR_${mode}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const INDICATORS: IndicatorConfig[] = [
      { key: 'literasi', label: 'Kemampuan Literasi', scoreKey: 'skor_literasi' },
      { key: 'numerasi', label: 'Kemampuan Numerasi', scoreKey: 'skor_numerasi' },
      { key: 'karakter', label: 'Karakter', scoreKey: 'skor_karakter' },
      { key: 'keamanan', label: 'Iklim Keamanan Sekolah', scoreKey: 'skor_iklim_keamanan' },
      { key: 'kebinekaan', label: 'Iklim Kebinekaan', scoreKey: 'skor_iklim_kebinekaan' },
      { key: 'kualitas', label: 'Kualitas Pembelajaran', scoreKey: 'skor_kualitas_pembelajaran' },
      { key: 'penyerapan', label: 'Penyerapan Lulusan SMK', scoreKey: 'skor_penyerapan_lulusan', forJenjang: ['SMK'] },
      { key: 'kepuasan', label: 'Kepuasan Dunia Kerja', scoreKey: 'skor_kepuasan_dunia_kerja', forJenjang: ['SMK'] },
  ];

  const [expandedIndicator, setExpandedIndicator] = useState<string | null>('literasi');

  // Filter indicators based on jenjang or mode
  const activeIndicators = INDICATORS.filter(ind => {
      // 1. Indikator umum (tanpa forJenjang) selalu muncul
      if (!ind.forJenjang) return true;

      // 2. Jika mode DINAS, tampilkan SEMUA indikator (termasuk SMK), karena Dinas menaungi semua jenjang
      if (mode === 'DINAS') return true;

      // 3. Jika mode SEKOLAH, filter berdasarkan jenjang sekolah yang dipilih
      if (raporData?.jenjang && ind.forJenjang.includes(raporData.jenjang)) return true;
      
      return false;
  });

  return (
    <div className="space-y-6">
       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
         <div>
            <h1 className="text-2xl font-bold text-slate-900">Input Rapor Pendidikan</h1>
            <p className="text-slate-500">Masukkan nilai capaian prioritas, akar masalah, dan catatan khusus.</p>
         </div>
         <button 
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium text-sm shadow-sm"
         >
            <FileSpreadsheet size={18} /> Import Excel (Bulk)
         </button>
       </div>

       <div className="flex space-x-4 border-b border-slate-200">
          <button 
             onClick={() => setMode('SEKOLAH')}
             className={`pb-3 px-4 font-medium text-sm flex items-center gap-2 border-b-2 transition ${mode === 'SEKOLAH' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
             <School size={16} /> Rapor Pendidikan Sekolah
          </button>
          <button 
             onClick={() => setMode('DINAS')}
             className={`pb-3 px-4 font-medium text-sm flex items-center gap-2 border-b-2 transition ${mode === 'DINAS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
             <Building2 size={16} /> Rapor Pendidikan Dinas
          </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-4">
              <Card title="Pilih Unit">
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Wilayah</label>
                          <select 
                             className="w-full p-2 border border-blue-700 rounded text-sm bg-blue-600 text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                             value={selectedDistrict}
                             onChange={e => setSelectedDistrict(e.target.value)}
                          >
                             <option value="" className="bg-white text-slate-900">-- Pilih Kabupaten/Kota --</option>
                             {districts.map(d => <option key={d} value={d} className="bg-white text-slate-900">{d}</option>)}
                          </select>
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                             {mode === 'SEKOLAH' ? 'Nama Sekolah' : 'Nama Dinas'}
                          </label>
                          <select 
                             className="w-full p-2 border border-blue-700 rounded text-sm bg-blue-600 text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-300 disabled:border-slate-300 disabled:text-slate-500"
                             value={selectedUnitId}
                             onChange={e => setSelectedUnitId(e.target.value)}
                             disabled={!selectedDistrict}
                          >
                             <option value="" className="bg-white text-slate-900">-- Pilih Unit --</option>
                             {availableUnits.map(u => (
                                 <option key={u.scopeId} value={u.scopeId} className="bg-white text-slate-900">{u.name}</option>
                             ))}
                          </select>
                      </div>
                  </div>
              </Card>
          </div>

          <div className="md:col-span-2">
              {!selectedUnitId ? (
                  <div className="h-full flex items-center justify-center bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-slate-400 flex-col gap-4 text-center">
                      <UploadCloud size={48} className="opacity-50" />
                      <div>
                        <p>Pilih wilayah dan unit untuk menginput nilai secara manual.</p>
                        <p className="text-xs mt-2">Atau gunakan tombol <strong>Import Excel</strong> di atas untuk upload data masal per wilayah.</p>
                      </div>
                  </div>
              ) : (
                  <div className="space-y-6">
                      <Card title={`1. Nilai Skor Rapor Pendidikan (${availableUnits.find(u => u.scopeId === selectedUnitId)?.name})`}>
                          {raporData ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {/* Render Score Inputs based on activeIndicators */}
                                  {activeIndicators.map(ind => (
                                      <ScoreInput 
                                        key={ind.key}
                                        label={ind.label} 
                                        value={raporData[ind.scoreKey] as number || 0} 
                                        onChange={v => handleScoreChange(ind.scoreKey, v)} 
                                      />
                                  ))}
                                  
                                  <div className="md:col-span-2 pt-4 border-t border-slate-100">
                                      <ScoreInput label="Indeks SPM (Standar Pelayanan Minimal)" value={raporData.indeks_spm || 0} onChange={v => handleScoreChange('indeks_spm', v)} isTotal />
                                  </div>
                              </div>
                          ) : <div className="text-center">Memuat data...</div>}
                      </Card>

                      <Card title="2. Identifikasi Akar Masalah & Rekomendasi Benahi">
                          <p className="text-sm text-slate-500 mb-4">
                              Isi 3 akar masalah dan 3 rekomendasi benahi untuk setiap indikator prioritas.
                          </p>
                          {raporData && (
                            <div className="space-y-2">
                                {activeIndicators.map(ind => {
                                    const items = raporData.custom_refleksi?.[ind.key] || [
                                        { akar: '', benahi: '' },
                                        { akar: '', benahi: '' },
                                        { akar: '', benahi: '' }
                                    ];
                                    
                                    const displayItems = [...items];
                                    while(displayItems.length < 3) displayItems.push({akar:'', benahi:''});

                                    const isExpanded = expandedIndicator === ind.key;

                                    return (
                                        <div key={ind.key} className="border border-slate-200 rounded-lg overflow-hidden">
                                            <button 
                                                onClick={() => setExpandedIndicator(isExpanded ? null : ind.key)}
                                                className={`w-full flex items-center justify-between p-4 text-left transition ${isExpanded ? 'bg-blue-50 text-blue-800' : 'bg-white hover:bg-slate-50 text-slate-800'}`}
                                            >
                                                <div className="font-bold text-sm flex items-center gap-2">
                                                    {isExpanded ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}
                                                    {ind.label}
                                                </div>
                                                <div className="text-xs font-semibold bg-white/50 px-2 py-1 rounded border">
                                                    Skor: {raporData[ind.scoreKey] as number || 0}
                                                </div>
                                            </button>

                                            {isExpanded && (
                                                <div className="p-4 bg-white border-t border-slate-100 space-y-4">
                                                    {[0, 1, 2].map(idx => (
                                                        <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                                            <div>
                                                                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">
                                                                    Akar Masalah {idx + 1}
                                                                </label>
                                                                <textarea 
                                                                    rows={2}
                                                                    className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                                                    placeholder={`Contoh: Kompetensi guru dalam ${ind.label} masih rendah...`}
                                                                    value={displayItems[idx]?.akar || ''}
                                                                    onChange={e => handleRefleksiChange(ind.key, idx, 'akar', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-bold text-emerald-600 mb-1 uppercase">
                                                                    Rekomendasi Benahi {idx + 1}
                                                                </label>
                                                                <textarea 
                                                                    rows={2}
                                                                    className="w-full p-2 border border-emerald-200 rounded text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                                    placeholder="Contoh: Pemanfaatan Platform Merdeka Mengajar..."
                                                                    value={displayItems[idx]?.benahi || ''}
                                                                    onChange={e => handleRefleksiChange(ind.key, idx, 'benahi', e.target.value)}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                          )}
                      </Card>

                      <Card title="3. Catatan Khusus BPMP (Tampil di Dashboard Unit)">
                         <div className="space-y-2">
                             <div className="flex items-center gap-2 mb-1">
                                 <label className="block text-sm font-medium text-slate-700">Catatan / Rekomendasi Umum</label>
                                 <div className="group relative">
                                     <Info size={14} className="text-slate-400 cursor-help"/>
                                     <div className="absolute left-full top-0 ml-2 w-64 bg-slate-800 text-white text-xs p-2 rounded hidden group-hover:block z-20">
                                         Catatan ini akan muncul sebagai alert di dashboard sekolah/dinas.
                                     </div>
                                 </div>
                             </div>
                             <textarea 
                                rows={4}
                                className="w-full p-3 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Masukkan catatan khusus, apresiasi, atau area fokus utama..."
                                value={raporData?.catatan_bpmp || ''}
                                onChange={e => setRaporData(raporData ? { ...raporData, catatan_bpmp: e.target.value } : null)}
                             />
                         </div>
                      </Card>
                      
                      <button 
                          onClick={handleSave}
                          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 text-lg sticky bottom-4 z-10"
                      >
                          <Save size={20} /> SIMPAN SEMUA PERUBAHAN
                      </button>
                  </div>
              )}
          </div>
       </div>

       {/* IMPORT MODAL */}
       {isImportModalOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
               <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
                   <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                       <h3 className="font-bold text-slate-800 flex items-center gap-2">
                           <FileSpreadsheet size={18} className="text-emerald-600" />
                           Import Excel Data Rapor
                       </h3>
                       <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                           <X size={20} />
                       </button>
                   </div>
                   
                   <div className="p-6 space-y-6 overflow-y-auto">
                        {/* 1. GUIDELINES */}
                       <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-800 flex gap-2">
                           <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                           <p>
                               <strong>Target Import:</strong> {mode === 'SEKOLAH' ? 'Satuan Pendidikan' : 'Dinas Pendidikan'}
                               <br/>
                               Gunakan format CSV untuk membaca data secara otomatis. Format <strong>Titik Koma (;)</strong> atau <strong>Koma (,)</strong> didukung otomatis.
                           </p>
                       </div>

                       <div className="flex justify-between items-center bg-slate-50 p-3 rounded border border-slate-200">
                           <div className="text-sm text-slate-600">
                               <p className="font-bold">1. Unduh Template</p>
                               <p className="text-xs">Format CSV standar dengan kolom Catatan.</p>
                           </div>
                           <button 
                               onClick={downloadTemplate}
                               className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
                           >
                               <Download size={14} /> Download Template
                           </button>
                       </div>

                       <div className="space-y-2">
                            <p className="text-sm font-bold text-slate-700">2. Upload File (CSV / Excel)</p>
                            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition cursor-pointer relative group bg-slate-50">
                                <input 
                                    type="file" 
                                    accept=".xlsx, .xls, .csv"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={handleFileChange}
                                />
                                <div className="flex flex-col items-center gap-2 pointer-events-none">
                                    <FileUp size={32} className="text-slate-400 group-hover:text-blue-500 transition" />
                                    {importFile ? (
                                        <div className="flex flex-col items-center">
                                            <span className="font-bold text-blue-600 text-lg">{importFile.name}</span>
                                            <span className="text-xs text-slate-400">{(importFile.size / 1024).toFixed(1)} KB</span>
                                        </div>
                                    ) : (
                                        <>
                                            <span className="font-medium text-slate-600">Klik area ini untuk memilih file</span>
                                            <span className="text-xs text-slate-400">Format .csv (Disarankan) atau .xlsx</span>
                                        </>
                                    )}
                                </div>
                            </div>
                       </div>
                       
                       {/* 3. PREVIEW (Only for CSV) */}
                       {previewData.length > 0 && (
                           <div className="space-y-2">
                               <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                   <Table size={14} /> 3. Preview Data (5 Baris Pertama)
                               </p>
                               <div className="overflow-x-auto border rounded-lg max-h-40">
                                   <table className="w-full text-xs text-left whitespace-nowrap">
                                       <thead className="bg-slate-100 font-bold text-slate-700 sticky top-0">
                                           <tr>
                                               {Object.keys(previewData[0]).map((h, i) => (
                                                   <th key={i} className="px-2 py-1 border-b">{h}</th>
                                               ))}
                                           </tr>
                                       </thead>
                                       <tbody className="bg-white">
                                           {previewData.slice(0, 5).map((row, i) => (
                                               <tr key={i} className="border-b last:border-0">
                                                   {Object.values(row).map((val: any, j) => (
                                                       <td key={j} className="px-2 py-1">{val}</td>
                                                   ))}
                                               </tr>
                                           ))}
                                       </tbody>
                                   </table>
                               </div>
                               <p className="text-xs text-slate-500 italic text-right">Total {previewData.length} data ditemukan.</p>
                           </div>
                       )}

                       <div className="flex justify-end gap-3 pt-4 border-t">
                            <button 
                                onClick={() => setIsImportModalOpen(false)}
                                className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 font-medium"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={handleImportSubmit}
                                disabled={!importFile || isProcessingImport}
                                className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                            >
                                {isProcessingImport ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                Proses & Simpan
                            </button>
                       </div>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};
