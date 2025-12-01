
import React, { useState, useEffect } from 'react';
import { User, SchoolProposal } from '../types';
import { getAllPendingProposals, approveSchoolProposal, rejectSchoolProposal } from '../services/mockData';
import { Card } from './ui/Card';
import { CheckCircle, XCircle, FileText, School, AlertCircle } from 'lucide-react';

interface BPMPSchoolApprovalProps {
  user: User;
}

export const BPMPSchoolApproval: React.FC<BPMPSchoolApprovalProps> = ({ user }) => {
  const [proposals, setProposals] = useState<SchoolProposal[]>([]);

  useEffect(() => {
    // Filter based on BPMP scope
    const district = user.district; // If Wali Wilayah, limit to district
    const province = user.province;
    setProposals(getAllPendingProposals(province, district));
  }, [user]);

  const handleApprove = (proposal: SchoolProposal) => {
    if(window.confirm(`Setujui penambahan ${proposal.nama_sekolah}? User sekolah akan otomatis dibuat.`)) {
        approveSchoolProposal(proposal.id);
        
        // LOGIC FIX: Inform user about credentials
        alert(`✅ SEKOLAH BERHASIL DITAMBAHKAN!\n\nSilakan infokan ke sekolah ybs:\nEmail Login: ${proposal.npsn}@sekolah.id\nPassword Default: 123456 (atau login via NPSN)`);

        // Refresh list
        const district = user.district; 
        const province = user.province;
        setProposals(getAllPendingProposals(province, district));
    }
  };

  const handleReject = (id: string) => {
    if(window.confirm('Tolak usulan ini?')) {
        rejectSchoolProposal(id);
        // Refresh list
        const district = user.district; 
        const province = user.province;
        setProposals(getAllPendingProposals(province, district));
    }
  };

  return (
    <div className="space-y-6">
       <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
         <h1 className="text-2xl font-bold text-slate-900">Persetujuan Sekolah</h1>
         <p className="text-slate-500">Verifikasi usulan penambahan sekolah baru dari Dinas Pendidikan.</p>
       </div>

       <Card title={`Daftar Usulan Sekolah Baru (${proposals.length})`}>
          {proposals.length === 0 ? (
             <div className="text-center py-12 text-slate-500 flex flex-col items-center">
                <div className="p-4 bg-slate-50 rounded-full mb-3">
                    <CheckCircle className="text-emerald-500" size={32} />
                </div>
                <p>Tidak ada usulan sekolah yang perlu diverifikasi saat ini.</p>
             </div>
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {proposals.map(prop => (
                   <div key={prop.id} className="border border-slate-200 rounded-lg p-4 bg-white hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-3">
                         <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                               <School size={24} />
                            </div>
                            <div>
                               <h3 className="font-bold text-slate-900">{prop.nama_sekolah}</h3>
                               <p className="text-sm text-slate-500 font-mono">{prop.npsn}</p>
                            </div>
                         </div>
                         <span className="text-xs font-bold px-2 py-1 bg-blue-100 text-blue-800 rounded">{prop.jenjang}</span>
                      </div>
                      
                      <div className="space-y-2 text-sm text-slate-700 mb-4 bg-slate-50 p-3 rounded">
                         <p><strong>Wilayah:</strong> {prop.kabupaten}</p>
                         <p><strong>Kepala Sekolah:</strong> {prop.nama_kepsek}</p>
                         <p><strong>NIP:</strong> {prop.nip_kepsek}</p>
                         <div className="pt-2 border-t border-slate-200 mt-2">
                             <a href={prop.sertifikat_npsn_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium">
                                <FileText size={14}/> Lihat Sertifikat NPSN
                             </a>
                         </div>
                      </div>

                      <div className="flex gap-2">
                         <button 
                            onClick={() => handleReject(prop.id)}
                            className="flex-1 py-2 border border-rose-200 text-rose-700 rounded hover:bg-rose-50 font-medium text-sm flex items-center justify-center gap-1"
                         >
                            <XCircle size={16} /> Tolak
                         </button>
                         <button 
                            onClick={() => handleApprove(prop)}
                            className="flex-1 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 font-medium text-sm flex items-center justify-center gap-1 shadow-sm"
                         >
                            <CheckCircle size={16} /> Setujui
                         </button>
                      </div>
                   </div>
                ))}
             </div>
          )}
       </Card>
    </div>
  );
};
