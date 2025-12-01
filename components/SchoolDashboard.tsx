
import React from 'react';
import { RaporPendidikan } from '../types';
import { 
  getAkarMasalah, 
  getRKTByNPSN, 
  getAllRKASByNPSN, 
  getImplementationByRKTId, 
  getEvaluationByRKTId 
} from '../services/mockData';
import { Card, StatCard } from './ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { AlertCircle, BookOpen, Calculator, Smile, TrendingUp, Shield, Users, ArrowRight, Lightbulb, CheckCircle2, CircleDashed, ArrowRightCircle, Briefcase, ThumbsUp, Info, AlertTriangle } from 'lucide-react';
import { PlanningModule } from './PlanningModule';

interface SchoolDashboardProps {
  data: RaporPendidikan;
}

export const SchoolDashboard: React.FC<SchoolDashboardProps> = ({ data }) => {
  const chartData = [
    { name: 'Literasi', score: data.skor_literasi },
    { name: 'Numerasi', score: data.skor_numerasi },
    { name: 'Karakter', score: data.skor_karakter },
    { name: 'Keamanan', score: data.skor_iklim_keamanan },
    { name: 'Kebinekaan', score: data.skor_iklim_kebinekaan },
    { name: 'Kualitas', score: data.skor_kualitas_pembelajaran },
  ];

  // Tambahkan Indikator SMK jika jenjang SMK
  if (data.jenjang === 'SMK' && data.skor_penyerapan_lulusan !== undefined) {
      chartData.push({ name: 'Penyerapan', score: data.skor_penyerapan_lulusan });
      chartData.push({ name: 'Kepuasan Dunia Kerja', score: data.skor_kepuasan_dunia_kerja || 0 });
  }

  // --- Logic PBD Progress Tracker ---
  
  // 1. Identifikasi & Perencanaan (RKT)
  const recommendations = getAkarMasalah(data); // Masalah Rekomendasi
  const rktItems = getRKTByNPSN(data.npsn); // Program Benahi
  
  // Hitung berapa rekomendasi yang sudah dibuatkan programnya di RKT
  // Kita cek apakah indikator rekomendasi ada di list RKT
  const solvedIssuesCount = recommendations.filter(rec => 
    rktItems.some(rkt => rkt.indikator_identifikasi === rec.indikator)
  ).length;
  const progressRKT = recommendations.length > 0 ? (solvedIssuesCount / recommendations.length) * 100 : 0;

  // 2. Penganggaran (RKAS)
  const rktNeedBudget = rktItems.filter(r => r.butuh_biaya);
  const rkasItems = getAllRKASByNPSN(data.npsn);
  // Cek RKT butuh biaya yang ID-nya ada di tabel RKAS
  const budgetedCount = rktNeedBudget.filter(rkt => 
    rkasItems.some(rkas => rkas.rkt_id === rkt.id)
  ).length;
  // Jika tidak ada yg butuh biaya, anggap 100% (atau 0 jika belum ada RKT)
  const progressRKAS = rktNeedBudget.length > 0 
    ? (budgetedCount / rktNeedBudget.length) * 100 
    : (rktItems.length > 0 ? 100 : 0);

  // 3. Keterlaksanaan (Implementasi)
  // Hitung berapa RKT yang punya data Implementation
  const implementationCount = rktItems.filter(rkt => getImplementationByRKTId(rkt.id)).length;
  const progressImpl = rktItems.length > 0 ? (implementationCount / rktItems.length) * 100 : 0;

  // 4. Evaluasi
  // Hitung berapa RKT yang punya data Evaluation
  const evaluationCount = rktItems.filter(rkt => getEvaluationByRKTId(rkt.id)).length;
  const progressEval = rktItems.length > 0 ? (evaluationCount / rktItems.length) * 100 : 0;

  // Total Progress Average
  const totalProgress = Math.round((progressRKT + progressRKAS + progressImpl + progressEval) / 4);

  // --- End Logic ---

  // Identifikasi Masalah based on data for display
  const identifiedIssues = getAkarMasalah(data);

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'green';
    if (score >= 50) return 'yellow';
    return 'red';
  };

  const getHexColor = (score: number) => {
    if (score >= 70) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#e11d48';
  };

  const getRankDescription = (percentile: number) => {
    if (percentile <= 20) return "Atas (Top 20%)";
    if (percentile <= 40) return "Menengah Atas (21-40%)";
    if (percentile <= 60) return "Menengah (41-60%)";
    if (percentile <= 80) return "Menengah Bawah (61-80%)";
    return "Bawah (81-100%)";
  };

  const isUrgentNote = data.catatan_bpmp && (data.catatan_bpmp.includes('PERBAIKAN') || data.catatan_bpmp.includes('INTERVENSI') || data.catatan_bpmp.includes('SEGERA'));

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{data.nama_sekolah}</h1>
          <p className="text-slate-500">NPSN: {data.npsn} | {data.kabupaten}, {data.provinsi}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
           {/* SPM Badge Removed as per request */}
           <span className="text-xs text-slate-500">Peringkat di Kab: <strong>{getRankDescription(data.rank_kabupaten_percentile)}</strong></span>
        </div>
      </div>

      {/* CATATAN BPMP (VISUAL ENHANCED) */}
      {data.catatan_bpmp && (
        <div className={`p-4 rounded-xl flex gap-3 items-start animate-in fade-in slide-in-from-top-2 border ${isUrgentNote ? 'bg-amber-50 border-amber-200' : 'bg-indigo-50 border-indigo-200'}`}>
            {isUrgentNote ? <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={24} /> : <Info className="text-indigo-600 shrink-0 mt-0.5" size={24} />}
            <div>
                <h4 className={`text-sm font-bold mb-1 ${isUrgentNote ? 'text-amber-900' : 'text-indigo-900'}`}>
                    CATATAN / REKOMENDASI BPMP {isUrgentNote ? '(PENTING)' : ''}:
                </h4>
                <p className={`text-sm whitespace-pre-wrap leading-relaxed ${isUrgentNote ? 'text-amber-800' : 'text-indigo-800'}`}>{data.catatan_bpmp}</p>
            </div>
        </div>
      )}

      {/* PBD Progress Tracker Section */}
      <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
        <div className="bg-blue-50/50 px-6 py-4 border-b border-blue-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-blue-900">Progres Perencanaan Berbasis Data (PBD)</h3>
              <p className="text-sm text-blue-600">Siklus Perencanaan, Pelaksanaan, hingga Evaluasi</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-blue-600">{totalProgress}%</span>
              <p className="text-xs text-slate-500">Total Selesai</p>
            </div>
        </div>
        <div className="p-6">
          {/* Progress Bar Visual */}
          <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6">
             <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${totalProgress}%` }}></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             {/* Step 1: Perencanaan */}
             <div className={`p-4 rounded-lg border relative ${progressRKT === 100 ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-start mb-2">
                   <div className="font-semibold text-slate-800">1. Perencanaan</div>
                   {progressRKT === 100 ? <CheckCircle2 className="text-emerald-500" size={20}/> : <CircleDashed className="text-slate-400" size={20}/>}
                </div>
                <div className="text-sm text-slate-600 mb-1">RKT vs Rekomendasi</div>
                <div className="text-2xl font-bold text-slate-900">
                  {solvedIssuesCount} <span className="text-sm font-normal text-slate-400">/ {recommendations.length}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Masalah terakomodir di RKT</div>
             </div>

             {/* Step 2: Penganggaran */}
             <div className={`p-4 rounded-lg border relative ${progressRKAS === 100 ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-start mb-2">
                   <div className="font-semibold text-slate-800">2. Penganggaran</div>
                   {progressRKAS === 100 ? <CheckCircle2 className="text-emerald-500" size={20}/> : <CircleDashed className="text-slate-400" size={20}/>}
                </div>
                <div className="text-sm text-slate-600 mb-1">RKAS vs Kegiatan Berbiaya</div>
                <div className="text-2xl font-bold text-slate-900">
                   {budgetedCount} <span className="text-sm font-normal text-slate-400">/ {rktNeedBudget.length}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Kegiatan masuk di ARKAS</div>
             </div>

             {/* Step 3: Pelaksanaan */}
             <div className={`p-4 rounded-lg border relative ${progressImpl === 100 ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-start mb-2">
                   <div className="font-semibold text-slate-800">3. Pelaksanaan</div>
                   {progressImpl === 100 ? <CheckCircle2 className="text-emerald-500" size={20}/> : <CircleDashed className="text-slate-400" size={20}/>}
                </div>
                <div className="text-sm text-slate-600 mb-1">Realisasi Program</div>
                <div className="text-2xl font-bold text-slate-900">
                   {implementationCount} <span className="text-sm font-normal text-slate-400">/ {rktItems.length}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Program terlaksana</div>
             </div>

             {/* Step 4: Evaluasi */}
             <div className={`p-4 rounded-lg border relative ${progressEval === 100 ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-start mb-2">
                   <div className="font-semibold text-slate-800">4. Evaluasi</div>
                   {progressEval === 100 ? <CheckCircle2 className="text-emerald-500" size={20}/> : <CircleDashed className="text-slate-400" size={20}/>}
                </div>
                <div className="text-sm text-slate-600 mb-1">Refleksi Akhir</div>
                <div className="text-2xl font-bold text-slate-900">
                   {evaluationCount} <span className="text-sm font-normal text-slate-400">/ {rktItems.length}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Program dievaluasi</div>
             </div>
          </div>
        </div>
      </div>

      {/* Indikator Prioritas Stats */}
      <h3 className="text-lg font-semibold text-slate-800">Capaian {data.jenjang === 'SMK' ? '8' : '6'} Indikator Prioritas</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard 
          label="Kemampuan Literasi" 
          value={data.skor_literasi} 
          delta={data.delta_literasi}
          color={getScoreColor(data.skor_literasi)}
          icon={<BookOpen size={20} />}
        />
        <StatCard 
          label="Kemampuan Numerasi" 
          value={data.skor_numerasi} 
          delta={data.delta_numerasi}
          color={getScoreColor(data.skor_numerasi)}
          icon={<Calculator size={20} />}
        />
        <StatCard 
          label="Karakter" 
          value={data.skor_karakter} 
          delta={data.delta_karakter}
          color={getScoreColor(data.skor_karakter)}
          icon={<Smile size={20} />}
        />
        <StatCard 
          label="Iklim Keamanan Sekolah" 
          value={data.skor_iklim_keamanan} 
          delta={data.delta_iklim_keamanan}
          color={getScoreColor(data.skor_iklim_keamanan)}
          icon={<Shield size={20} />}
        />
        <StatCard 
          label="Iklim Kebinekaan" 
          value={data.skor_iklim_kebinekaan} 
          delta={data.delta_iklim_kebinekaan}
          color={getScoreColor(data.skor_iklim_kebinekaan)}
          icon={<Users size={20} />}
        />
        <StatCard 
          label="Kualitas Pembelajaran" 
          value={data.skor_kualitas_pembelajaran} 
          delta={data.delta_kualitas_pembelajaran}
          color={getScoreColor(data.skor_kualitas_pembelajaran)}
          icon={<TrendingUp size={20} />}
        />
        
        {/* Tambahan untuk SMK */}
        {data.jenjang === 'SMK' && (
            <>
                <StatCard 
                    label="Penyerapan Lulusan SMK" 
                    value={data.skor_penyerapan_lulusan || 0} 
                    delta={data.delta_penyerapan_lulusan}
                    color={getScoreColor(data.skor_penyerapan_lulusan || 0)}
                    icon={<Briefcase size={20} />}
                />
                <StatCard 
                    label="Kepuasan Dunia Kerja" 
                    value={data.skor_kepuasan_dunia_kerja || 0} 
                    delta={data.delta_kepuasan_dunia_kerja}
                    color={getScoreColor(data.skor_kepuasan_dunia_kerja || 0)}
                    icon={<ThumbsUp size={20} />}
                />
            </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card title="Peta Mutu Satuan Pendidikan" className="lg:col-span-2 min-h-[400px]">
          <div className="h-[350px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                  data={chartData} 
                  layout="vertical" 
                  margin={{ top: 5, right: 50, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={150} 
                    tick={{fontSize: 11, fill: '#64748b', fontWeight: 600}} 
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [value, 'Skor Capaian']}
                />
                <Bar 
                    dataKey="score" 
                    radius={[0, 6, 6, 0]} 
                    barSize={24}
                    background={{ fill: '#f8fafc', radius: [0, 6, 6, 0] }}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getHexColor(entry.score)} />
                  ))}
                  <LabelList 
                    dataKey="score" 
                    position="right" 
                    style={{ fill: '#334155', fontSize: 12, fontWeight: 'bold' }} 
                    formatter={(val: number) => val.toFixed(1)}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Identifikasi & Refleksi Akar Masalah (Drill-down) */}
        <Card title="Identifikasi & Refleksi Masalah" className="lg:col-span-1 border-l-4 border-l-rose-500">
          <div className="space-y-4">
             <p className="text-sm text-slate-500 mb-2">Berdasarkan capaian indikator yang merah/kuning, berikut adalah akar masalah yang teridentifikasi:</p>
             
             {identifiedIssues.length === 0 ? (
               <div className="p-4 bg-emerald-50 text-emerald-800 rounded-lg text-sm">
                 Selamat! Semua indikator prioritas Anda dalam kategori Baik. Pertahankan kualitas layanan.
               </div>
             ) : (
               identifiedIssues.map((item, idx) => (
                 <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                       <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                       <h4 className="font-semibold text-slate-800 text-sm">{item.indikator}</h4>
                       <span className="text-xs bg-rose-100 text-rose-800 px-1.5 rounded">{item.skor}</span>
                    </div>
                    
                    <div className="space-y-2 pl-4 border-l-2 border-slate-100">
                       <div className="text-xs">
                          <span className="font-medium text-slate-500 block">Akar Masalah (Level 1):</span>
                          {item.akar_masalah_l1}
                       </div>
                       <div className="text-xs">
                          <span className="font-medium text-slate-500 block">Sub-indikator (Level 2):</span>
                          {item.akar_masalah_l2}
                       </div>
                    </div>

                    <a href={item.inspirasi_link} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-xs font-medium text-blue-600 bg-blue-50 p-2 rounded hover:bg-blue-100 transition">
                      <Lightbulb size={14} /> Inspirasi Benahi (PMM) <ArrowRight size={12} />
                    </a>
                 </div>
               ))
             )}
          </div>
        </Card>
      </div>

      {/* PBD Planning Section */}
      <div className="pt-6 border-t border-slate-200">
         <h2 className="text-xl font-bold text-slate-800 mb-2">Benahi Perencanaan (RKT & RKAS)</h2>
         <p className="text-slate-500 mb-6 text-sm">Susun kegiatan benahi berdasarkan akar masalah yang telah diidentifikasi di atas.</p>
         <PlanningModule schoolData={data} suggestions={identifiedIssues} />
      </div>
    </div>
  );
};
