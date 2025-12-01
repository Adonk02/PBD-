import React, { useState } from 'react';
import { User } from '../types';
import { addSchoolDirectly, DATA_WILAYAH } from '../services/mockData';
import { Card } from './ui/Card';
import { Building, Send, ShieldCheck } from 'lucide-react';

interface BPMPAddSchoolProps {
  user: User;
}

export const BPMPAddSchool: React.FC<BPMPAddSchoolProps> = ({ user }) => {
  const [formData, setFormData] = useState({
    npsn: '',
    nama_sekolah: '',
    jenjang: 'SD' as any,
    district: '',
    nama_kepsek: '',
    nip_kepsek: '',
  });

  // Filter available districts based on BPMP scope
  const availableDistricts = user.district 
     ? [user.district] 
     : user.province ? DATA_WILAYAH[user.province] || [] : Object.values(DATA_WILAYAH).flat();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.district) return alert('Pilih kabupaten/kota');

    addSchoolDirectly({
      npsn: formData.npsn,
      nama_sekolah: formData.nama_sekolah,
      jenjang: formData.jenjang,
      nama_kepsek: formData.nama_kepsek,
      nip_kepsek: formData.nip_kepsek,
      sertifikat_npsn_url: '-', // Not needed for BPMP direct add
      kabupaten: formData.district,
      provinsi: user.province || 'Prov. Papua Barat' // Default fallback
    });

    setFormData({
      npsn: '',
      nama_sekolah: '',
      jenjang: 'SD',
      district: '',
      nama_kepsek: '',
      nip_kepsek: '',
    });
    alert('✅ Sekolah berhasil ditambahkan ke dalam sistem.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
         <h1 className="text-2xl font-bold text-slate-900">Tambah Sekolah (BPMP)</h1>
         <p className="text-slate-500">Menambahkan satuan pendidikan baru secara langsung tanpa proses verifikasi.</p>
      </div>

      <div className="max-w-2xl mx-auto">
        <Card title="Form Input Data Sekolah Baru">
          <form onSubmit={handleSubmit} className="space-y-4">
             <div className="bg-blue-50 border border-blue-200 p-3 rounded text-sm text-blue-800 flex items-center gap-2 mb-4">
                 <ShieldCheck size={18} />
                 <span>Anda login sebagai BPMP. Data yang diinput akan langsung aktif.</span>
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kabupaten/Kota</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm bg-white"
                  value={formData.district}
                  onChange={e => setFormData({...formData, district: e.target.value})}
                  required
                >
                  <option value="">-- Pilih Wilayah --</option>
                  {availableDistricts.map(d => (
                      <option key={d} value={d}>{d}</option>
                  ))}
                </select>
             </div>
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
             
             <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center gap-2">
                <Send size={18} /> Simpan Data Sekolah
             </button>
          </form>
        </Card>
      </div>
    </div>
  );
};