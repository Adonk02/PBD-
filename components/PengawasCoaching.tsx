

import React, { useState, useEffect } from 'react';
import { User, CoachingPlan, CoachingDocumentation, CoachingRecommendation } from '../types';
import { 
    getSchoolsForSupervisor, saveCoachingPlan, getCoachingPlans, getCoachingPlanBySchool,
    getRKTByNPSN, saveCoachingDoc, getCoachingDocs,
    getImplementationByRKTId, getEvaluationByRKTId,
    saveCoachingRec, getCoachingRecs, getAkarMasalah, getRaporByNPSN, verifyRKT
} from '../services/mockData';
import { Card } from './ui/Card';
import { Users, FileEdit, Eye, MessageSquare, Save, BrainCircuit, ArrowRight, CheckCircle2, CheckSquare, Clock, HelpCircle, ChevronRight, ChevronDown, Send, AlertTriangle, ShieldCheck } from 'lucide-react';

interface PengawasCoachingProps {
  user: User;
}

export const PengawasCoaching: React.FC<PengawasCoachingProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'plan' | 'assist' | 'monitor' | 'evaluate'>('plan');
  const [schools, setSchools] = useState<User[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('');
  const [updateTrigger, setUpdateTrigger] = useState(0);

  // Assist Tab Stepper State
  const [assistStep, setAssistStep] = useState<number>(1);
  const [assistForm, setAssistForm] = useState({
      catatan_diskusi: '',
      partisipasi_guru: false,
      partisipasi_murid: false,
      partisipasi_ortu: false,
      catatan_partisipasi: '',
      catatan_metode: '',
      validasi_kebutuhan: false,
      validasi_anggaran: false,
      catatan_final: '',
      info_dinas: false,
      catatan_dinas: ''
  });

  // Expandable Questions State
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  // Local History State
  const [planHistory, setPlanHistory] = useState<CoachingPlan[]>([]);
  const [docHistory, setDocHistory] = useState<CoachingDocumentation[]>([]);
  const [recHistory, setRecHistory] = useState<CoachingRecommendation[]>([]);

  useEffect(() => {
    // Get schools specifically assigned to this supervisor
    // Fallback to district if user.district exists but for strict mode we rely on getSchoolsForSupervisor logic
    if (user.district) {
      const assignedSchools = getSchoolsForSupervisor(user.id, user.district);
      setSchools(assignedSchools);
    }
    // Initial fetch of history
    refreshHistory();
  }, [user]);

  // Refresh history whenever selected school changes or an update is triggered
  useEffect(() => {
     refreshHistory();
     // Reset assist steps when school changes
     setAssistStep(1);
     setAssistForm({
        catatan_diskusi: '',
        partisipasi_guru: false,
        partisipasi_murid: false,
        partisipasi_ortu: false,
        catatan_partisipasi: '',
        catatan_metode: '',
        validasi_kebutuhan: false,
        validasi_anggaran: false,
        catatan_final: '',
        info_dinas: false,
        catatan_dinas: ''
     });
  }, [selectedSchoolId, updateTrigger]);

  const refreshHistory = () => {
    setPlanHistory(getCoachingPlans(user.id));
    setDocHistory(getCoachingDocs(user.id));
    setRecHistory(getCoachingRecs(user.id));
    
    // Also try to load existing plan form if school is selected
    if(selectedSchoolId) {
        const existingPlan = getCoachingPlanBySchool(user.id, selectedSchoolId);
        if(existingPlan) {
            setPlanForm({
                skala_prioritas: existingPlan.skala_prioritas,
                tingkat_kesadaran: existingPlan.tingkat_kesadaran,
                tingkat_kapasitas: existingPlan.tingkat_kapasitas,
                strategi_pendampingan: existingPlan.strategi_pendampingan,
                metode_pendampingan: existingPlan.metode_pendampingan,
                deskripsi_kebutuhan: existingPlan.deskripsi_kebutuhan,
                target_luaran: existingPlan.target_luaran,
                tanggal_rencana: existingPlan.tanggal_rencana
            });
            // Reverse engineer checklists from levels (simplified)
            setAwarenessChecklist({
                weakness_acknowledged: existingPlan.tingkat_kesadaran === 'Berdaya',
                strength_optimization: existingPlan.tingkat_kesadaran === 'Berkembang'
            });
            
            // Map methods back to checklist
            const newMethodCheck = {
                 Training: false, Mentoring: false, Coaching: false, Facilitating: false, Consulting: false
            };
            if(existingPlan.metode_pendampingan) {
                const methods = existingPlan.metode_pendampingan.split(', ');
                methods.forEach(m => {
                    // @ts-ignore
                    if(newMethodCheck[m] !== undefined) newMethodCheck[m] = true;
                });
            }
            setMethodChecklist(newMethodCheck);
        } else {
             // Reset form if no plan exists for this school
             setPlanForm({
                skala_prioritas: 'Utama',
                tingkat_kesadaran: 'Berkembang', 
                tingkat_kapasitas: 'Rendah', 
                strategi_pendampingan: 'Penyemai Perubahan',
                metode_pendampingan: '',
                deskripsi_kebutuhan: '• ',
                target_luaran: '• ',
                tanggal_rencana: ''
             });
        }
    }
  };

  // --- LOGIC FOR AUTOMATED ASSESSMENT ---

  // Checklist State for Awareness (Kesadaran)
  const [awarenessChecklist, setAwarenessChecklist] = useState({
     weakness_acknowledged: false, // Mengakui kelemahan
     strength_optimization: false  // Keinginan optimalkan kekuatan
  });

  // Checklist State for Capacity (Kapasitas)
  const [capacityChecklist, setCapacityChecklist] = useState({
     change_monoton: false, // Tidak ada perubahan / monoton (Rendah)
     change_ineffective: false, // Ada perubahan tapi belum efektif (Sedang)
     change_impactful: false // Perubahan berdampak & berbasis data (Tinggi)
  });

  // Checklist State for Methods
  const [methodChecklist, setMethodChecklist] = useState({
     Training: false,
     Mentoring: false,
     Coaching: false,
     Facilitating: false,
     Consulting: false
  });

  // Tab 1 State: Plan
  const [planForm, setPlanForm] = useState<Partial<CoachingPlan>>({
     skala_prioritas: 'Utama',
     tingkat_kesadaran: 'Berkembang', 
     tingkat_kapasitas: 'Rendah', 
     strategi_pendampingan: 'Penyemai Perubahan',
     metode_pendampingan: '',
     deskripsi_kebutuhan: '• ',
     target_luaran: '• ',
     tanggal_rencana: ''
  });

  // --- AUTO CALCULATION EFFECT ---
  useEffect(() => {
    // 1. Determine Tingkat Kesadaran
    const awarenessLevel = awarenessChecklist.weakness_acknowledged ? 'Berdaya' : 'Berkembang';

    // 2. Determine Tingkat Kapasitas
    let capacityLevel = 'Rendah';
    if (capacityChecklist.change_impactful) capacityLevel = 'Tinggi';
    else if (capacityChecklist.change_ineffective) capacityLevel = 'Sedang';
    else capacityLevel = 'Rendah';

    // 3. Determine Strategi Pendampingan (Matrix)
    let strategi = '';
    if (capacityLevel === 'Rendah') {
        if (awarenessLevel === 'Berkembang') strategi = 'Penyemai Perubahan';
        if (awarenessLevel === 'Berdaya') strategi = 'Perubahan Segera';
    } else if (capacityLevel === 'Sedang') {
        if (awarenessLevel === 'Berkembang') strategi = 'Penguatan Perubahan'; 
        if (awarenessLevel === 'Berdaya') strategi = 'Perubahan Berangsur';
    } else if (capacityLevel === 'Tinggi') {
        if (awarenessLevel === 'Berkembang') strategi = 'Pemicu Perubahan';
        if (awarenessLevel === 'Berdaya') strategi = 'Perubahan Berkelanjutan';
    }

    // 4. Determine Skala Prioritas (Automated)
    let prioritas = 'Menengah';
    if (strategi === 'Penyemai Perubahan') {
        prioritas = 'Utama';
    } else if (strategi === 'Perubahan Berkelanjutan') {
        prioritas = 'Akhir';
    } else {
        prioritas = 'Menengah'; // Default for others
    }

    // 5. Aggregate Methods
    const selectedMethods = Object.entries(methodChecklist)
        .filter(([_, checked]) => checked)
        .map(([key]) => key)
        .join(', ');

    setPlanForm(prev => ({
        ...prev,
        tingkat_kesadaran: awarenessLevel as any,
        tingkat_kapasitas: capacityLevel as any,
        strategi_pendampingan: strategi,
        skala_prioritas: prioritas as any,
        metode_pendampingan: selectedMethods
    }));

  }, [awarenessChecklist, capacityChecklist, methodChecklist]);

  // Handle Capacity Checkbox Mutex (Radio behavior)
  const handleCapacityCheck = (key: keyof typeof capacityChecklist) => {
      setCapacityChecklist({
          change_monoton: key === 'change_monoton',
          change_ineffective: key === 'change_ineffective',
          change_impactful: key === 'change_impactful'
      });
  };

  // Handle Awareness Checkbox Mutex (Radio behavior)
  const handleAwarenessCheck = (key: keyof typeof awarenessChecklist) => {
      setAwarenessChecklist({
          weakness_acknowledged: key === 'weakness_acknowledged',
          strength_optimization: key === 'strength_optimization'
      });
  };

  // Auto Bullet Point Handler
  const handleBulletKey = (e: React.KeyboardEvent<HTMLTextAreaElement>, field: 'deskripsi_kebutuhan' | 'target_luaran') => {
      if (e.key === 'Enter') {
          e.preventDefault();
          const textarea = e.currentTarget;
          const { selectionStart, selectionEnd, value } = textarea;
          
          const newValue = value.substring(0, selectionStart) + "\n• " + value.substring(selectionEnd);
          
          setPlanForm(prev => ({ ...prev, [field]: newValue }));
      }
  };


  // Tab 2 State: Assist
  const [docForm, setDocForm] = useState<Partial<CoachingDocumentation>>({
     link_dokumentasi: '',
     catatan_pendampingan: '',
     tanggal_realisasi: ''
  });

  // Tab 4 State: Recommendation
  const [recForm, setRecForm] = useState<Partial<CoachingRecommendation>>({
     masalah_utama: '',
     rekomendasi_dinas: ''
  });

  const handleSavePlan = () => {
    if(!selectedSchoolId) return alert('Pilih sekolah binaan terlebih dahulu');
    if(!planForm.deskripsi_kebutuhan || planForm.deskripsi_kebutuhan === '• ') return alert('Mohon lengkapi deskripsi kebutuhan');
    if(!planForm.metode_pendampingan) return alert('Pilih minimal satu metode pendampingan');
    
    saveCoachingPlan({
        pengawas_id: user.id,
        npsn_sekolah: selectedSchoolId,
        skala_prioritas: planForm.skala_prioritas as 'Utama' | 'Menengah' | 'Akhir',
        tingkat_kesadaran: planForm.tingkat_kesadaran as 'Berkembang' | 'Berdaya',
        tingkat_kapasitas: planForm.tingkat_kapasitas as 'Rendah' | 'Sedang' | 'Tinggi',
        strategi_pendampingan: planForm.strategi_pendampingan!,
        metode_pendampingan: planForm.metode_pendampingan!,
        deskripsi_kebutuhan: planForm.deskripsi_kebutuhan!,
        target_luaran: planForm.target_luaran!,
        tanggal_rencana: planForm.tanggal_rencana!,
        status: 'RENCANA'
    });
    
    setUpdateTrigger(p => p+1);
    alert('✅ DATA BERHASIL DISIMPAN!\nDokumen Rencana Pendampingan telah tersimpan dan otomatis masuk ke Laporan Pengawas.');
  };

  const handleSaveAssist = () => {
    if(!selectedSchoolId) return alert('Pilih sekolah binaan terlebih dahulu');
    if(!assistForm.catatan_diskusi || !assistForm.catatan_final) return alert('Mohon lengkapi catatan langkah 1 dan 4.');

    // Format Structured Summary for Report - Explicitly formatted for readability
    const summary = `
[LANGKAH 1: DISKUSI DATA RAPOR PENDIDIKAN]
${assistForm.catatan_diskusi || '-'}

[LANGKAH 2: PARTISIPASI WARGA SEKOLAH]
• Melibatkan Guru: ${assistForm.partisipasi_guru?'Sudah':'Belum'}
• Melibatkan Murid: ${assistForm.partisipasi_murid?'Sudah':'Belum'}
• Melibatkan Orang Tua: ${assistForm.partisipasi_ortu?'Sudah':'Belum'}
Catatan Partisipasi: ${assistForm.catatan_partisipasi || '-'}

[LANGKAH 3: IMPLEMENTASI METODE PENDAMPINGAN]
${assistForm.catatan_metode || '-'}

[LANGKAH 4: VALIDASI PROGRAM KERJA (RKT)]
• Validasi Kebutuhan: ${assistForm.validasi_kebutuhan?'Sudah':'Belum'}
• Validasi Anggaran: ${assistForm.validasi_anggaran?'Sudah':'Belum'}
Catatan Akhir: ${assistForm.catatan_final || '-'}

[LANGKAH 5: INFORMASI KE DINAS PENDIDIKAN]
• Status Lapor: ${assistForm.info_dinas?'Sudah':'Belum'}
Catatan Respon Dinas: ${assistForm.catatan_dinas || '-'}
    `.trim();

    saveCoachingDoc({
        pengawas_id: user.id,
        npsn_sekolah: selectedSchoolId,
        fase: 'PERENCANAAN',
        link_dokumentasi: '-',
        catatan_pendampingan: summary,
        tanggal_realisasi: new Date().toISOString().split('T')[0]
    });

    setUpdateTrigger(p => p+1);
    alert('✅ Dokumentasi Pendampingan Perencanaan tersimpan dan siap dicetak di Laporan Pengawas.');
  };
  
  const handleVerifyRKT = () => {
      if(!selectedSchoolId) return;
      if(confirm("Apakah Anda yakin telah memeriksa dan menyetujui RKT sekolah ini?\n\nStatus akan berubah menjadi DISETUJUI.")) {
          verifyRKT(selectedSchoolId);
          setUpdateTrigger(p => p+1);
          alert("✅ Dokumen RKT berhasil diverifikasi dan disetujui.");
      }
  };

  const handleSaveDoc = (fase: 'PERENCANAAN' | 'PELAKSANAAN') => {
    if(!selectedSchoolId) return alert('Pilih sekolah binaan terlebih dahulu');
    if(!docForm.tanggal_realisasi || !docForm.catatan_pendampingan) return alert('Lengkapi catatan dan tanggal.');

    saveCoachingDoc({
        pengawas_id: user.id,
        npsn_sekolah: selectedSchoolId,
        fase: fase,
        link_dokumentasi: docForm.link_dokumentasi || '-',
        catatan_pendampingan: docForm.catatan_pendampingan!,
        tanggal_realisasi: docForm.tanggal_realisasi!
    });
    setDocForm({ link_dokumentasi: '', catatan_pendampingan: '', tanggal_realisasi: '' });
    setUpdateTrigger(p => p+1);
    alert('✅ Dokumentasi tersimpan ke database.');
  };

  const handleSaveRec = () => {
     if(!selectedSchoolId) return alert('Pilih sekolah binaan terlebih dahulu');
     saveCoachingRec({
         pengawas_id: user.id,
         npsn_sekolah: selectedSchoolId,
         masalah_utama: recForm.masalah_utama!,
         rekomendasi_dinas: recForm.rekomendasi_dinas!,
         tanggal_input: new Date().toISOString().split('T')[0]
     });
     setRecForm({ masalah_utama: '', rekomendasi_dinas: '' });
     setUpdateTrigger(p => p+1);
     alert('✅ Rekomendasi terkirim ke Dinas.');
  };

  // Helper to load school specific data
  const schoolRKT = selectedSchoolId ? getRKTByNPSN(selectedSchoolId) : [];
  const schoolRapor = selectedSchoolId ? getRaporByNPSN(selectedSchoolId) : null;
  const schoolIssues = schoolRapor ? getAkarMasalah(schoolRapor) : [];
  const activePlan = selectedSchoolId ? getCoachingPlanBySchool(user.id, selectedSchoolId) : null;
  
  return (
    <div className="space-y-6">
       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
         <h1 className="text-2xl font-bold text-slate-900">Pendampingan Perencanaan Berbasis Data</h1>
         <p className="text-slate-500">Kelola siklus pendampingan sekolah binaan Anda dari perencanaan hingga evaluasi.</p>
       </div>

       {/* Sub-Menu Navigation */}
       <div className="flex flex-wrap space-x-1 border-b border-slate-200 overflow-x-auto">
        <button onClick={() => setActiveTab('plan')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'plan' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          <span className="flex items-center gap-2"><FileEdit size={16} /> Menyusun Program</span>
        </button>
        <button onClick={() => setActiveTab('assist')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'assist' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          <span className="flex items-center gap-2"><Users size={16} /> Pendampingan Penyusunan</span>
        </button>
        <button onClick={() => setActiveTab('monitor')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'monitor' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          <span className="flex items-center gap-2"><Eye size={16} /> Pendampingan Pelaksanaan</span>
        </button>
        <button onClick={() => setActiveTab('evaluate')} className={`pb-3 px-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'evaluate' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
          <span className="flex items-center gap-2"><MessageSquare size={16} /> Evaluasi & Rekomendasi</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* School Selector (Always Visible) */}
        <div className="lg:col-span-1 space-y-4">
           <Card title="Pilih Sekolah Binaan">
              {schools.length === 0 ? (
                  <div className="p-4 bg-amber-50 text-amber-800 rounded border border-amber-200 text-sm flex items-start gap-2">
                      <AlertTriangle size={16} className="mt-0.5 shrink-0"/>
                      <p>Belum ada sekolah yang didistribusikan kepada Anda oleh Dinas Pendidikan.</p>
                  </div>
              ) : (
                  <>
                    <select 
                        className="w-full p-2 border border-slate-300 bg-white rounded-md text-sm mb-4 text-slate-900 font-bold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        value={selectedSchoolId}
                        onChange={e => setSelectedSchoolId(e.target.value)}
                    >
                        <option value="">-- Pilih Sekolah --</option>
                        {schools.map(s => (
                            <option key={s.scopeId} value={s.scopeId}>{s.name}</option>
                        ))}
                    </select>
                    {selectedSchoolId && (
                        <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                            <p className="font-bold">Sekolah Terpilih:</p>
                            <p>{schools.find(s => s.scopeId === selectedSchoolId)?.name}</p>
                        </div>
                    )}
                  </>
              )}
           </Card>

           {/* History / Summary for selected School */}
           {selectedSchoolId && (
             <Card title="Riwayat Pendampingan">
               <div className="space-y-3 text-sm text-slate-700">
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                     <span>Rencana Dibuat:</span>
                     <span className="font-bold text-slate-900">{planHistory.filter(p => p.npsn_sekolah === selectedSchoolId).length > 0 ? 'Sudah' : 'Belum'}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                     <span>Log Dokumentasi:</span>
                     <span className="font-bold text-slate-900">{docHistory.filter(p => p.npsn_sekolah === selectedSchoolId).length} kali</span>
                  </div>
                  <div className="flex justify-between">
                     <span>Rekomendasi:</span>
                     <span className="font-bold text-slate-900">{recHistory.filter(p => p.npsn_sekolah === selectedSchoolId).length}</span>
                  </div>
               </div>
             </Card>
           )}
        </div>

        {/* Dynamic Content based on Tab */}
        <div className="lg:col-span-2">
           
           {activeTab === 'plan' && (
             <Card title="Menyusun Rencana Pendampingan">
                <div className="space-y-6">
                   {/* Step 1: Identitas & Refleksi - CHECKLIST INTERFACE */}
                   <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                      <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <BrainCircuit size={18} className="text-blue-600" />
                        1. Refleksi Komitmen Perubahan
                      </h3>
                      <div className="mb-4 bg-blue-50 p-2 rounded text-xs text-blue-800">
                         <strong>Petunjuk:</strong> Pilih (ceklist) hanya <u>salah satu</u> kondisi yang paling menggambarkan Kepala Sekolah pada setiap kategori.
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {/* A. TINGKAT KESADARAN */}
                         <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-xs font-bold text-slate-800 uppercase">Tingkat Kesadaran</label>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${planForm.tingkat_kesadaran === 'Berdaya' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                    Hasil: {planForm.tingkat_kesadaran?.toUpperCase()}
                                </span>
                            </div>
                            <div className="space-y-2 bg-white p-3 rounded border border-slate-200">
                                <label className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                    <input 
                                        type="checkbox" 
                                        className="mt-1"
                                        checked={awarenessChecklist.strength_optimization} 
                                        onChange={() => handleAwarenessCheck('strength_optimization')}
                                    />
                                    <span className="text-xs text-slate-700 font-medium">
                                        KS <strong>belum mengetahui</strong> atau belum mengakui kelemahan secara utuh (Berkembang).
                                    </span>
                                </label>
                                <label className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                    <input 
                                        type="checkbox" 
                                        className="mt-1"
                                        checked={awarenessChecklist.weakness_acknowledged}
                                        onChange={() => handleAwarenessCheck('weakness_acknowledged')}
                                    />
                                    <span className="text-xs text-slate-700 font-medium">
                                        KS <strong>mengakui kelemahan</strong> apa adanya & menjelaskan dampaknya (Berdaya).
                                    </span>
                                </label>
                            </div>
                         </div>

                         {/* B. TINGKAT KAPASITAS */}
                         <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-xs font-bold text-slate-800 uppercase">Tingkat Kapasitas</label>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                    planForm.tingkat_kapasitas === 'Tinggi' ? 'bg-emerald-100 text-emerald-700' :
                                    planForm.tingkat_kapasitas === 'Sedang' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                                }`}>
                                    Hasil: {planForm.tingkat_kapasitas?.toUpperCase()}
                                </span>
                            </div>
                            <div className="space-y-2 bg-white p-3 rounded border border-slate-200">
                                <label className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                    <input 
                                        type="checkbox" 
                                        className="mt-1"
                                        checked={capacityChecklist.change_monoton}
                                        onChange={() => handleCapacityCheck('change_monoton')}
                                    />
                                    <span className="text-xs text-slate-700 font-medium">
                                        Perubahan program <strong>monoton</strong> / tidak ada perubahan signifikan 3 tahun terakhir.
                                    </span>
                                </label>
                                <label className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                    <input 
                                        type="checkbox" 
                                        className="mt-1"
                                        checked={capacityChecklist.change_ineffective}
                                        onChange={() => handleCapacityCheck('change_ineffective')}
                                    />
                                    <span className="text-xs text-slate-700 font-medium">
                                        Ada perubahan tapi <strong>belum efektif</strong> / belum berdampak nyata.
                                    </span>
                                </label>
                                <label className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                    <input 
                                        type="checkbox" 
                                        className="mt-1"
                                        checked={capacityChecklist.change_impactful}
                                        onChange={() => handleCapacityCheck('change_impactful')}
                                    />
                                    <span className="text-xs text-slate-700 font-medium">
                                        Mampu menjelaskan perubahan <strong>berbasis data</strong> & berdampak.
                                    </span>
                                </label>
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Step 2: Strategi Result (Auto Calculated) */}
                   <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <div className="flex-1">
                          <span className="text-xs font-bold text-blue-800 uppercase block mb-1">2. Rekomendasi Strategi Pendampingan</span>
                          <div className="text-lg font-bold text-blue-900 flex items-center gap-2">
                             {planForm.strategi_pendampingan}
                             <CheckCircle2 size={18} className="text-emerald-500" />
                          </div>
                          <p className="text-[10px] text-blue-600 mt-0.5">
                             Ditentukan otomatis dari matriks Kesadaran & Kapasitas.
                          </p>
                      </div>
                      <div className="text-right">
                          <span className="text-xs text-slate-500 block">Skala Prioritas Sekolah</span>
                          <div className={`mt-1 px-3 py-1 rounded text-sm font-bold border ${
                             planForm.skala_prioritas === 'Utama' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                             planForm.skala_prioritas === 'Akhir' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                             'bg-amber-100 text-amber-700 border-amber-200'
                          }`}>
                              {planForm.skala_prioritas} (Otomatis)
                          </div>
                      </div>
                   </div>

                   {/* Step 3: Detail Rencana */}
                   <div className="space-y-3 border-t pt-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">3. Metode Pendampingan (Pilih)</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {Object.keys(methodChecklist).map((method) => (
                                    <label key={method} className="flex items-center gap-2 p-2 border rounded hover:bg-slate-50 cursor-pointer">
                                        <input 
                                            type="checkbox"
                                            checked={methodChecklist[method as keyof typeof methodChecklist]}
                                            onChange={(e) => setMethodChecklist({...methodChecklist, [method]: e.target.checked})}
                                        />
                                        <span className="text-sm text-slate-700 font-medium">{method}</span>
                                    </label>
                                ))}
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1">Pilih satu atau lebih metode yang sesuai.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-1">4. Deskripsi / Pertimbangan Kebutuhan</label>
                            <textarea 
                                className="w-full p-2 border border-slate-300 rounded-md text-sm min-h-[100px] leading-relaxed text-slate-900 bg-white" 
                                rows={4} 
                                placeholder="• Kepala sekolah belum menyadari pentingnya refleksi..." 
                                value={planForm.deskripsi_kebutuhan} 
                                onChange={e => setPlanForm({...planForm, deskripsi_kebutuhan: e.target.value})}
                                onKeyDown={e => handleBulletKey(e, 'deskripsi_kebutuhan')}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-1">5. Target Luaran</label>
                            <textarea 
                                className="w-full p-2 border rounded-md text-sm min-h-[80px] leading-relaxed text-slate-900 bg-white" 
                                rows={3} 
                                placeholder="• Terjadi peningkatan kapasitas..." 
                                value={planForm.target_luaran} 
                                onChange={e => setPlanForm({...planForm, target_luaran: e.target.value})}
                                onKeyDown={e => handleBulletKey(e, 'target_luaran')}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-1">6. Rencana Tanggal Pelaksanaan</label>
                            <input type="date" className="w-full p-2 border rounded-md text-sm text-slate-900 bg-white" value={planForm.tanggal_rencana} onChange={e => setPlanForm({...planForm, tanggal_rencana: e.target.value})} />
                        </div>
                   </div>

                   <button onClick={handleSavePlan} className="w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex justify-center items-center gap-2">
                       <Save size={16} /> Simpan Dokumen Rencana
                   </button>
                </div>
             </Card>
           )}

           {activeTab === 'assist' && (
             <Card title="Tahap 2: Pendampingan Perencanaan">
                {!selectedSchoolId ? (
                   <div className="text-center p-8 text-slate-500">Silakan pilih sekolah binaan terlebih dahulu.</div>
                ) : (
                   <div>
                       {/* Stepper Header */}
                       <div className="flex justify-between items-center mb-6 px-2 overflow-x-auto">
                           {[1, 2, 3, 4, 5].map(step => (
                               <div key={step} className={`flex flex-col items-center flex-1 cursor-pointer min-w-[60px]`} onClick={() => setAssistStep(step)}>
                                   <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-1 transition-colors ${assistStep === step ? 'bg-blue-600 text-white' : assistStep > step ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                       {assistStep > step ? <CheckCircle2 size={16}/> : step}
                                   </div>
                                   <div className={`text-[10px] text-center font-medium ${assistStep === step ? 'text-blue-600' : 'text-slate-500'}`}>
                                       {step === 1 && 'Diskusi Data'}
                                       {step === 2 && 'Partisipasi'}
                                       {step === 3 && 'Metode'}
                                       {step === 4 && 'Program'}
                                       {step === 5 && 'Lapor Dinas'}
                                   </div>
                               </div>
                           ))}
                       </div>

                       {/* STEP CONTENT */}
                       <div className="mt-4">
                           {/* STEP 1 */}
                           {assistStep === 1 && (
                               <div className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
                                   <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                       <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                           <BrainCircuit size={18}/> Langkah 1: Diskusi Data Rapor Pendidikan
                                       </h3>
                                       <p className="text-sm text-blue-700 mb-2">
                                           Fokus: Menggali akar masalah, potensi, dan rekomendasi prioritas dari Rapor Pendidikan.
                                       </p>
                                   </div>

                                   {/* Data Snapshot */}
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                       <div className="p-3 border rounded bg-slate-50">
                                           <h4 className="font-bold text-xs text-slate-800 uppercase mb-2">Akar Masalah Teridentifikasi</h4>
                                           <ul className="list-disc list-inside text-xs space-y-1 text-slate-700 font-medium">
                                               {schoolIssues.length > 0 ? schoolIssues.map((i, idx) => (
                                                   <li key={idx}>{i.akar_masalah_l1} <span className="text-rose-600">({i.skor})</span></li>
                                               )) : <li>Tidak ada masalah signifikan.</li>}
                                           </ul>
                                       </div>
                                       <div className="p-3 border rounded bg-slate-50">
                                           <h4 className="font-bold text-xs text-slate-800 uppercase mb-2">Tujuan Diskusi</h4>
                                           <ul className="text-xs space-y-1 text-slate-700 font-medium">
                                               <li>• Melakukan refleksi bersama Kepala Sekolah.</li>
                                               <li>• Menggali akar masalah dan area pembenahan.</li>
                                               <li>• Mendiskusikan rekomendasi prioritas.</li>
                                           </ul>
                                       </div>
                                   </div>

                                   {/* Panduan Pertanyaan (Accordion) - Updated from PDF */}
                                   <div className="border border-slate-200 rounded-lg overflow-hidden">
                                       <div className="bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 uppercase">
                                           Panduan Pertanyaan Pemantik (Klik untuk melihat)
                                       </div>
                                       {[
                                           {id: 'identifikasi', title: '1. Penentuan Fokus (Identifikasi)', content: 'Dari seluruh masalah yang ditampilkan, mana masalah yang menurut Anda penting dan mendesak untuk menjadi fokus pengembangan?'},
                                           {id: 'masalah_1', title: '2. Memahami Masalah (Kondisi)', content: 'Apa kondisi Satuan Pendidikan yang sekiranya menimbulkan akar masalah tersebut? Ceritakan kondisinya!'},
                                           {id: 'masalah_2', title: '3. Memahami Masalah (Potensi)', content: 'Apa potensi Satuan Pendidikan yang dapat dioptimalkan untuk mengatasi akar masalah?'},
                                           {id: 'masalah_3', title: '4. Memahami Masalah (Harapan/Aspirasi)', content: 'Apa aspirasi Anda terkait perubahan kondisi Satuan Pendidikan yang terwujud pada 3-5 tahun ke depan?'},
                                           {id: 'masalah_4', title: '5. Memahami Masalah (Fokus Akar)', content: 'Berdasarkan kondisi, potensi dan aspirasi tersebut, mana akar masalah yang ingin Anda kembangkan?'},
                                           {id: 'tindak_lanjut_1', title: '6. Eksplorasi Tindak Lanjut (Benahi)', content: 'Apa Inspirasi Kegiatan Benahi yang ingin Anda tindaklanjuti?'},
                                           {id: 'tindak_lanjut_2', title: '7. Eksplorasi Tindak Lanjut (Ide Program)', content: 'Apa ide program/kegiatan untuk menindaklanjuti setiap Inspirasi Kegiatan Benahi?'},
                                           {id: 'dukungan', title: '8. Kebutuhan Dukungan', content: 'Apa dukungan yang Anda butuhkan (dari warga sekolah, masyarakat, pengawas) untuk mewujudkan ide program tersebut?'}
                                       ].map(q => (
                                           <div key={q.id} className="border-b border-slate-100 last:border-0">
                                               <button 
                                                   className="w-full flex justify-between items-center px-4 py-2 text-left text-sm font-medium hover:bg-slate-50 text-slate-900"
                                                   onClick={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}
                                               >
                                                   {q.title}
                                                   {expandedQuestion === q.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                               </button>
                                               {expandedQuestion === q.id && (
                                                   <div className="px-4 py-2 text-sm text-slate-900 bg-slate-50/50 italic border-t border-slate-100">
                                                       "{q.content}"
                                                   </div>
                                               )}
                                           </div>
                                       ))}
                                   </div>

                                   <div>
                                       <label className="block text-sm font-bold text-slate-900 mb-1">Catatan Refleksi & Diskusi</label>
                                       <textarea 
                                           className="w-full p-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
                                           rows={5} 
                                           placeholder="Tuliskan hasil refleksi, kesepakatan akar masalah, ide program, dan kebutuhan dukungan..."
                                           value={assistForm.catatan_diskusi}
                                           onChange={e => setAssistForm({...assistForm, catatan_diskusi: e.target.value})}
                                       />
                                   </div>
                               </div>
                           )}

                           {/* STEP 2 */}
                           {assistStep === 2 && (
                               <div className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
                                   <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                       <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                           <Users size={18}/> Langkah 2: Melibatkan Partisipasi Warga Sekolah
                                       </h3>
                                       <p className="text-sm text-blue-700">
                                           Fokus: Memastikan keterlibatan guru, tenaga kependidikan, dan warga sekolah lain untuk memperkaya temuan.
                                       </p>
                                   </div>

                                   <div className="p-4 border border-slate-200 rounded-lg space-y-4 bg-slate-50">
                                       <p className="text-sm font-bold text-slate-900">Ceklis Keterlibatan:</p>
                                       <div className="space-y-2">
                                           <label className="flex items-center gap-2 p-2 border border-slate-200 rounded hover:bg-white cursor-pointer bg-white shadow-sm">
                                               <input 
                                                   type="checkbox" 
                                                   className="accent-blue-600 w-4 h-4"
                                                   checked={assistForm.partisipasi_guru}
                                                   onChange={e => setAssistForm({...assistForm, partisipasi_guru: e.target.checked})}
                                               />
                                               <span className="text-sm text-slate-900 font-semibold">Melibatkan Guru & Tenaga Kependidikan</span>
                                           </label>
                                           <label className="flex items-center gap-2 p-2 border border-slate-200 rounded hover:bg-white cursor-pointer bg-white shadow-sm">
                                               <input 
                                                   type="checkbox" 
                                                   className="accent-blue-600 w-4 h-4"
                                                   checked={assistForm.partisipasi_ortu}
                                                   onChange={e => setAssistForm({...assistForm, partisipasi_ortu: e.target.checked})}
                                               />
                                               <span className="text-sm text-slate-900 font-semibold">Melibatkan Orang Tua / Komite Sekolah</span>
                                           </label>
                                           <label className="flex items-center gap-2 p-2 border border-slate-200 rounded hover:bg-white cursor-pointer bg-white shadow-sm">
                                               <input 
                                                   type="checkbox" 
                                                   className="accent-blue-600 w-4 h-4"
                                                   checked={assistForm.partisipasi_murid}
                                                   onChange={e => setAssistForm({...assistForm, partisipasi_murid: e.target.checked})}
                                               />
                                               <span className="text-sm text-slate-900 font-semibold">Melibatkan Perwakilan Murid (jika relevan)</span>
                                           </label>
                                       </div>

                                       <div>
                                           <label className="block text-sm font-bold text-slate-900 mb-1">Catatan Hasil Partisipasi</label>
                                           <textarea 
                                               className="w-full p-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
                                               rows={3} 
                                               placeholder="Apa masukan penting dari warga sekolah?"
                                               value={assistForm.catatan_partisipasi}
                                               onChange={e => setAssistForm({...assistForm, catatan_partisipasi: e.target.value})}
                                           />
                                       </div>
                                   </div>
                               </div>
                           )}

                           {/* STEP 3 */}
                           {assistStep === 3 && (
                               <div className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
                                   <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                       <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                           <CheckCircle2 size={18}/> Langkah 3: Mengaplikasikan Metode Pendampingan
                                       </h3>
                                       <p className="text-sm text-blue-700">
                                           Fokus: Membersamai kepala sekolah menyusun program kerja menggunakan metode yang telah direncanakan.
                                       </p>
                                   </div>

                                   <div className="p-4 border rounded-lg bg-slate-50">
                                        <div className="mb-4">
                                            <span className="text-xs font-bold text-slate-600 uppercase block mb-1">Rencana Metode Anda:</span>
                                            {activePlan ? (
                                                <div className="text-lg font-bold text-slate-900">{activePlan.metode_pendampingan}</div>
                                            ) : (
                                                <div className="text-rose-600 italic text-sm">Belum ada rencana pendampingan.</div>
                                            )}
                                        </div>
                                        <div>
                                           <label className="block text-sm font-bold text-slate-900 mb-1">Catatan Implementasi Metode</label>
                                           <textarea 
                                               className="w-full p-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
                                               rows={4} 
                                               placeholder="Bagaimana proses pendampingan berjalan? Apakah metode coaching/mentoring efektif?"
                                               value={assistForm.catatan_metode}
                                               onChange={e => setAssistForm({...assistForm, catatan_metode: e.target.value})}
                                           />
                                       </div>
                                   </div>
                               </div>
                           )}

                           {/* STEP 4 */}
                           {assistStep === 4 && (
                               <div className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
                                   <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                       <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                           <FileEdit size={18}/> Langkah 4: Memastikan Program Kerja (RKT)
                                       </h3>
                                       <p className="text-sm text-blue-700">
                                           Fokus: Membersamai penyusunan RKT & Anggaran. Memastikan program sesuai kebutuhan dan visi perubahan.
                                       </p>
                                   </div>

                                   {/* RKT Preview */}
                                   <div className="border rounded-lg overflow-hidden mb-4">
                                       <div className="bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 uppercase border-b flex justify-between items-center">
                                           <span>Draft RKT Sekolah Saat Ini</span>
                                           
                                           {/* VERIFICATION BUTTON */}
                                           {schoolRKT.length > 0 && (
                                                <button 
                                                    onClick={handleVerifyRKT}
                                                    className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-1 rounded text-[10px] hover:bg-emerald-700 font-bold"
                                                >
                                                    <ShieldCheck size={12} /> Verifikasi & Setujui RKT
                                                </button>
                                           )}
                                       </div>
                                       {schoolRKT.length === 0 ? (
                                           <div className="p-4 text-center text-sm text-slate-500 italic">Sekolah belum menginput RKT.</div>
                                       ) : (
                                           <div className="max-h-40 overflow-y-auto">
                                                <table className="w-full text-xs text-left">
                                                    <thead className="bg-slate-50 font-semibold text-slate-700">
                                                        <tr>
                                                            <th className="p-2">Masalah</th>
                                                            <th className="p-2">Kegiatan Benahi</th>
                                                            <th className="p-2">Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {schoolRKT.map(r => (
                                                            <tr key={r.id} className="border-b last:border-0">
                                                                <td className="p-2 text-slate-800">{r.indikator_identifikasi}</td>
                                                                <td className="p-2 font-medium text-slate-800">{r.kegiatan_benahi}</td>
                                                                <td className="p-2 text-center">
                                                                    <span className={`px-1.5 py-0.5 rounded ${r.status === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                                        {r.status}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                           </div>
                                       )}
                                   </div>

                                   <div className="p-4 border border-slate-200 rounded-lg space-y-3 bg-slate-50">
                                       <p className="text-sm font-bold text-slate-900">Verifikasi Pengawas:</p>
                                       <label className="flex items-center gap-2 p-2 border border-slate-200 rounded hover:bg-white cursor-pointer bg-white shadow-sm">
                                           <input 
                                               type="checkbox" 
                                               className="accent-blue-600 w-4 h-4"
                                               checked={assistForm.validasi_kebutuhan}
                                               onChange={e => setAssistForm({...assistForm, validasi_kebutuhan: e.target.checked})}
                                           />
                                           <span className="text-sm text-slate-900 font-semibold">Program disusun sesuai kebutuhan sekolah (berbasis data).</span>
                                       </label>
                                       <label className="flex items-center gap-2 p-2 border border-slate-200 rounded hover:bg-white cursor-pointer bg-white shadow-sm">
                                           <input 
                                               type="checkbox" 
                                               className="accent-blue-600 w-4 h-4"
                                               checked={assistForm.validasi_anggaran}
                                               onChange={e => setAssistForm({...assistForm, validasi_anggaran: e.target.checked})}
                                           />
                                           <span className="text-sm text-slate-900 font-semibold">Anggaran realistis dan sesuai aturan (Juknis BOS/BOP).</span>
                                       </label>

                                       <div>
                                           <label className="block text-sm font-bold text-slate-900 mb-1">Catatan Akhir Pendampingan Perencanaan</label>
                                           <textarea 
                                               className="w-full p-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
                                               rows={3} 
                                               placeholder="Kesimpulan pendampingan tahap perencanaan..."
                                               value={assistForm.catatan_final}
                                               onChange={e => setAssistForm({...assistForm, catatan_final: e.target.value})}
                                           />
                                       </div>
                                   </div>
                               </div>
                           )}

                           {/* STEP 5 (NEW) */}
                           {assistStep === 5 && (
                               <div className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
                                   <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                       <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                           <Send size={18}/> Langkah 5: Menginformasikan Luaran RKT dan RKAS
                                       </h3>
                                       <p className="text-sm text-blue-700">
                                           Fokus: Menginformasikan rencana program sekolah kepada Dinas Pendidikan dan mendorong dukungan dinas.
                                       </p>
                                   </div>

                                   <div className="p-4 border border-slate-200 rounded-lg space-y-3 bg-slate-50">
                                       <p className="text-sm font-bold text-slate-900">Konfirmasi Pelaporan:</p>
                                       <label className="flex items-center gap-2 p-2 border border-slate-200 rounded hover:bg-white cursor-pointer bg-white shadow-sm">
                                           <input 
                                               type="checkbox" 
                                               className="accent-blue-600 w-4 h-4"
                                               checked={assistForm.info_dinas}
                                               onChange={e => setAssistForm({...assistForm, info_dinas: e.target.checked})}
                                           />
                                           <span className="text-sm text-slate-900 font-semibold">
                                               Telah menginformasikan rencana kerja sekolah kepada Dinas Pendidikan.
                                           </span>
                                       </label>

                                       <div>
                                           <label className="block text-sm font-bold text-slate-900 mb-1">Catatan Respon Dinas / Dukungan</label>
                                           <textarea 
                                               className="w-full p-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
                                               rows={4} 
                                               placeholder="Apakah ada dukungan spesifik dari Dinas? Bagaimana tanggapan Dinas terhadap RKT sekolah?"
                                               value={assistForm.catatan_dinas}
                                               onChange={e => setAssistForm({...assistForm, catatan_dinas: e.target.value})}
                                           />
                                       </div>
                                   </div>
                               </div>
                           )}

                           {/* Navigation Buttons */}
                           <div className="flex justify-between mt-6 pt-4 border-t">
                               {assistStep > 1 ? (
                                   <button 
                                       onClick={() => setAssistStep(s => s - 1)}
                                       className="px-4 py-2 border rounded text-slate-700 hover:bg-slate-50 text-sm font-medium"
                                   >
                                       Kembali
                                   </button>
                               ) : <div></div>}
                               
                               {assistStep < 5 ? (
                                   <button 
                                       onClick={() => setAssistStep(s => s + 1)}
                                       className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 flex items-center gap-2 font-medium"
                                   >
                                       Lanjut <ChevronRight size={16} />
                                   </button>
                               ) : (
                                   <button 
                                       onClick={handleSaveAssist}
                                       className="px-4 py-2 bg-emerald-600 text-white rounded text-sm hover:bg-emerald-700 flex items-center gap-2 font-medium"
                                   >
                                       <Save size={16} /> Simpan Laporan Fase Perencanaan
                                   </button>
                               )}
                           </div>
                       </div>
                       
                       {/* History Log for this Phase */}
                       <div className="mt-8 pt-4 border-t-2 border-slate-100">
                          <h4 className="text-xs font-bold text-slate-600 uppercase mb-3">Riwayat Dokumentasi Perencanaan</h4>
                          {docHistory.filter(d => d.npsn_sekolah === selectedSchoolId && d.fase === 'PERENCANAAN').length === 0 ? (
                               <p className="text-xs text-slate-400 italic">Belum ada laporan tersimpan.</p>
                           ) : (
                               <div className="space-y-3">
                                   {docHistory.filter(d => d.npsn_sekolah === selectedSchoolId && d.fase === 'PERENCANAAN').map((doc, idx) => (
                                       <div key={idx} className="text-xs p-3 bg-slate-50 border rounded text-slate-800 whitespace-pre-wrap">
                                           <div className="font-bold text-blue-800 mb-1">{doc.tanggal_realisasi}</div>
                                           {doc.catatan_pendampingan}
                                       </div>
                                   ))}
                               </div>
                           )}
                       </div>
                   </div>
                )}
             </Card>
           )}

           {activeTab === 'monitor' && (
             <div className="space-y-6">
                 <Card title="Monitoring Pelaksanaan Program (Input Sekolah)">
                    {schoolRKT.length === 0 ? <p className="text-sm text-slate-500">Belum ada data.</p> : (
                       <div className="space-y-4">
                          {schoolRKT.map(item => {
                             const impl = getImplementationByRKTId(item.id);
                             return (
                                <div key={item.id} className="p-3 border rounded-lg bg-slate-50">
                                   <p className="font-bold text-sm text-blue-900">{item.kegiatan_benahi}</p>
                                   {impl ? (
                                      <div className="mt-2 text-xs space-y-1 text-slate-700">
                                         <p><strong>PJ:</strong> {impl.penanggung_jawab}</p>
                                         <p><strong>Waktu:</strong> {impl.waktu_pelaksanaan}</p>
                                         <p><strong>Hambatan:</strong> <span className="text-red-600">{impl.hambatan_kendala}</span></p>
                                         {impl.link_dokumentasi && <a href={impl.link_dokumentasi} target="_blank" className="text-blue-500 underline">Lihat Bukti</a>}
                                      </div>
                                   ) : (
                                      <p className="text-xs text-slate-400 mt-1">Belum ada laporan pelaksanaan.</p>
                                   )}
                                </div>
                             )
                          })}
                       </div>
                    )}
                 </Card>
                 
                 <Card title="Input Dokumentasi Pelaksanaan">
                    <div className="space-y-3">
                       <div>
                          <label className="block text-xs font-medium text-slate-800 mb-1">Catatan Monitoring</label>
                          <textarea className="w-full p-2 border rounded text-sm text-slate-900" rows={2} value={docForm.catatan_pendampingan} onChange={e => setDocForm({...docForm, catatan_pendampingan: e.target.value})} placeholder="Hasil pengamatan pelaksanaan..." />
                       </div>
                       <div>
                          <label className="block text-xs font-medium text-slate-800 mb-1">Tanggal Monitoring</label>
                          <input type="date" className="w-full p-2 border rounded text-sm text-slate-900" value={docForm.tanggal_realisasi} onChange={e => setDocForm({...docForm, tanggal_realisasi: e.target.value})} />
                       </div>
                       <button onClick={() => handleSaveDoc('PELAKSANAAN')} className="bg-emerald-600 text-white px-4 py-2 rounded text-sm hover:bg-emerald-700 font-medium">Simpan Monitoring</button>
                    </div>

                    {/* HISTORY LIST */}
                    <div className="mt-6 border-t pt-4">
                       <h4 className="text-xs font-bold text-slate-700 uppercase mb-2 flex items-center gap-1">
                          <Clock size={14}/> Riwayat Inputan
                       </h4>
                       {docHistory.filter(d => d.npsn_sekolah === selectedSchoolId && d.fase === 'PELAKSANAAN').length === 0 ? (
                           <p className="text-xs text-slate-400 italic">Belum ada riwayat.</p>
                       ) : (
                           <div className="space-y-2">
                               {docHistory.filter(d => d.npsn_sekolah === selectedSchoolId && d.fase === 'PELAKSANAAN').map((doc, idx) => (
                                   <div key={idx} className="text-xs p-2 bg-slate-50 border rounded text-slate-800">
                                       <div className="font-bold">{doc.tanggal_realisasi}</div>
                                       <div>{doc.catatan_pendampingan}</div>
                                   </div>
                               ))}
                           </div>
                       )}
                    </div>
                 </Card>
             </div>
           )}

           {activeTab === 'evaluate' && (
              <div className="space-y-6">
                 <Card title="Evaluasi Program Sekolah">
                    {schoolRKT.map(item => {
                        const ev = getEvaluationByRKTId(item.id);
                        if (!ev) return null;
                        return (
                           <div key={item.id} className="mb-3 p-3 border border-slate-200 rounded-lg">
                              <p className="font-bold text-sm text-slate-900">{item.kegiatan_benahi}</p>
                              <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                                 <div className="bg-emerald-50 p-2 rounded text-emerald-900">
                                    <strong>Dampak:</strong> {ev.dampak_program}
                                 </div>
                                 <div className="bg-rose-50 p-2 rounded text-rose-900">
                                    <strong>Kekurangan:</strong> {ev.kekurangan_program}
                                 </div>
                              </div>
                           </div>
                        )
                    })}
                 </Card>

                 <Card title="Input Rekomendasi ke Dinas Pendidikan">
                    <div className="space-y-3">
                       <div className="bg-amber-50 p-3 rounded text-xs text-amber-900 mb-2 border border-amber-100">
                          Berikan rekomendasi intervensi untuk Dinas berdasarkan masalah yang ditemukan di sekolah ini.
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-slate-800 mb-1">Masalah Utama (Simpulan)</label>
                          <input type="text" className="w-full p-2 border rounded-md text-sm text-slate-900" value={recForm.masalah_utama} onChange={e => setRecForm({...recForm, masalah_utama: e.target.value})} placeholder="Contoh: Kompetensi guru masih rendah..." />
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-slate-800 mb-1">Rekomendasi Kegiatan untuk Dinas</label>
                          <textarea className="w-full p-2 border rounded-md text-sm text-slate-900" rows={3} value={recForm.rekomendasi_dinas} onChange={e => setRecForm({...recForm, rekomendasi_dinas: e.target.value})} placeholder="Saran program tingkat dinas..." />
                       </div>
                       <button onClick={handleSaveRec} className="w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700">Kirim Rekomendasi</button>
                    </div>
                 </Card>
              </div>
           )}

        </div>
      </div>
    </div>
  );
};