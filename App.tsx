import React, { useState } from 'react';
import { User, UserRole } from './types';
import { getUsers, getRaporByNPSN } from './services/mockData';
import { SchoolDashboard } from './components/SchoolDashboard';
import { RegionalDashboard } from './components/RegionalDashboard';
import { MonitoringDashboard } from './components/MonitoringDashboard';
import { ReportView } from './components/ReportView';
import { SettingsView } from './components/SettingsView';
import { UserManagement } from './components/UserManagement';
import { ImplementationView } from './components/ImplementationView';
import { EvaluationView } from './components/EvaluationView';
import { PengawasCoaching } from './components/PengawasCoaching';
import { PengawasReport } from './components/PengawasReport';
import { PlanningModule } from './components/PlanningModule';
import { BPMPInputRapor } from './components/BPMPInputRapor';
import { BPMPSchoolApproval } from './components/BPMPSchoolApproval';
import { BPMPAddSchool } from './components/BPMPAddSchool'; 
import { DinasDashboard } from './components/DinasDashboard';
import { DinasReportView } from './components/DinasReportView';
import { DinasAddSchool } from './components/DinasAddSchool';
import { DinasSchoolDistribution } from './components/DinasSchoolDistribution';
import { LogOut, LayoutDashboard, Settings, UserPlus, FileText, BarChart2, PlayCircle, CheckSquare, Briefcase, BookOpen, ClipboardList, PenTool, PlusSquare, FileCheck, Share2, User as UserIcon, Lock, KeyRound, Building2 } from 'lucide-react';

type AppView = 'dashboard' | 'planning' | 'implementation' | 'evaluation' | 'report' | 'settings' | 'users' | 'monitoring' | 'coaching' | 'pengawas_report' | 'input_rapor' | 'add_school' | 'approve_school' | 'bpmp_add_school' | 'distribusi_sekolah';

