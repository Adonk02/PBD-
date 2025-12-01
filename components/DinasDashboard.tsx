

import React from 'react';
import { User, RaporPendidikan } from '../types';
import { getAkarMasalah, getRKTByNPSN, getAllRKASByNPSN, getImplementationByRKTId, getEvaluationByRKTId } from '../services/mockData';
import { Card, StatCard } from './ui/Card';
import { PlanningModule } from './PlanningModule';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Building2, TrendingUp, AlertTriangle, CheckCircle2, CircleDashed, Info } from 'lucide-react';

interface DinasDashboardProps {
  user: User;
  data: RaporPendidikan; // Dinas Rapor Data
}

export const DinasDashboard: React.FC<DinasDashboardProps> = ({ user, data }) => {
  const chartData = [
    { name: 'Literasi', score: data.skor_literasi },
    { name: 'Numerasi', score: data.skor_numerasi },
    { name: 'Karakter', score: data.skor_karakter },
    { name: 'Keamanan', score: data.skor_iklim_keamanan },
    { name: 'Kebinekaan', score: data.skor_iklim_kebinekaan },
    { name: 'Kualitas', score: data.skor_kualitas_pembelajaran },
  ];

  const identifiedIssues = getAkarMasalah(data);
  const rktItems = getRKTByNPSN(user.scopeId); // Using DINAS ID
  const rkasItems = getAllRKASByNPSN(user.scopeId);

  // --- Logic PBD Progress Tracker (Copied logic from SchoolDashboard but for Dinas) ---
  const recommendations = identifiedIssues;
  const solvedIssuesCount = recommendations.filter(rec => rktItems.some(rkt => rkt.indikator_identifikasi === rec.indikator)).length;
  const progressRKT = recommendations.length > 0 ? (solvedIssuesCount / recommendations.length) * 100 : 0;
  const rktNeedBudget = rktItems.filter(r => r.butuh_biaya);
  const budgetedCount = rktNeedBudget.filter(rkt => rkasItems.some(rkas => rkas.rkt_id === rkt.id)).length;
  const progressRKAS = rktNeedBudget.length > 0 ? (budgetedCount / rktNeedBudget.length) * 100 : (rktItems.length > 0 ? 100 : 0);
  const implementationCount = rktItems.filter(rkt => getImplementationByRKTId(rkt.id)).length;
  const progressImpl = rktItems.length > 0 ? (implementationCount / rktItems.length) * 100 : 0;
  const evaluationCount = rktItems.filter(rkt => getEvaluationByRKTId(rkt.id)).length;
  const progressEval = rktItems.length > 0 ? (evaluationCount / rktItems.length) * 100 : 0;
  const totalProgress = Math.round((progressRKT + progressRKAS + progressImpl + progressEval) / 4);
  // --- End Logic ---

  const getScoreColor = (score: number) => {
      if (score >= 70) return 'green';
      if (score >= 50) return 'yellow';
      return 'red';
  };

  const isUrgentNote = data.catatan_bpmp && (data.catatan_bpmp.includes('PERBAIKAN') || data.catatan_bpmp.includes('INTERVENSI') || data.catatan_bpmp.includes('SEGERA'));


  return (
    <div className="space-y-8">
       {/* Header */}
       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
              <h1 className="text-2xl font-bold text-slate-900">Dasbor PBD Dinas Pendidikan</h1>
              <p className="text-slate-500">{user.district}, {user.province}</p>
          </div>
          <div className="text-right">
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${data.indeks_spm >= 70 ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-amber-100 text-amber-800 border-amber-200'}`}>
                 Indeks SPM: {data.indeks_spm} ({data.kategori_spm})
              </span>
          </div>
       </div>

       {/* CATATAN BPMP (NEW) */}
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

       {/* Progress Tracker */}
       <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
            <div className="bg-blue-50/50 px-6 py-4 border-b border-blue-100 flex justify-between items-center">
                <div>
                <h3 className="text-lg font-bold text-blue-900">Progres PBD Dinas Pendidikan</h3>
                <p className="text-sm text-blue-600">Siklus Perencanaan Daerah</p>
                </div>
                <div className="text-right">
                <span className="text-2xl font-bold text-blue-600">{totalProgress}%</span>
                <p className="text-xs text-slate-500">Total Selesai</p>
                </div>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Perencanaan', val: progressRKT, count: solvedIssuesCount, total: recommendations.length },
                    { label: 'Penganggaran', val: progressRKAS, count: budgetedCount, total: rktNeedBudget.length },
                    { label: 'Pelaksanaan', val: progressImpl, count: implementationCount, total: rktItems.length },
                    { label: 'Evaluasi', val: progressEval, count: evaluationCount, total: rktItems.length },
                ].map((item, i) => (
                    <div key={i} className={`p-4 rounded-lg border ${item.val === 100 ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                        <div className="flex justify-between mb-2">
                            <span className="font-semibold text-slate-800">{i+1}. {item.label}</span>
                            {item.val === 100 ? <CheckCircle2 size={18} className="text-emerald-500"/> : <CircleDashed size={18} className="text-slate-400"/>}
                        </div>
                        <div className="text-2xl font-bold text-slate-900">{item.count} <span className="text-sm font-normal text-slate-400">/ {item.total}</span></div>
                    </div>
                ))}
            </div>
       </div>

       {/* Rapor & Issues */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <Card title="Capaian Indikator Prioritas Daerah" className="lg:col-span-2 min-h-[400px]">
              <div className="h-[320px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={24}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.score >= 70 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#e11d48'} />
                        ))}
                    </Bar>
                </BarChart>
                </ResponsiveContainer>
              </div>
           </Card>

           <Card title="Identifikasi Masalah Daerah" className="lg:col-span-1 border-l-4 border-l-rose-500">
                <div className="space-y-4">
                    {identifiedIssues.length === 0 ? (
                        <p className="text-emerald-600 font-medium">Semua indikator dalam kondisi baik.</p>
                    ) : (
                        identifiedIssues.map((issue, idx) => (
                            <div key={idx} className="p-3 bg-white border border-slate-200 rounded shadow-sm">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                                    <h4 className="font-bold text-slate-800 text-sm">{issue.indikator}</h4>
                                </div>
                                <p className="text-xs text-slate-500 ml-4">{issue.akar_masalah_l1}</p>
                            </div>
                        ))
                    )}
                </div>
           </Card>
       </div>

       {/* Integrated Planning Module for Dinas */}
       <div className="pt-6 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-2">Perencanaan Daerah (RKT & RKAS Dinas)</h2>
            <p className="text-slate-500 mb-6 text-sm">Susun program intervensi daerah berdasarkan masalah di atas.</p>
            <PlanningModule schoolData={data} suggestions={identifiedIssues} isDinas={true} />
       </div>
    </div>
  );
};
