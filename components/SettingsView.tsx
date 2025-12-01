
import React, { useState } from 'react';
import { User } from '../types';
import { Card } from './ui/Card';
import { User as UserIcon, Lock, Bell, Save, Eye, EyeOff, ToggleRight, ToggleLeft } from 'lucide-react';

interface SettingsViewProps {
  user: User;
}

type SettingsTab = 'profile' | 'security' | 'notifications';

export const SettingsView: React.FC<SettingsViewProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  
  // Security State
  const [showPassword, setShowPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });

  // Notification State
  const [notifications, setNotifications] = useState({
    emailRapor: true,
    emailSystem: false,
    browserRKT: true,
    monthlyReport: true
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(passwordForm.new !== passwordForm.confirm) {
      alert("Konfirmasi password baru tidak cocok.");
      return;
    }
    alert("Password berhasil diperbarui (Simulasi).");
    setPasswordForm({ current: '', new: '', confirm: '' });
  };

  const toggleNotif = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan Akun</h1>
        <p className="text-slate-500">Kelola informasi profil, keamanan, dan preferensi notifikasi.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-2">
           <button 
             onClick={() => setActiveTab('profile')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition shadow-sm border ${
               activeTab === 'profile' 
               ? 'bg-blue-50 border-blue-200 text-blue-700' 
               : 'bg-white border-transparent text-slate-600 hover:bg-white hover:border-slate-200'
             }`}
           >
             <UserIcon size={18} /> Profil Pengguna
           </button>
           <button 
             onClick={() => setActiveTab('security')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition shadow-sm border ${
               activeTab === 'security' 
               ? 'bg-blue-50 border-blue-200 text-blue-700' 
               : 'bg-white border-transparent text-slate-600 hover:bg-white hover:border-slate-200'
             }`}
           >
             <Lock size={18} /> Keamanan & Password
           </button>
           <button 
             onClick={() => setActiveTab('notifications')}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition shadow-sm border ${
               activeTab === 'notifications' 
               ? 'bg-blue-50 border-blue-200 text-blue-700' 
               : 'bg-white border-transparent text-slate-600 hover:bg-white hover:border-slate-200'
             }`}
           >
             <Bell size={18} /> Notifikasi
           </button>
        </div>

        <div className="md:col-span-2">
          {activeTab === 'profile' && (
            <Card title="Informasi Profil">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                    <input 
                      type="text" 
                      defaultValue={user.name} 
                      className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <input 
                      type="email" 
                      defaultValue={user.email} 
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                      disabled
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Peran / Role</label>
                  <input 
                      type="text" 
                      defaultValue={user.role.replace('_', ' ')} 
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                      disabled
                    />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Lingkup Akses (ID)</label>
                  <input 
                      type="text" 
                      defaultValue={user.scopeId} 
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                      disabled
                    />
                  <p className="text-xs text-slate-500 mt-1">Hubungi Administrator jika ingin mengubah lingkup akses instansi.</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
                    <Save size={16} /> Simpan Profil
                  </button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card title="Ganti Password">
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-800 mb-4">
                  Password yang kuat harus mengandung minimal 8 karakter, kombinasi huruf dan angka.
                </div>

                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Password Saat Ini</label>
                   <div className="relative">
                     <input 
                       type={showPassword ? "text" : "password"} 
                       required
                       className="w-full p-2 border border-slate-300 rounded-md text-sm"
                       value={passwordForm.current}
                       onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                     />
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password Baru</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        className="w-full p-2 border border-slate-300 rounded-md text-sm"
                        value={passwordForm.new}
                        onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Password Baru</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        className="w-full p-2 border border-slate-300 rounded-md text-sm"
                        value={passwordForm.confirm}
                        onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center mb-4">
                  <input 
                    type="checkbox" 
                    id="showPass" 
                    checked={showPassword}
                    onChange={() => setShowPassword(!showPassword)}
                    className="mr-2"
                  />
                  <label htmlFor="showPass" className="text-sm text-slate-600 cursor-pointer select-none">Tampilkan Karakter Password</label>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium">
                    <Save size={16} /> Perbarui Password
                  </button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card title="Preferensi Notifikasi">
              <div className="space-y-6">
                 <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-slate-800">Email Rapor Pendidikan</h4>
                      <p className="text-sm text-slate-500">Terima update saat data Rapor Pendidikan diperbarui.</p>
                    </div>
                    <button onClick={() => toggleNotif('emailRapor')} className={`text-2xl ${notifications.emailRapor ? 'text-blue-600' : 'text-slate-300'}`}>
                       {notifications.emailRapor ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
                    </button>
                 </div>

                 <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <h4 className="font-medium text-slate-800">Email Sistem</h4>
                      <p className="text-sm text-slate-500">Notifikasi mengenai keamanan akun dan maintenance sistem.</p>
                    </div>
                    <button onClick={() => toggleNotif('emailSystem')} className={`text-2xl ${notifications.emailSystem ? 'text-blue-600' : 'text-slate-300'}`}>
                       {notifications.emailSystem ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
                    </button>
                 </div>

                 <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <h4 className="font-medium text-slate-800">Pengingat RKT/RKAS</h4>
                      <p className="text-sm text-slate-500">Notifikasi browser saat mendekati tenggat waktu perencanaan.</p>
                    </div>
                    <button onClick={() => toggleNotif('browserRKT')} className={`text-2xl ${notifications.browserRKT ? 'text-blue-600' : 'text-slate-300'}`}>
                       {notifications.browserRKT ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
                    </button>
                 </div>

                 <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <h4 className="font-medium text-slate-800">Laporan Bulanan</h4>
                      <p className="text-sm text-slate-500">Kirim ringkasan aktivitas akun setiap bulan via email.</p>
                    </div>
                    <button onClick={() => toggleNotif('monthlyReport')} className={`text-2xl ${notifications.monthlyReport ? 'text-blue-600' : 'text-slate-300'}`}>
                       {notifications.monthlyReport ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
                    </button>
                 </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
