
import React, { useMemo, useState } from 'react';
import { getAllRapor } from '../services/mockData';
import { User, UserRole } from '../types';
import { Card, StatCard } from './ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { Map, School, Users, AlertTriangle, Filter, ArrowUpDown, BookOpen } from 'lucide-react';

interface RegionalDashboardProps {
  user?: User; // Made optional to support direct render if needed, but App passes it
}

export const RegionalDashboard: React.FC<RegionalDashboardProps> = ({ user }) => {
  const allData = getAllRapor();
  
  // Chart Controls State
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc'); // asc = lowest first (priority)
  const [dataLimit, setDataLimit] = useState<number>(20);

  // --- Filtering Logic Based on User Role & Hierarchy ---
  const filteredData = useMemo(() => {
    if (!user) return allData;

    switch (user.role) {
      case UserRole.BPMP:
        // Jika User BPMP memiliki district (Wali Wilayah), filter per kabupaten
        if (user.district) {
           return allData.filter(d => d.kabupaten === user.district);
        }
        // Jika tidak (Admin Provinsi), filter per provinsi
        return allData.filter(d => d.provinsi === user.province);
      case UserRole.DINAS:
        return allData.filter(d => d.kabupaten === user.district);
      case UserRole.PENGAWAS:
        // Pengawas looks at schools in their district (or assigned schools)
        return allData.filter(d => d.kabupaten === user.district);
      case UserRole.SUPER_ADMIN:
        return allData;
      default:
        return allData;
    }
  }, [user, allData]);

  // --- Chart Data Preparation ---
  // Is District View if user is DINAS, PENGAWAS, or BPMP with district assigned
  const isDistrictView = user?.role === UserRole.DINAS || user?.role === UserRole.PENGAWAS || (user?.role === UserRole.BPMP && !!user?.district);
  
  // Logic to show SPM or not (Only show SPM for District aggregates, NOT for schools)
  // Request: "hilangkan SPM sekolah yang ada SPM hanya rapor dinas pendidikan"
  const showSPM = !isDistrictView;

  const rawChartData = useMemo(() => {
    if (isDistrictView) {
      // Logic for DINAS/PENGAWAS/BPMP KAB: Show individual Schools
      return filteredData.map(school => ({
        name: school.nama_sekolah,
        spm: 0, // Disable SPM for schools
        literasi: school.skor_literasi,
        numerasi: school.skor_numerasi,
        keamanan: school.skor_iklim_keamanan
      }));
    } else {
      // Logic for BPMP PROV/SUPER_ADMIN: Aggregate by District
      const districts = Array.from(new Set(filteredData.map(d => d.kabupaten)));
      return districts.map(district => {
        const schoolsInDistrict = filteredData.filter(d => d.kabupaten === district);
        const count = schoolsInDistrict.length;
        
        const avg = (key: keyof typeof schoolsInDistrict[0]) => 
          count > 0 ? schoolsInDistrict.reduce((acc, curr) => acc + (curr[key] as number), 0) / count : 0;

        return {
          name: district,
          spm: parseFloat(avg('indeks_spm').toFixed(1)),
          literasi: parseFloat(avg('skor_literasi').toFixed(1)),
          numerasi: parseFloat(avg('skor_numerasi').toFixed(1)),
          keamanan: parseFloat(avg('skor_iklim_keamanan').toFixed(1))
        };
      });
    }
  }, [filteredData, isDistrictView]);

  // --- Sort & Limit Chart Data ---
  const processedChartData = useMemo(() => {
    let data = [...rawChartData];
    
    // Sort logic
    if (showSPM) {
        // Sort by SPM for Aggregates
        data.sort((a, b) => {
            return sortOrder === 'asc' ? a.spm - b.spm : b.spm - a.spm;
        });
    } else {
        // Sort by Literasi for Schools (as SPM is hidden)
        data.sort((a, b) => {
            return sortOrder === 'asc' ? a.literasi - b.literasi : b.literasi - a.literasi;
        });
    }

    // Limit (only if limit is set > 0)
    if (dataLimit > 0 && data.length > dataLimit) {
        data = data.slice(0, dataLimit);
    }

    return data;
  }, [rawChartData, sortOrder, dataLimit, showSPM]);

  // Aggregation Stats
  const avgLiterasi = filteredData.length > 0 
    ? (filteredData.reduce((acc, curr) => acc + curr.skor_literasi, 0) / filteredData.length).toFixed(1) 
    : '0';
  const avgNumerasi = filteredData.length > 0 
    ? (filteredData.reduce((acc, curr) => acc + curr.skor_numerasi, 0) / filteredData.length).toFixed(1) 
    : '0';
  const totalSchools = filteredData.length;
  const belumTuntasCount = filteredData.filter(d => d.kategori_spm === 'Belum Tuntas').length;

  // Title Logic
  const getRegionTitle = () => {
      if (user?.role === UserRole.DINAS || user?.role === UserRole.PENGAWAS || (user?.role === UserRole.BPMP && user.district)) {
          return user.district;
      }
      if (user?.role === UserRole.BPMP) {
          return user.province;
      }
      return 'Nasional / Multi-Provinsi';
  };
  
  const regionTitle = getRegionTitle();

  const chartTitle = isDistrictView 
    ? `Peta Mutu Satuan Pendidikan di ${regionTitle}`
    : `Peta Mutu Pendidikan per Kabupaten/Kota (${regionTitle})`;

  return (
    <div className="space-y-6">
       {/* Header Info */}
       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Dasbor Wilayah: {regionTitle}</h1>
        <p className="text-slate-500">
          {isDistrictView ? 'Pemantauan Sekolah Binaan & Wilayah' : 'Pemantauan Mutu Pendidikan Daerah & Pemenuhan SPM'}
        </p>
      </div>

      {/* High Level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label={isDistrictView ? "Sekolah Binaan / Wilayah" : "Total Satuan Pendidikan"} 
          value={totalSchools} 
          icon={<School size={20} />}
          color="blue"
        />
        <StatCard 
          label="Rerata Literasi" 
          value={avgLiterasi} 
          icon={<Users size={20} />}
          color="green"
        />
        <StatCard 
          label="Rerata Numerasi" 
          value={avgNumerasi} 
          icon={<Users size={20} />}
          color="yellow"
        />
        {/* Only show SPM stats if relevant (Not for schools) */}
        {showSPM && (
            <StatCard 
            label="Sekolah Belum Tuntas SPM" 
            value={belumTuntasCount} 
            icon={<AlertTriangle size={20} />}
            color="red"
            />
        )}
        {!showSPM && (
             <StatCard 
             label="Rerata Iklim Keamanan" 
             value={filteredData.length > 0 ? (filteredData.reduce((acc, curr) => acc + curr.skor_iklim_keamanan, 0) / filteredData.length).toFixed(1) : '0'} 
             icon={<Users size={20} />}
             color="blue"
             />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2 min-h-[400px]">
          {/* Chart Header with Controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 pb-4 border-b border-slate-100 gap-4">
             <div>
                <h3 className="text-lg font-semibold text-slate-800">{chartTitle}</h3>
                <p className="text-xs text-slate-500">Menampilkan Capaian Indikator Prioritas</p>
             </div>
             
             {/* Controls */}
             <div className="flex gap-2">
                <div className="relative">
                   <select 
                      className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-md pl-3 pr-8 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                   >
                      <option value="asc">Terendah (Prioritas)</option>
                      <option value="desc">Tertinggi (Capaian)</option>
                   </select>
                   <ArrowUpDown size={14} className="absolute right-2 top-2.5 text-slate-400 pointer-events-none" />
                </div>
                
                <div className="relative">
                   <select 
                      className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-md pl-3 pr-8 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={dataLimit}
                      onChange={(e) => setDataLimit(Number(e.target.value))}
                   >
                      <option value={10}>Top 10</option>
                      <option value={20}>Top 20</option>
                      <option value={50}>Top 50</option>
                      <option value={0}>Semua Data ({rawChartData.length})</option>
                   </select>
                   <Filter size={14} className="absolute right-2 top-2.5 text-slate-400 pointer-events-none" />
                </div>
             </div>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={processedChartData} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor={'end'}
                  interval={0}
                  tick={{fontSize: 10}}
                  height={60}
                />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="top"/>
                <Bar dataKey="literasi" fill="#0ea5e9" name="Literasi" radius={[4, 4, 0, 0]} />
                <Bar dataKey="numerasi" fill="#f59e0b" name="Numerasi" radius={[4, 4, 0, 0]} />
                <Bar dataKey="keamanan" fill="#10b981" name="Iklim Keamanan" radius={[4, 4, 0, 0]} />
                {showSPM && <Bar dataKey="spm" fill="#64748b" name="Indeks SPM" radius={[4, 4, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Priority List (Intervention Needed) */}
        <Card title="Prioritas Intervensi (Bottom 5)" className="lg:col-span-1">
          <div className="space-y-3">
            {filteredData.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-4">Tidak ada data sekolah di wilayah ini.</p>
            ) : (
                filteredData
                .sort((a, b) => {
                     // If showing SPM (District Aggregates), sort by SPM
                     if (showSPM) return a.indeks_spm - b.indeks_spm;
                     // If showing Schools, sort by Literasi as proxy for low performance
                     return a.skor_literasi - b.skor_literasi;
                })
                .slice(0, 5)
                .map((school) => (
                    <div key={school.npsn} className="flex justify-between items-center p-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition">
                    <div>
                        <div className="font-semibold text-sm text-slate-800">{school.nama_sekolah}</div>
                        <div className="text-xs text-slate-500">{school.kabupaten}</div>
                    </div>
                    <div className="text-right">
                        {showSPM ? (
                            <>
                                <div className="font-bold text-rose-600">{school.indeks_spm}</div>
                                <div className="text-[10px] text-slate-400">Indeks SPM</div>
                            </>
                        ) : (
                            <>
                                <div className="font-bold text-blue-600">{school.skor_literasi}</div>
                                <div className="text-[10px] text-slate-400">Literasi</div>
                            </>
                        )}
                    </div>
                    </div>
                ))
            )}
            
            {filteredData.length > 5 && (
                 <div className="pt-2 text-center border-t border-slate-50">
                    <p className="text-xs text-slate-400">Menampilkan 5 dari {filteredData.length} data dengan skor terendah.</p>
                </div>
            )}
          </div>
        </Card>
      </div>

      {/* Map Placeholder Visualization */}
      <Card title={`Sebaran Geografis Mutu Pendidikan - ${regionTitle}`} className="min-h-[300px]">
        <div className="h-64 bg-slate-100 rounded-lg flex items-center justify-center flex-col text-slate-400 relative overflow-hidden">
           <Map size={48} className="mb-2 opacity-50" />
           <p className="text-sm">Visualisasi Peta Digital {isDistrictView ? 'Sekolah' : 'Kabupaten/Kota'}</p>
           <p className="text-xs text-center px-4 mt-1">
             Menampilkan {filteredData.length} titik lokasi satuan pendidikan di {regionTitle}
           </p>
           {/* Simple colored blocks to represent map points */}
           <div className="absolute inset-0 flex flex-wrap gap-1 p-8 opacity-20 justify-center items-center content-center pointer-events-none">
             {rawChartData.map((d, i) => (
               <div key={i} className={`h-2 w-2 rounded-full ${(showSPM ? d.spm > 60 : d.literasi > 60) ? 'bg-emerald-600' : 'bg-rose-600'}`}></div>
             ))}
           </div>
        </div>
      </Card>

    </div>
  );
};
