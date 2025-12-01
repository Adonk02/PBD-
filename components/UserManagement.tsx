
import React, { useState, useEffect, useMemo } from 'react';
import { User, UserRole } from '../types';
import { getUsers, addUser, updateUser, deleteUser, DATA_WILAYAH, getNextPengawasId } from '../services/mockData';
import { Card } from './ui/Card';
import { Search, Plus, Trash2, Edit2, X, Save, Shield, ChevronDown, ChevronRight, Users, Building2, GraduationCap, UserCog, MapPin, School, ChevronLeft, Info } from 'lucide-react';

interface UserManagementProps {
  currentUser: User;
}

export const UserManagement: React.FC<UserManagementProps> = ({ currentUser }) => {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Collapsed Sections State (Default all open)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    BPMP: true,
    DINAS: true,
    PENGAWAS: true,
    SEKOLAH: true
  });

  // State for Nested Accordions (School Hierarchy)
  const [expandedHierarchy, setExpandedHierarchy] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({...prev, [section]: !prev[section]}));
  };

  const toggleHierarchy = (key: string) => {
    setExpandedHierarchy(prev => ({...prev, [key]: !prev[key]}));
  };

  useEffect(() => {
    setAllUsers(getUsers());
  }, [isModalOpen]); // Refresh when modal closes/saves

  // --- 1. Filtering Logic (Scope based on Current User) ---
  const scopedUsers = useMemo(() => {
    let users = allUsers;

    // Filter by Hierarchy Scope
    if (currentUser.role === UserRole.BPMP) {
       // Check if BPMP has a district assigned (Wali Wilayah)
       if (currentUser.district) {
          // Wali Wilayah only sees users in their district
          users = users.filter(u => u.district === currentUser.district && u.role !== UserRole.SUPER_ADMIN && u.role !== UserRole.BPMP);
       } else {
          // Admin BPMP Provinsi sees everyone in their Province
          users = users.filter(u => u.province === currentUser.province && u.role !== UserRole.SUPER_ADMIN && u.role !== UserRole.BPMP);
       }
    } else if (currentUser.role === UserRole.DINAS) {
       // Dinas sees everyone in their District (Pengawas, Schools)
       users = users.filter(u => u.district === currentUser.district && u.role !== UserRole.SUPER_ADMIN && u.role !== UserRole.BPMP && u.role !== UserRole.DINAS);
    } else if (currentUser.role === UserRole.PENGAWAS) {
       // Pengawas sees Schools in their District (Binaan)
       users = users.filter(u => u.role === UserRole.SEKOLAH && u.district === currentUser.district);
    } else if (currentUser.role === UserRole.SUPER_ADMIN) {
       // Super Admin sees everyone
    }

    // Filter by Search Term
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      users = users.filter(u => 
        u.name.toLowerCase().includes(lowerTerm) ||
        u.email.toLowerCase().includes(lowerTerm) ||
        (u.scopeId && u.scopeId.toLowerCase().includes(lowerTerm)) ||
        (u.district && u.district.toLowerCase().includes(lowerTerm)) ||
        (u.province && u.province.toLowerCase().includes(lowerTerm))
      );
    }

    return users;
  }, [allUsers, currentUser, searchTerm]);

  // --- 2. Grouping Logic ---
  const groupedUsers = useMemo(() => {
    const groups: Record<string, User[]> = {
      [UserRole.BPMP]: [],
      [UserRole.DINAS]: [],
      [UserRole.PENGAWAS]: [],
      [UserRole.SEKOLAH]: []
    };

    scopedUsers.forEach(user => {
      if (groups[user.role]) {
        groups[user.role].push(user);
      }
    });

    return groups;
  }, [scopedUsers]);

  // --- 3. Permission Logic ---
  const getAllowedRoles = (currentRole: UserRole): UserRole[] => {
    switch (currentRole) {
      case UserRole.SUPER_ADMIN:
        return [UserRole.BPMP, UserRole.DINAS, UserRole.PENGAWAS, UserRole.SEKOLAH];
      case UserRole.BPMP:
        return [UserRole.DINAS, UserRole.PENGAWAS, UserRole.SEKOLAH]; 
      case UserRole.DINAS:
        return [UserRole.PENGAWAS, UserRole.SEKOLAH]; 
      case UserRole.PENGAWAS:
        return [UserRole.SEKOLAH]; 
      default:
        return [];
    }
  };

  const allowedRolesToAdd = getAllowedRoles(currentUser.role);

  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    email: '',
    nip: '',
    role: allowedRolesToAdd[0] || UserRole.SEKOLAH,
    scopeId: '',
    district: '',
    province: '',
    jenjang: undefined
  });

  // --- Handlers ---

  const handleOpenAdd = () => {
    setEditingUser(null);
    const defaultRole = allowedRolesToAdd.includes(UserRole.SEKOLAH) ? UserRole.SEKOLAH : allowedRolesToAdd[0];
    
    setFormData({
      name: '',
      email: '',
      nip: '',
      role: defaultRole,
      scopeId: '',
      // Auto fill region based on adder
      district: currentUser.district || '',
      province: currentUser.province || '',
      jenjang: 'SD'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormData(user);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      deleteUser(id);
      setAllUsers(getUsers());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    if (editingUser) {
      updateUser(editingUser.id, formData);
      alert('Data user berhasil diperbarui.');
    } else {
      // @ts-ignore
      addUser(formData as User);
      alert('User baru berhasil ditambahkan! Password default: 123456');
    }
    setAllUsers(getUsers());
    setIsModalOpen(false);
  };

  // --- Helper for Modal Inputs ---
  const isProvinceLocked = () => {
    return [UserRole.BPMP, UserRole.DINAS, UserRole.PENGAWAS, UserRole.SEKOLAH].includes(currentUser.role);
  };
  const isDistrictLocked = () => {
    // Also lock district for BPMP Wali Wilayah (who has district set)
    if (currentUser.role === UserRole.BPMP && currentUser.district) return true;
    return [UserRole.DINAS, UserRole.PENGAWAS, UserRole.SEKOLAH].includes(currentUser.role);
  };

  // --- Render Table Row ---
  const UserTableRow: React.FC<{ user: User }> = ({ user }) => (
    <tr className="hover:bg-blue-50/30 transition group border-b border-slate-50">
        <td className="px-6 py-3">
            <div className="font-semibold text-slate-900">{user.name}</div>
            <div className="text-xs text-slate-500">{user.email}</div>
        </td>
        <td className="px-6 py-3">
            <div className="flex flex-col gap-1">
                {user.nip && <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 w-fit">NIP: {user.nip}</span>}
                <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100 w-fit">
                ID: {user.scopeId}
                </span>
            </div>
        </td>
        <td className="px-6 py-3">
            <div className="text-xs text-slate-700 font-medium">{user.district || '-'}</div>
            <div className="text-[10px] text-slate-500">{user.province || '-'}</div>
            {user.jenjang && <span className="text-[10px] font-bold text-emerald-600 mt-1 block">{user.jenjang}</span>}
        </td>
        <td className="px-6 py-3 text-right">
            {allowedRolesToAdd.includes(user.role) && (
            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                onClick={() => handleOpenEdit(user)}
                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border border-blue-100" title="Edit">
                <Edit2 size={14} />
                </button>
                <button 
                onClick={() => handleDelete(user.id)}
                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded border border-rose-100" title="Hapus">
                <Trash2 size={14} />
                </button>
            </div>
            )}
        </td>
    </tr>
  );

  // --- Render Section Component ---
  const UserGroupSection = ({ role, title, icon: Icon, users }: { role: string, title: string, icon: any, users: User[] }) => {
    // Pagination State for this specific section
    const [page, setPage] = useState(1);
    const pageSize = 10;
    
    // Reset page when search/users change
    useEffect(() => { setPage(1); }, [users.length]);

    const shouldShow = (() => {
       if (currentUser.role === UserRole.SUPER_ADMIN) return true;
       // BPMP sees sub-users, but not other BPMPs (handled in scopedUsers)
       if (currentUser.role === UserRole.BPMP) return role !== UserRole.BPMP && role !== UserRole.SUPER_ADMIN;
       if (currentUser.role === UserRole.DINAS) return role === UserRole.PENGAWAS || role === UserRole.SEKOLAH;
       if (currentUser.role === UserRole.PENGAWAS) return role === UserRole.SEKOLAH;
       return false;
    })();

    if (!shouldShow) return null;

    const isExpanded = expandedSections[role];

    // Pagination Logic
    const totalPages = Math.ceil(users.length / pageSize);
    const paginatedUsers = users.slice((page - 1) * pageSize, page * pageSize);

    const PaginationControls = () => (
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200">
            <div className="text-xs text-slate-500">
                Menampilkan {Math.min((page - 1) * pageSize + 1, users.length)} - {Math.min(page * pageSize, users.length)} dari {users.length} data
            </div>
            <div className="flex gap-1">
                <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                >
                    <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-medium px-2 py-1">{page} / {totalPages}</span>
                <button 
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );

    // --- STANDARD RENDER (Modified for Pagination) ---
    // Note: Replaced complex hierarchy grouping with flat paginated table for performance on large datasets
    // The previous hierarchical view breaks pagination logic easily and is slow with 500+ items
    
    return (
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm mb-4">
        <button 
           onClick={() => toggleSection(role)}
           className="w-full flex items-center justify-between px-6 py-4 bg-slate-50 hover:bg-slate-100 transition"
        >
           <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isExpanded ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'}`}>
                 <Icon size={20} />
              </div>
              <div className="text-left">
                 <h3 className="font-bold text-slate-800 text-sm uppercase">{title}</h3>
                 <p className="text-xs text-slate-500">{users.length} Pengguna Terdaftar</p>
              </div>
           </div>
           {isExpanded ? <ChevronDown size={20} className="text-slate-400"/> : <ChevronRight size={20} className="text-slate-400"/>}
        </button>

        {isExpanded && (
          <div className="overflow-x-auto">
             <table className="w-full text-sm text-left">
                <thead className="bg-white text-slate-500 uppercase text-[10px] border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3">Nama & Email</th>
                    <th className="px-6 py-3">Identitas (NIP/ID)</th>
                    <th className="px-6 py-3">Wilayah Kerja</th>
                    <th className="px-6 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {users.length === 0 ? (
                      <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-400 text-xs">Tidak ada data pengguna di kelompok ini.</td></tr>
                   ) : (
                      paginatedUsers.map(user => (
                        <UserTableRow key={user.id} user={user} />
                      ))
                   )}
                </tbody>
             </table>
             
             {users.length > pageSize && <PaginationControls />}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Pengguna</h1>
          <p className="text-slate-500 text-sm">
            Kelola akun pengguna berdasarkan struktur organisasi. Anda login sebagai <span className="font-semibold text-blue-600">{currentUser.role.replace('_', ' ')}</span>.
          </p>
        </div>
        
        {allowedRolesToAdd.length > 0 && (
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm shadow-lg shadow-blue-600/20"
          >
            <Plus size={18} /> Tambah User Baru
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-2 rounded-lg border border-slate-200 flex items-center gap-2 shadow-sm">
         <Search size={20} className="text-slate-400 ml-2" />
         <input 
           type="text" 
           placeholder="Cari nama, NIP, NPSN, email, atau wilayah..." 
           className="bg-transparent border-none outline-none text-sm w-full p-2"
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
         />
         {searchTerm && (
             <button onClick={() => setSearchTerm('')}><X size={16} className="text-slate-400 mr-2 hover:text-slate-600"/></button>
         )}
      </div>

      {/* User Groups */}
      <div className="space-y-2">
         <UserGroupSection 
            role={UserRole.BPMP} 
            title="Akun BPMP (Balai Penjaminan Mutu Pendidikan)" 
            icon={Building2} 
            users={groupedUsers[UserRole.BPMP]} 
         />
         
         <UserGroupSection 
            role={UserRole.DINAS} 
            title="Akun Dinas Pendidikan (Provinsi / Kabupaten / Kota)" 
            icon={Building2} 
            users={groupedUsers[UserRole.DINAS]} 
         />
         
         <UserGroupSection 
            role={UserRole.PENGAWAS} 
            title="Akun Pengawas Sekolah" 
            icon={UserCog} 
            users={groupedUsers[UserRole.PENGAWAS]} 
         />
         
         <UserGroupSection 
            role={UserRole.SEKOLAH} 
            title="Akun Satuan Pendidikan (Sekolah Binaan)" 
            icon={GraduationCap} 
            users={groupedUsers[UserRole.SEKOLAH]} 
         />
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Shield size={18} className="text-blue-600"/> 
                {editingUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              {!editingUser && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded text-xs text-blue-800 flex gap-2">
                    <Info size={16} className="shrink-0" />
                    <p>User baru akan dibuat dengan <strong>Password Default: 123456</strong>. User dapat mengubah password setelah login.</p>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Nama Lengkap</label>
                    <input 
                      type="text" required
                      className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">NIP (Opsional)</label>
                    <input 
                      type="text"
                      className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.nip || ''}
                      onChange={e => setFormData({...formData, nip: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Alamat Email</label>
                  <input 
                    type="email" required
                    className="w-full p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-4">
                   <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wide border-b border-slate-200 pb-2">Pengaturan Akses & Wilayah</h4>
                   
                   <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tipe Akun (Role)</label>
                    <select 
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                      value={formData.role}
                      onChange={e => {
                         const newRole = e.target.value as UserRole;
                         let newScopeId = formData.scopeId;
                         // Auto generate ID for Pengawas
                         if (newRole === UserRole.PENGAWAS && (!editingUser || editingUser.role !== UserRole.PENGAWAS)) {
                            newScopeId = getNextPengawasId();
                         }
                         setFormData({...formData, role: newRole, scopeId: newScopeId});
                      }}
                    >
                      {allowedRolesToAdd.map(role => (
                        <option key={role} value={role}>{role.replace('_', ' ')}</option>
                      ))}
                      {editingUser && !allowedRolesToAdd.includes(editingUser.role) && (
                        <option value={editingUser.role}>{editingUser.role.replace('_', ' ')}</option>
                      )}
                    </select>
                  </div>

                  {(formData.role === UserRole.SEKOLAH) && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Jenjang Pendidikan</label>
                      <select 
                        className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                        value={formData.jenjang}
                        onChange={e => setFormData({...formData, jenjang: e.target.value as any})}
                      >
                        <option value="PAUD">PAUD</option>
                        <option value="SD">SD</option>
                        <option value="SMP">SMP</option>
                        <option value="SMA">SMA</option>
                        <option value="SMK">SMK</option>
                        <option value="SLB">SLB</option>
                        <option value="SKB">SKB</option>
                        <option value="PKBM">PKBM</option>
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className="block text-xs font-bold text-slate-700 mb-1">Provinsi</label>
                       <select 
                          className={`w-full p-2 border border-slate-300 rounded-md text-sm ${isProvinceLocked() ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
                          value={formData.province || ''}
                          disabled={isProvinceLocked()}
                          onChange={e => setFormData({...formData, province: e.target.value, district: ''})} 
                       >
                          <option value="">Pilih...</option>
                          {Object.keys(DATA_WILAYAH).map(prov => (
                            <option key={prov} value={prov}>{prov}</option>
                          ))}
                       </select>
                    </div>

                    <div>
                       <label className="block text-xs font-bold text-slate-700 mb-1">Kabupaten/Kota</label>
                       <select 
                          className={`w-full p-2 border border-slate-300 rounded-md text-sm ${isDistrictLocked() || !formData.province ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
                          value={formData.district || ''}
                          disabled={isDistrictLocked() || !formData.province}
                          onChange={e => setFormData({...formData, district: e.target.value})}
                       >
                          <option value="">Pilih...</option>
                          {formData.province && DATA_WILAYAH[formData.province] ? (
                            DATA_WILAYAH[formData.province].map(kab => (
                              <option key={kab} value={kab}>{kab}</option>
                            ))
                          ) : null}
                       </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {formData.role === UserRole.PENGAWAS ? 'ID Pengawas (Auto-Generate)' : 'Scope ID (NPSN / Kode Instansi)'}
                    </label>
                    <input 
                      type="text" required
                      className={`w-full p-2 border border-slate-300 rounded-md text-sm font-mono ${formData.role === UserRole.PENGAWAS ? 'bg-slate-200 cursor-not-allowed' : 'bg-white'}`}
                      placeholder={formData.role === UserRole.SEKOLAH ? 'Masukkan NPSN Sekolah' : 'Kode Identitas'}
                      value={formData.scopeId}
                      onChange={e => setFormData({...formData, scopeId: e.target.value})}
                      readOnly={formData.role === UserRole.PENGAWAS}
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3 justify-end border-t border-slate-100">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 text-sm font-medium"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2 shadow-lg shadow-blue-600/20"
                  >
                    <Save size={16} /> Simpan Data
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
