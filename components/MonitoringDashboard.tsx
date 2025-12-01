

import React, { useEffect, useState } from 'react';
import { getMonitoringData } from '../services/mockData';
import { SchoolProgress } from '../types';
import { Card, StatCard } from './ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, FileText, Banknote, Filter } from 'lucide-react';

export const MonitoringDashboard: React.FC = () => {
  const [data, setData] = useState<SchoolProgress[]>([]);
  const [filterProv, setFilterProv] = useState<string>('ALL');

  useEffect(() => {
    // Load fresh data
    setData(getMonitoringData());
  }, []);

  // Filter Data
  const filteredData = data.filter(item => {
    if (filterProv !== 'ALL' && item.user.province !== filterProv) return false;
    return true;
  });

  // Calculate Stats
  const totalSchools = filteredData.length;
  const startedRKT = filteredData.filter(d => d.rktCount > 0).length;
  const startedRKAS = filteredData.filter(d => d.rkasTotal > 0).length;
  const totalBudget = filteredData.reduce((acc, curr) => acc + curr.rkasTotal, 0);

  // Chart Data: RKT Status Distribution
  const chartData = [
    { name: 'Belum Mulai', value: filteredData.filter(d => d.rktStatus === 'Belum Mulai').length, color: '#94a3b8' },
    { name: 'Sedang Mengerjakan (Draft)', value: filteredData.filter(d => d.rktStatus === 'Draft').length, color: '#f59e0b' },
    { name: 'Selesai (Ada Anggaran)', value: filteredData.filter(d => d.rktStatus === 'Final').length, color: '#10b981' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Monitoring Progres Nasional</h1>
          <p className="text-slate-500">Pantau aktivitas perencanaan satuan pendidikan di seluruh wilayah.</p>
        </div>
        
        <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-500"/>
            <select 
              className="p-2 border border-slate-300 rounded-md text-sm"
              value={filterProv}
              onChange={(e) => setFilterProv(e.target.value)}
            >
              <option value="ALL">Semua Provinsi</option>
              <option value="Provinsi Papua Barat">Papua Barat</option>
              <option value="Provinsi Papua Barat Daya">Papua Barat Daya</option>
            </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Total Sekolah Terdaftar" 
          value={totalSchools} 
          icon={<Users size={20} />}
          color="blue"
        />
        <StatCard 
          label="Partisipasi RKT" 
          value={`${startedRKT} (${totalSchools > 0 ? Math.round(startedRKT/totalSchools*100) : 0}%)`} 
          icon={<FileText size={20} />}
          color="yellow"
        />
        <StatCard 
          label="Partisipasi Anggaran (RKAS)" 
          value={`${startedRKAS} (${totalSchools > 0 ? Math.round(startedRKAS/totalSchools*100) : 0}%)`} 
          icon={<Banknote size={20} />}
          color="green"
        />
        <StatCard 
          label="Total Anggaran Terencana" 
          value={`Rp ${(totalBudget/1000000).toFixed(0)} Jt`} 
          icon={<Banknote size={20} />}
          color="blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Status Pengerjaan RKT/RKAS" className="lg:col-span-1 min-h-[300px]">
           <div className="h-[250px] w-full mt-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                 <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />
                 <YAxis allowDecimals={false} />
                 <Tooltip cursor={{fill: 'transparent'}} />
                 <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                   {chartData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
        </Card>

        <Card title="Detail Progres per Sekolah" className="lg:col-span-2">
           <div className="overflow-x-auto max-h-[400px]">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase text-xs sticky top-0">
                  <tr>
                    <th className="px-4 py-3">Nama Sekolah</th>
                    <th className="px-4 py-3">Wilayah</th>
                    <th className="px-4 py-3 text-center">Jml Kegiatan RKT</th>
                    <th className="px-4 py-3 text-right">Rencana Anggaran</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredData.length === 0 ? (
                    <tr><td colSpan={5} className="p-4 text-center text-slate-500">Data tidak ditemukan.</td></tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr key={item.user.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.user.name}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">
                          {item.user.district}, <br/> {item.user.province}
                        </td>
                        <td className="px-4 py-3 text-center">{item.rktCount}</td>
                        <td className="px-4 py-3 text-right font-mono">
                           {item.rkasTotal > 0 ? `Rp ${item.rkasTotal.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold 
                            ${item.rktStatus === 'Final' ? 'bg-emerald-100 text-emerald-700' : 
                              item.rktStatus === 'Draft' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
                            {item.rktStatus}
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
    </div>
  );
};
