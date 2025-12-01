import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { getSchoolsByDistrict, getSupervisorsByDistrict, assignSchoolToSupervisor } from '../services/mockData';
import { Card } from './ui/Card';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';

interface DinasSchoolDistributionProps {
  user: User;
}

export const DinasSchoolDistribution: React.FC<DinasSchoolDistributionProps> = ({ user }) => {
  const [schools, setSchools] = useState<User[]>([]);
  const [supervisors, setSupervisors] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<Record<string, string>>({}); // npsn -> supervisorId

  useEffect(() => {
    if (user.district) {
       const schoolList = getSchoolsByDistrict(user.district);
       const supervisorList = getSupervisorsByDistrict(user.district);
       setSchools(schoolList);
       setSupervisors(supervisorList);

       // Initialize existing assignments
       const initialAssignments: Record<string, string> = {};
       schoolList.forEach(s => {
           if (s.supervisorId) {
               initialAssignments[s.scopeId] = s.supervisorId;
           }
       });
       setAssignments(initialAssignments);
    }
  }, [user]);

  const handleAssignChange = (npsn: string, supervisorId: string) => {
      setAssignments(prev => ({...prev, [npsn]: supervisorId}));
  };

  const handleSave = () => {
      let count = 0;
      Object.entries(assignments).forEach(([npsn, supId]) => {
          if (supId) {
              const success = assignSchoolToSupervisor(npsn, supId as string);
              if (success) count++;
          }
      });
      alert(`Berhasil menyimpan ${count} distribusi sekolah.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
         <h1 className="text-2xl font-bold text-slate-900">Distribusi Sekolah Binaan</h1>
         <p className="text-slate-500">Bagikan sekolah-sekolah di wilayah Anda kepada Pengawas Sekolah untuk didampingi.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
             <Card title={`Daftar Sekolah (${schools.length})`}>
                <div className="overflow-x-auto">
                   <table className="w-full text-sm text-left">
                       <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                           <tr>
                               <th className="px-4 py-3">Nama Sekolah & NPSN</th>
                               <th className="px-4 py-3">Jenjang</th>
                               <th className="px-4 py-3">Pengawas Pembina</th>
                               <th className="px-4 py-3 text-center">Status</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-100">
                           {schools.length === 0 ? (
                               <tr><td colSpan={4} className="p-4 text-center text-slate-500">Tidak ada sekolah terdaftar.</td></tr>
                           ) : (
                               schools.map(school => (
                                   <tr key={school.scopeId} className="hover:bg-slate-50">
                                       <td className="px-4 py-3">
                                           <div className="font-bold text-slate-800">{school.name}</div>
                                           <div className="text-xs text-slate-500">{school.scopeId}</div>
                                       </td>
                                       <td className="px-4 py-3 text-xs font-semibold">{school.jenjang}</td>
                                       <td className="px-4 py-3">
                                           <select 
                                               className="w-full p-2 border border-slate-300 rounded text-sm bg-white text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                                               value={assignments[school.scopeId] || ''}
                                               onChange={e => handleAssignChange(school.scopeId, e.target.value)}
                                           >
                                               <option value="">-- Pilih Pengawas --</option>
                                               {supervisors.map(sup => (
                                                   <option key={sup.id} value={sup.id}>{sup.name}</option>
                                               ))}
                                           </select>
                                       </td>
                                       <td className="px-4 py-3 text-center">
                                           {assignments[school.scopeId] ? (
                                               <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                                                   <CheckCircle2 size={12} /> Terbagi
                                               </span>
                                           ) : (
                                               <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded">
                                                   <AlertCircle size={12} /> Kosong
                                               </span>
                                           )}
                                       </td>
                                   </tr>
                               ))
                           )}
                       </tbody>
                   </table>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                    <button 
                        onClick={handleSave}
                        className="w-full md:w-auto bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                    >
                        <Save size={18} /> Simpan Distribusi
                    </button>
                </div>
             </Card>
          </div>

          <div className="lg:col-span-1">
             <Card title="Rekapitulasi Pengawas">
                 <div className="space-y-4">
                     {supervisors.length === 0 ? (
                         <p className="text-slate-500 text-sm">Belum ada akun pengawas.</p>
                     ) : (
                         supervisors.map(sup => {
                             // Calculate assigned count from local state
                             const count = Object.values(assignments).filter(id => id === sup.id).length;
                             return (
                                 <div key={sup.id} className="p-3 border border-slate-200 rounded bg-slate-50">
                                     <div className="font-bold text-slate-800 text-sm">{sup.name}</div>
                                     <div className="text-xs text-slate-500 mb-2">{sup.nip || 'NIP: -'}</div>
                                     <div className="flex justify-between items-center bg-white p-2 rounded border border-slate-100">
                                         <span className="text-xs font-medium text-slate-600">Sekolah Binaan:</span>
                                         <span className="text-sm font-bold text-blue-600">{count}</span>
                                     </div>
                                 </div>
                             );
                         })
                     )}
                 </div>
             </Card>
          </div>
      </div>
    </div>
  );
};