function App() {
  // Simple Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>('dashboard');

  // Login Form State
  const [loginForm, setLoginForm] = useState({
    role: UserRole.SEKOLAH,
    username: '',
    password: ''
  });
  const [loginError, setLoginError] = useState('');

  // Direct Image Link converted from freeimage.host
  const LOGO_URL = "https://iili.io/fnat3mX.png";

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);

    // Artificial Delay
    setTimeout(() => {
      // UNIVERSAL CREDENTIALS CHECK
      // Untuk demo, password default adalah 123456 atau 000001
      if (loginForm.password === '000001' || loginForm.password === '123456') {
        
        // FIX: Load users from dynamic storage instead of static mock file
        const allUsers = getUsers();
        
        // 1. Try to find user by specific ID/Email matching the role
        let user = allUsers.find(u => 
            (u.email === loginForm.username || u.scopeId === loginForm.username || u.nip === loginForm.username) && 
            u.role === loginForm.role
        );
        
        // 2. Fallback: If username is "PBD", login as the first user of that role (Demo Mode)
        if (!user && loginForm.username === 'PBD') {
             user = allUsers.find(u => u.role === loginForm.role);
        }

        if (user) {
          setCurrentUser(user);
          setCurrentView('dashboard'); // Reset view on login
        } else {
          setLoginError(`Gagal Login: User dengan role ${loginForm.role} tidak ditemukan.`);
        }
      } else {
        setLoginError('Password salah. (Default: 123456)');
      }
      setLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('dashboard');
    setLoginForm({ role: UserRole.SEKOLAH, username: '', password: '' });
    setLoginError('');
  };

  // Views based on Role and State
  const renderContent = () => {
    if (!currentUser) return null;

    if (currentView === 'settings') {
      return <SettingsView user={currentUser} />;
    }

    if (currentView === 'users') {
      return <UserManagement currentUser={currentUser} />;
    }

    if (currentView === 'monitoring' && currentUser.role === UserRole.SUPER_ADMIN) {
      return <MonitoringDashboard />;
    }

    // --- SEKOLAH VIEW ---
    if (currentUser.role === UserRole.SEKOLAH) {
      if (currentView === 'report') return <ReportView user={currentUser} />;
      if (currentView === 'implementation') return <ImplementationView user={currentUser} />;
      if (currentView === 'evaluation') return <EvaluationView user={currentUser} />;
      
      const schoolData = getRaporByNPSN(currentUser.scopeId);
      if (!schoolData) return <div className="p-8">Data Sekolah tidak ditemukan. Hubungi BPMP untuk input data awal.</div>;

      if (currentView === 'planning') {
         return <PlanningModule schoolData={schoolData} suggestions={[]} />;
      }
      
      return <SchoolDashboard data={schoolData} />;
    }

    // --- DINAS VIEW ---
    if (currentUser.role === UserRole.DINAS) {
        // Dinas now has Planning/Implementation/Report like School
        if (currentView === 'implementation') return <ImplementationView user={currentUser} />;
        if (currentView === 'evaluation') return <EvaluationView user={currentUser} />;
        if (currentView === 'report') return <DinasReportView user={currentUser} />; 
        if (currentView === 'add_school') return <DinasAddSchool user={currentUser} />;
        if (currentView === 'distribusi_sekolah') return <DinasSchoolDistribution user={currentUser} />;
        
        // Dinas Dashboard includes Rapor Dinas & Planning
        const dinasRapor = getRaporByNPSN(currentUser.scopeId);
        if (!dinasRapor) return <div className="p-8">Data Rapor Dinas belum diinput oleh BPMP.</div>;

        return <DinasDashboard user={currentUser} data={dinasRapor} />;
    }

    // --- PENGAWAS VIEW ---
    if (currentUser.role === UserRole.PENGAWAS) {
      if (currentView === 'coaching') return <PengawasCoaching user={currentUser} />;
      if (currentView === 'pengawas_report') return <PengawasReport user={currentUser} />;
      return <RegionalDashboard user={currentUser} />;
    }

    // --- BPMP & SUPER ADMIN VIEW ---
    if ([UserRole.SUPER_ADMIN, UserRole.BPMP].includes(currentUser.role)) {
      if (currentView === 'input_rapor') return <BPMPInputRapor user={currentUser} />;
      if (currentView === 'approve_school') return <BPMPSchoolApproval user={currentUser} />;
      if (currentView === 'bpmp_add_school') return <BPMPAddSchool user={currentUser} />;
      return <RegionalDashboard user={currentUser} />;
    }

    return <div>Dashboard under construction for this role.</div>;
  };

  const NavButton = ({ view, icon: Icon, label, onClick, hidden = false }: { view: AppView, icon: any, label: string, onClick?: () => void, hidden?: boolean }) => {
    if (hidden) return null;
    const isActive = currentView === view;
    return (
      <button 
        onClick={onClick || (() => setCurrentView(view))}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition ${
          isActive 
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Icon size={18} />
        <span>{label}</span>
      </button>
    );
  };

  // Login Screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
          <div className="bg-blue-800 p-8 text-white text-center flex flex-col items-center">
            <div className="mb-6">
               <img src={LOGO_URL} alt="Logo Utama" className="h-48 w-auto object-contain" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Perencanaan Berbasis Data</h1>
            <p className="text-blue-100 text-sm">Provinsi Papua Barat & Papua Barat Daya</p>
          </div>
          
          <div className="p-8 flex-1">
            <h2 className="text-lg font-bold text-slate-800 mb-6 text-center">Masuk ke Aplikasi</h2>
            
            {loginError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg text-center">
                {loginError}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-5">
              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Pilih Peran (Role)</label>
                <div className="relative">
                  <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select 
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 text-slate-800 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                    value={loginForm.role}
                    onChange={(e) => setLoginForm({...loginForm, role: e.target.value as UserRole})}
                  >
                    <option value={UserRole.SEKOLAH}>Satuan Pendidikan (Sekolah)</option>
                    <option value={UserRole.DINAS}>Dinas Pendidikan</option>
                    <option value={UserRole.PENGAWAS}>Pengawas Sekolah</option>
                    <option value={UserRole.BPMP}>BPMP (Balai)</option>
                    <option value={UserRole.SUPER_ADMIN}>Super Admin</option>
                  </select>
                </div>
              </div>

              {/* Username Input */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Username / NPSN / NIP</label>
                <div className="relative">
                  <UserIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Masukkan Email / NPSN / NIP"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 text-slate-800 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1 ml-1">*Ketik "PBD" untuk mode demo cepat</p>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="password" 
                    placeholder="Default: 123456"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 text-slate-800 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-blue-700 text-white py-3 rounded-lg font-bold hover:bg-blue-800 transition shadow-lg shadow-blue-700/20 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <KeyRound size={18} />}
                {loading ? 'Memproses...' : 'MASUK'}
              </button>
            </form>

            <div className="mt-8 text-center text-xs text-slate-400 leading-relaxed">
               Kolaborasi Mridhasorsel & BPMP Papua Barat<br/>
               Versi 1.1 (Release)
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main App Layout
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white fixed h-full hidden md:flex flex-col z-10">
        <div className="p-6 border-b border-slate-800 flex flex-col items-center">
          <div className="mb-4">
             <img src={LOGO_URL} alt="Logo Sidebar" className="h-28 w-auto" />
          </div>
          <h2 className="font-bold text-lg tracking-wide text-center leading-tight">Perencanaan Berbasis Data</h2>
          <p className="text-xs text-slate-400 mt-2">v1.1.0 (Dinas & BPMP Update)</p>
        </div>
        
        <div className="p-4 flex-1 space-y-2 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 uppercase px-3 mb-2">Menu Utama</div>
          
          <NavButton view="dashboard" icon={LayoutDashboard} label={currentUser.role === UserRole.DINAS ? "PBD Dinas Pendidikan" : "Dashboard"} />
          
          {/* Menu Khusus Sekolah */}
          {currentUser.role === UserRole.SEKOLAH && (
             <>
               <NavButton view="implementation" icon={PlayCircle} label="Keterlaksanaan" />
               <NavButton view="evaluation" icon={CheckSquare} label="Evaluasi Program" />
               <NavButton view="report" icon={FileText} label="Laporan Saya" />
             </>
          )}

          {/* Menu Khusus Dinas (NEW) */}
          {currentUser.role === UserRole.DINAS && (
             <>
               <NavButton view="implementation" icon={PlayCircle} label="Keterlaksanaan" />
               <NavButton view="evaluation" icon={CheckSquare} label="Evaluasi Program" />
               <NavButton view="report" icon={FileText} label="Laporan Dinas" />
               <div className="my-2 border-t border-slate-800"></div>
               {/* Distribusi Moved Down */}
               <NavButton view="distribusi_sekolah" icon={Share2} label="Distribusi Sekolah" />
               <NavButton view="add_school" icon={PlusSquare} label="Tambah Sekolah" />
             </>
          )}

          {/* Menu Khusus Pengawas */}
          {currentUser.role === UserRole.PENGAWAS && (
             <>
                <NavButton view="coaching" icon={Briefcase} label="Pendampingan PBD" />
                <NavButton view="pengawas_report" icon={ClipboardList} label="Laporan Pengawas" />
             </>
          )}

          {/* Menu Khusus BPMP (NEW) */}
          {(currentUser.role === UserRole.BPMP || currentUser.role === UserRole.SUPER_ADMIN) && (
             <>
              <NavButton view="input_rapor" icon={PenTool} label="Rapor Pendidikan" />
              <NavButton view="approve_school" icon={FileCheck} label="Persetujuan Sekolah" />
              <NavButton view="bpmp_add_school" icon={PlusSquare} label="Tambah Sekolah" />
             </>
          )}
          
          <div className="text-xs font-semibold text-slate-500 uppercase px-3 mt-4 mb-2">Admin & Sistem</div>

          <NavButton 
            view="monitoring" 
            icon={BarChart2} 
            label="Monitoring Global" 
            hidden={currentUser.role !== UserRole.SUPER_ADMIN}
          />
          
          <NavButton 
            view="users" 
            icon={UserPlus} 
            label="Manajemen User" 
            hidden={![UserRole.SUPER_ADMIN, UserRole.BPMP, UserRole.DINAS, UserRole.PENGAWAS].includes(currentUser.role)} 
          />
          
          <NavButton view="settings" icon={Settings} label="Pengaturan" />
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-medium truncate">{currentUser.name}</div>
              <div className="text-xs text-slate-400 truncate">{currentUser.role}</div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-700 rounded-lg text-sm hover:bg-slate-800 transition"
          >
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-slate-900 text-white z-20 p-4 flex justify-between items-center shadow-md h-20">
         <div className="flex items-center gap-3">
             <div className="">
                <img src={LOGO_URL} alt="Logo Mobile" className="h-14 w-auto" />
             </div>
             <span className="font-bold text-sm leading-tight max-w-[150px]">Perencanaan Berbasis Data</span>
         </div>
         <button onClick={handleLogout}><LogOut size={20}/></button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-24 md:pt-8 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          renderContent()
        )}
        
        <footer className="mt-12 pt-6 border-t border-slate-200 text-center text-sm text-slate-500 no-print">
          &copy; {new Date().getFullYear()} Pemerintah Provinsi Papua Barat & Papua Barat Daya. 
          <br/>Developed by Mridhasorsel in collaboration with BPMP Papua Barat.
        </footer>
      </main>
    </div>
  );
}

export default App;