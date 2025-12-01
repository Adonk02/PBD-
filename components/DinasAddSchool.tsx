
import React, { useState } from 'react';
import { User } from '../types';
import { addSchoolProposal, getSchoolProposalsByDinas } from '../services/mockData';
import { Card } from './ui/Card';
import { Building, Upload, Send, Clock, CheckCircle, XCircle } from 'lucide-react';

interface DinasAddSchoolProps {
  user: User;
}

export const DinasAddSchool: React.FC<DinasAddSchoolProps> = ({ user }) => {
  const [formData, setFormData] = useState({
    npsn: '',
    nama_sekolah: '',
    jenjang: 'SD' as any,
    nama_kepsek: '',
    nip_kepsek: '',
    sertifikat_file: null as File | null
  });

  const [history, setHistory] = useState(getSchoolProposalsByDinas(user.scopeId));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, sertifikat_file: e.target.files[0] });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sertifikat_file) {
      alert('Mohon upload Sertifikat/SK NPSN Sekolah');
      return;
    }

    addSchoolProposal({
      dinas_id: user.scopeId,
      npsn: formData.npsn,
      nama_sekolah: formData.nama_sekolah,
      jenjang: formData.jenjang,
      nama_kepsek: formData.nama_kepsek,
      nip_kepsek: formData.nip_kepsek,
      sertifikat_npsn_url: URL.createObjectURL(formData.sertifikat_file), // Mock URL
      kabupaten: user.district || '',
      provinsi: user.province || ''
    });

    setHistory(getSchoolProposalsByDinas(user.scopeId));
    setFormData({
      npsn: '',
      nama_sekolah: '',
      jenjang: 'SD',
      nama_kepsek: '',
      nip_kepsek: '',
      sertifikat_file: null
    });
    alert('Usulan sekolah berhasil dikirim ke BPMP untuk verifikasi.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
         <h1 className="text-2xl font-bold text-slate-900">Tambah Sekolah Baru</h1>
         <p className="text-slate-500">Ajukan penambahan satuan pendidikan baru di wilayah Anda untuk diverifikasi BPMP.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Form Pengajuan Sekolah">
          <form onSubmit={handleSubmit} className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">NPSN</label>
                <input 
                  type="text" required
                  className="w-full p-2 border rounded-md text-sm"
                  value={formData.npsn}
                  onChange={e => setFormData({...formData, npsn: e.target.value})}
                  placeholder="Nomor Pokok Sekolah Nasional"
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Sekolah</label>
                <input 
                  type="text" required
                  className="w-full p-2 border rounded-md text-sm"
                  value={formData.nama_sekolah}
                  onChange={e => setFormData({...formData, nama_sekolah: e.target.value})}
                  placeholder="Contoh: SD Negeri 01..."
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Jenjang</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm"
                  value={formData.jenjang}
                  onChange={e => setFormData({...formData, jenjang: e.target.value as any})}
                >
                  <option value="PAUD">PAUD</option>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                  <option value="SMK">SMK</option>
                  <option value="PKBM">PKBM</option>
                </select>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Nama Kepala Sekolah</label>
                   <input 
                     type="text" required
                     className="w-full p-2 border rounded-md text-sm"
                     value={formData.nama_kepsek}
                     onChange={e => setFormData({...formData, nama_kepsek: e.target.value})}
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">NIP Kepala Sekolah</label>
                   <input 
                     type="text" required
                     className="w-full p-2 border rounded-md text-sm"
                     value={formData.nip_kepsek}
                     onChange={e => setFormData({...formData, nip_kepsek: e.target.value})}
                   />
                </div>
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Upload Sertifikat NPSN (PDF/JPG)</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition relative">
                   <input type="file" required onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.jpg,.jpeg,.png" />
                   <Upload className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                   {formData.sertifikat_file ? (
                      <span className="text-sm font-medium text-blue-600">{formData.sertifikat_file.name}</span>
                   ) : (
                      <span className="text-sm text-slate-500">Klik untuk upload dokumen pendukung</span>
                   )}
                </div>
             </div>
             
             <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center gap-2">
                <Send size={18} /> Ajukan Usulan
             </button>
          </form>
        </Card>

        <Card title="Riwayat Pengajuan">
           <div className="space-y-4">
              {history.length === 0 ? (
                 <p className="text-center text-slate-500 py-8 text-sm">Belum ada riwayat pengajuan.</p>
              ) : (
                 history.slice().reverse().map(prop => (
                    <div key={prop.id} className="p-3 border rounded-lg bg-slate-50">
                       <div className="flex justify-between items-start mb-2">
                          <div>
                             <h4 className="font-bold text-sm text-slate-900">{prop.nama_sekolah}</h4>
                             <p className="text-xs text-slate-500">NPSN: {prop.npsn}</p>
                          </div>
                          {prop.status === 'PENDING' && <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded flex items-center gap-1"><Clock size={12}/> Menunggu</span>}
                          {prop.status === 'APPROVED' && <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded flex items-center gap-1"><CheckCircle size={12}/> Disetujui</span>}
                          {prop.status === 'REJECTED' && <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2 py-1 rounded flex items-center gap-1"><XCircle size={12}/> Ditolak</span>}
                       </div>
                       <div className="text-xs text-slate-600">
                          <p>Kepsek: {prop.nama_kepsek} ({prop.nip_kepsek})</p>
                          <p className="mt-1 text-slate-400">Diajukan: {prop.tanggal_pengajuan}</p>
                       </div>
                    </div>
                 ))
              )}
           </div>
        </Card>
      </div>
    </div>
  );
};
