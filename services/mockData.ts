import { User, UserRole, RaporPendidikan, RKTItem, RKASItem, IndikatorRefleksi, ProgramImplementation, ProgramEvaluation, CoachingPlan, CoachingDocumentation, CoachingRecommendation, SchoolProposal, SchoolProgress } from '../types';

// --- DATA WILAYAH DEMO ---
export const DATA_WILAYAH: Record<string, string[]> = {
    "Prov. Papua Barat": [
        "Kab. Manokwari",
        "Kab. Fak Fak",
        "Kab. Teluk Bintuni"
    ],
    "Prov. Papua Barat Daya": [
        "Kota Sorong",
        "Kab. Raja Ampat",
        "Kab. Sorong"
    ]
};

// --- DEMO SCHOOLS DATA (Initial Seeds) ---
const DEMO_SCHOOLS = [
    { npsn: '10100001', name: 'SD Negeri 01 Manokwari', level: 'SD', district: 'Kab. Manokwari', province: 'Prov. Papua Barat' },
    { npsn: '10100002', name: 'SD YPK Fak Fak', level: 'SD', district: 'Kab. Fak Fak', province: 'Prov. Papua Barat' },
    { npsn: '20200001', name: 'SMP Negeri 1 Kota Sorong', level: 'SMP', district: 'Kota Sorong', province: 'Prov. Papua Barat Daya' },
    { npsn: '20200002', name: 'SMP YPPK Raja Ampat', level: 'SMP', district: 'Kab. Raja Ampat', province: 'Prov. Papua Barat Daya' },
    { npsn: '30300001', name: 'SMA Negeri 1 Manokwari', level: 'SMA', district: 'Kab. Manokwari', province: 'Prov. Papua Barat' },
    { npsn: '40400001', name: 'SMK Negeri 3 Teknologi Sorong', level: 'SMK', district: 'Kota Sorong', province: 'Prov. Papua Barat Daya' },
    { npsn: '50500001', name: 'TK Pembina Teluk Bintuni', level: 'PAUD', district: 'Kab. Teluk Bintuni', province: 'Prov. Papua Barat' },
    { npsn: '60600001', name: 'PKBM Harapan Bangsa', level: 'PKBM', district: 'Kab. Sorong', province: 'Prov. Papua Barat Daya' },
];

// --- MOCK USERS GENERATOR ---
const generateMockUsers = (): User[] => {
  const users: User[] = [];

  // 1. Super Admin
  users.push({
    id: 'admin_1',
    name: 'Super Admin',
    email: 'admin@pbd.id',
    role: UserRole.SUPER_ADMIN,
    scopeId: 'ADMIN',
  });

  // 2. BPMP Users
  const provinces = Object.keys(DATA_WILAYAH);
  provinces.forEach((prov, idx) => {
      users.push({
          id: `bpmp_${idx}`,
          name: `Admin BPMP ${prov.replace('Prov. ', '')}`,
          email: `bpmp_${prov.toLowerCase().replace(/[^a-z]/g, '')}@pbd.id`,
          role: UserRole.BPMP,
          scopeId: `BPMP-PROV-${idx+1}`,
          province: prov
      });
  });

  // BPMP Wali Wilayah
  let bpmpKabCount = 0;
  provinces.forEach(prov => {
      DATA_WILAYAH[prov].forEach(dist => {
          bpmpKabCount++;
          users.push({
              id: `bpmp_kab_${bpmpKabCount}`,
              name: `BPMP Wali Wilayah ${dist.replace('Kab. ', '')}`,
              email: `bpmp_${dist.toLowerCase().replace(/[^a-z]/g, '')}@pbd.id`,
              role: UserRole.BPMP,
              scopeId: `BPMP-KAB-${bpmpKabCount}`,
              province: prov,
              district: dist
          });
      });
  });

  // 3. Dinas Users
  let dinasCount = 0;
  let pengawasCount = 0;
  
  provinces.forEach(prov => {
      DATA_WILAYAH[prov].forEach(dist => {
          dinasCount++;
          // IMPORTANT: Dinas Scope ID used for Rapor and Planning
          const dinasId = `DINAS-${dist.replace(/[^a-zA-Z]/g, '').toUpperCase()}`;
          users.push({
              id: `dinas_${dinasCount}`,
              name: `Admin Dinas ${dist.replace('Kab. ', '')}`,
              email: `dinas_${dist.toLowerCase().replace(/[^a-z]/g, '')}@pbd.id`,
              role: UserRole.DINAS,
              scopeId: dinasId, 
              province: prov,
              district: dist
          });

          pengawasCount++;
          users.push({
              id: `pengawas_${pengawasCount}`,
              name: `Pengawas ${dist.replace('Kab. ', '')}`,
              email: `pengawas_${dist.toLowerCase().replace(/[^a-z]/g, '')}@pbd.id`,
              role: UserRole.PENGAWAS,
              scopeId: `PS-${1000 + pengawasCount}`,
              province: prov,
              district: dist,
              nip: `19800101200501100${pengawasCount}`
          });
          // Tambah 1 lagi pengawas untuk demo distribusi
          pengawasCount++;
          users.push({
              id: `pengawas_${pengawasCount}`,
              name: `Pengawas 2 ${dist.replace('Kab. ', '')}`,
              email: `pengawas2_${dist.toLowerCase().replace(/[^a-z]/g, '')}@pbd.id`,
              role: UserRole.PENGAWAS,
              scopeId: `PS-${1000 + pengawasCount}`,
              province: prov,
              district: dist,
              nip: `19820101200501100${pengawasCount}`
          });
      });
  });

  DEMO_SCHOOLS.forEach(s => {
      users.push({
          id: s.npsn, // Use NPSN as ID for schools in mock data for easier relation
          name: s.name,
          email: `${s.npsn}@sekolah.id`,
          role: UserRole.SEKOLAH,
          scopeId: s.npsn,
          province: s.province,
          district: s.district,
          jenjang: s.level as any
      });
  });

  return users;
};

export const MOCK_USERS = generateMockUsers();

// --- PERSISTENCE HELPER (LOCAL STORAGE DATABASE) ---
const DB_KEYS = {
    USERS: 'pbd_db_users',
    RKT: 'pbd_db_rkt',
    RKAS: 'pbd_db_rkas',
    IMPL: 'pbd_db_impl',
    EVAL: 'pbd_db_eval',
    PLAN: 'pbd_db_coaching_plan',
    DOC: 'pbd_db_coaching_doc',
    REC: 'pbd_db_coaching_rec',
    RAPOR: 'pbd_db_rapor',
    PROPOSAL: 'pbd_db_proposals'
};

const loadFromDB = <T>(key: string, defaultVal: T): T => {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : defaultVal;
    } catch (e) {
        console.error("Failed to load from DB", e);
        return defaultVal;
    }
};

const saveToDB = (key: string, data: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error("Failed to save to DB", e);
    }
};

// --- INITIALIZE STORAGE FROM LOCAL STORAGE OR SEEDS ---
let usersStorage: User[] = loadFromDB(DB_KEYS.USERS, [...MOCK_USERS]);
let rktStorage: RKTItem[] = loadFromDB(DB_KEYS.RKT, []);
let rkasStorage: RKASItem[] = loadFromDB(DB_KEYS.RKAS, []);
let implementationStorage: ProgramImplementation[] = loadFromDB(DB_KEYS.IMPL, []);
let evaluationStorage: ProgramEvaluation[] = loadFromDB(DB_KEYS.EVAL, []);
let coachingPlanStorage: CoachingPlan[] = loadFromDB(DB_KEYS.PLAN, []);
let coachingDocStorage: CoachingDocumentation[] = loadFromDB(DB_KEYS.DOC, []);
let coachingRecStorage: CoachingRecommendation[] = loadFromDB(DB_KEYS.REC, []);
let raporStorage: RaporPendidikan[] = loadFromDB(DB_KEYS.RAPOR, []);
let schoolProposalStorage: SchoolProposal[] = loadFromDB(DB_KEYS.PROPOSAL, []);

// --- USER SERVICES ---
export const getUsers = () => usersStorage;
export const addUser = (user: User) => {
    // Generate systematic ID if not present
    const newUser = { ...user, id: user.id || `USER-${Date.now()}` };
    
    // Check if scopeId exists to prevent duplicates (e.g. duplicate NPSN)
    if(!usersStorage.find(u => u.scopeId === user.scopeId)) {
        usersStorage = [...usersStorage, newUser];
        saveToDB(DB_KEYS.USERS, usersStorage);
        // Also generate initial rapor for new user so they appear in lists
        if (newUser.role === UserRole.SEKOLAH || newUser.role === UserRole.DINAS) {
            getRaporByNPSN(newUser.scopeId); 
        }
    }
    return newUser;
};
export const updateUser = (id: string, updates: Partial<User>) => {
    usersStorage = usersStorage.map(u => u.id === id ? { ...u, ...updates } : u);
    saveToDB(DB_KEYS.USERS, usersStorage);
};
export const deleteUser = (id: string) => {
    usersStorage = usersStorage.filter(u => u.id !== id);
    saveToDB(DB_KEYS.USERS, usersStorage);
};

export const getNextPengawasId = () => {
    // FIX: Find the highest PS-XXXX ID to avoid duplicates
    const pengawasUsers = usersStorage.filter(u => u.role === UserRole.PENGAWAS && u.scopeId.startsWith('PS-'));
    if (pengawasUsers.length === 0) return 'PS-1001';

    const maxId = pengawasUsers.reduce((max, u) => {
        const num = parseInt(u.scopeId.replace('PS-', ''));
        return !isNaN(num) && num > max ? num : max;
    }, 0);
    
    return `PS-${maxId + 1}`;
}

export const getSchoolsByDistrict = (district: string) => {
    return usersStorage.filter(u => u.role === UserRole.SEKOLAH && u.district === district);
}
export const getSupervisorsByDistrict = (district: string) => {
    return usersStorage.filter(u => u.role === UserRole.PENGAWAS && u.district === district);
}

// --- DISTRIBUTION SERVICES (Dinas) ---
export const assignSchoolToSupervisor = (npsn: string, supervisorId: string) => {
    const idx = usersStorage.findIndex(u => u.scopeId === npsn && u.role === UserRole.SEKOLAH);
    if (idx >= 0) {
        const updatedUsers = [...usersStorage];
        updatedUsers[idx] = { ...updatedUsers[idx], supervisorId };
        usersStorage = updatedUsers;
        saveToDB(DB_KEYS.USERS, usersStorage);
        return true;
    }
    return false;
};

export const getSchoolsForSupervisor = (supervisorId: string, district: string) => {
    const assigned = usersStorage.filter(u => u.role === UserRole.SEKOLAH && u.supervisorId === supervisorId);
    return assigned;
};

// --- SCHOOL ADDITION (BPMP Direct) ---
export const addSchoolDirectly = (schoolData: Omit<SchoolProposal, 'id' | 'status' | 'tanggal_pengajuan' | 'dinas_id'>) => {
    const newUser: User = {
        id: schoolData.npsn,
        name: schoolData.nama_sekolah,
        email: `${schoolData.npsn}@sekolah.id`,
        role: UserRole.SEKOLAH,
        scopeId: schoolData.npsn,
        province: schoolData.provinsi,
        district: schoolData.kabupaten,
        jenjang: schoolData.jenjang,
        nip: schoolData.nip_kepsek
    };
    addUser(newUser); // This handles persistence
    return newUser;
};

// --- SCHOOL PROPOSAL SERVICES (Dinas <-> BPMP) ---
export const addSchoolProposal = (proposal: Omit<SchoolProposal, 'id' | 'status' | 'tanggal_pengajuan'>) => {
    const newProposal: SchoolProposal = {
        ...proposal,
        id: `PROP-${Date.now()}`,
        status: 'PENDING',
        tanggal_pengajuan: new Date().toISOString().split('T')[0]
    };
    schoolProposalStorage = [...schoolProposalStorage, newProposal];
    saveToDB(DB_KEYS.PROPOSAL, schoolProposalStorage);
    return newProposal;
};

export const getSchoolProposalsByDinas = (dinasId: string) => {
    return schoolProposalStorage.filter(p => p.dinas_id === dinasId);
};

export const getAllPendingProposals = (province?: string, district?: string) => {
    let props = schoolProposalStorage.filter(p => p.status === 'PENDING');
    if (province) props = props.filter(p => p.provinsi === province);
    if (district) props = props.filter(p => p.kabupaten === district);
    return props;
};

export const approveSchoolProposal = (id: string) => {
    const idx = schoolProposalStorage.findIndex(p => p.id === id);
    if (idx >= 0) {
        const updatedProps = [...schoolProposalStorage];
        updatedProps[idx].status = 'APPROVED';
        schoolProposalStorage = updatedProps;
        saveToDB(DB_KEYS.PROPOSAL, schoolProposalStorage);

        const proposal = schoolProposalStorage[idx];
        addUser({
            id: proposal.npsn,
            name: proposal.nama_sekolah,
            email: `${proposal.npsn}@sekolah.id`,
            role: UserRole.SEKOLAH,
            scopeId: proposal.npsn,
            province: proposal.provinsi,
            district: proposal.kabupaten,
            jenjang: proposal.jenjang,
            nip: proposal.nip_kepsek
        });
    }
};

export const rejectSchoolProposal = (id: string) => {
    const idx = schoolProposalStorage.findIndex(p => p.id === id);
    if (idx >= 0) {
        const updatedProps = [...schoolProposalStorage];
        updatedProps[idx].status = 'REJECTED';
        schoolProposalStorage = updatedProps;
        saveToDB(DB_KEYS.PROPOSAL, schoolProposalStorage);
    }
};


// --- RAPOR PENDIDIKAN SERVICES ---

const seededRandom = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        const char = seed.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    const x = Math.sin(hash) * 10000;
    return x - Math.floor(x);
};

const generateInitialRapor = (user: User): RaporPendidikan => {
    const rng = (offset: number) => seededRandom(user.scopeId + offset);
    
    let baseScore = 60; 
    if (user.role === UserRole.SEKOLAH) {
        if (user.name.includes('01') || user.name.includes('Pembina')) baseScore = 80;
        if (user.name.includes('YPK')) baseScore = 50;
    } else {
        baseScore = 65; 
    }

    const score = (offset: number) => {
        const val = baseScore + (rng(offset) * 20 - 10);
        return parseFloat(Math.min(100, Math.max(0, val)).toFixed(2));
    };
    
    const delta = (offset: number) => parseFloat(((rng(offset + 100) - 0.5) * 10).toFixed(2));
    const spmScore = score(1);

    const rapor: RaporPendidikan = {
        npsn: user.scopeId,
        nama_sekolah: user.name,
        jenjang: user.jenjang || 'SD',
        kabupaten: user.district || '',
        provinsi: user.province || '',
        tahun_data: 2024,
        
        skor_literasi: score(2),
        delta_literasi: delta(2),
        skor_numerasi: score(3),
        delta_numerasi: delta(3),
        skor_karakter: score(4),
        delta_karakter: delta(4),
        skor_iklim_keamanan: score(5),
        delta_iklim_keamanan: delta(5),
        skor_iklim_kebinekaan: score(6),
        delta_iklim_kebinekaan: delta(6),
        skor_kualitas_pembelajaran: score(7),
        delta_kualitas_pembelajaran: delta(7),
        
        indeks_spm: spmScore,
        kategori_spm: spmScore >= 70 ? 'Tuntas' : spmScore >= 50 ? 'Tuntas Muda' : 'Belum Tuntas',
        rank_kabupaten_percentile: Math.floor(rng(8) * 100) + 1,
        
        custom_refleksi: {},
        catatan_bpmp: ''
    };

    if (user.jenjang === 'SMK') {
        rapor.skor_penyerapan_lulusan = score(8);
        rapor.delta_penyerapan_lulusan = delta(8);
        rapor.skor_kepuasan_dunia_kerja = score(9);
        rapor.delta_kepuasan_dunia_kerja = delta(9);
    }

    return rapor;
};

export const getRaporByNPSN = (scopeId: string): RaporPendidikan | null => {
    const existing = raporStorage.find(r => r.npsn === scopeId);
    if (existing) return existing;

    const user = usersStorage.find(u => u.scopeId === scopeId);
    if (!user) return null;

    const initial = generateInitialRapor(user);
    raporStorage = [...raporStorage, initial];
    saveToDB(DB_KEYS.RAPOR, raporStorage);
    return initial;
};

export const updateRapor = (scopeId: string, updates: Partial<RaporPendidikan>) => {
    const idx = raporStorage.findIndex(r => r.npsn === scopeId);
    if (idx >= 0) {
        const updatedData = [...raporStorage];
        updatedData[idx] = { ...updatedData[idx], ...updates };
        
        if (updates.indeks_spm) {
             const spm = updates.indeks_spm;
             updatedData[idx].kategori_spm = spm >= 70 ? 'Tuntas' : spm >= 50 ? 'Tuntas Muda' : 'Belum Tuntas';
        }
        raporStorage = updatedData;
        saveToDB(DB_KEYS.RAPOR, raporStorage);
    } else {
        const user = usersStorage.find(u => u.scopeId === scopeId);
        if(user) {
            const initial = generateInitialRapor(user);
            raporStorage = [...raporStorage, { ...initial, ...updates }];
            saveToDB(DB_KEYS.RAPOR, raporStorage);
        }
    }
};

const safeFloat = (val: any) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
        // Handle Indonesian comma "80,5" -> "80.5"
        return parseFloat(val.replace(',', '.')) || 0;
    }
    return 0;
};

export const processCsvImport = (data: any[], filename: string) => {
    let count = 0;
    
    data.forEach(row => {
        const scopeId = row['NPSN'] || row['ID Dinas/Wilayah'];
        if(!scopeId) return;

        let user = usersStorage.find(u => u.scopeId === scopeId.toString());
        if (!user) {
            const isDinas = scopeId.toString().startsWith('DINAS');
            const newUser: User = {
                id: scopeId.toString(),
                name: row['Nama Sekolah'] || row['Nama Dinas'] || 'Imported User',
                email: `${scopeId}@${isDinas ? 'dinas' : 'sekolah'}.id`,
                role: isDinas ? UserRole.DINAS : UserRole.SEKOLAH,
                scopeId: scopeId.toString(),
                province: 'Prov. Papua Barat',
                district: '', 
                jenjang: isDinas ? undefined : 'SD'
            };
            addUser(newUser);
        }

        let rapor = getRaporByNPSN(scopeId.toString());
        if(rapor) {
            const importedNote = row['Catatan BPMP'];
            const sysMessage = `[Import Log: Data diupdate dari ${filename} pada ${new Date().toLocaleDateString()}]`;
            
            let finalNote = rapor.catatan_bpmp || '';
            if (importedNote) {
                finalNote = importedNote; 
            } else if (!finalNote.includes(filename)) {
                finalNote = finalNote ? `${finalNote}\n${sysMessage}` : sysMessage;
            }

            updateRapor(scopeId.toString(), {
                skor_literasi: safeFloat(row['Literasi']) || rapor.skor_literasi,
                skor_numerasi: safeFloat(row['Numerasi']) || rapor.skor_numerasi,
                skor_karakter: safeFloat(row['Karakter']) || rapor.skor_karakter,
                skor_iklim_keamanan: safeFloat(row['Iklim Keamanan']) || rapor.skor_iklim_keamanan,
                skor_iklim_kebinekaan: safeFloat(row['Iklim Kebinekaan']) || rapor.skor_iklim_kebinekaan,
                skor_kualitas_pembelajaran: safeFloat(row['Kualitas Pembelajaran']) || rapor.skor_kualitas_pembelajaran,
                skor_penyerapan_lulusan: row['Penyerapan Lulusan (SMK)'] ? safeFloat(row['Penyerapan Lulusan (SMK)']) : rapor.skor_penyerapan_lulusan,
                skor_kepuasan_dunia_kerja: row['Kepuasan Kerja (SMK)'] ? safeFloat(row['Kepuasan Kerja (SMK)']) : rapor.skor_kepuasan_dunia_kerja,
                indeks_spm: row['Indeks SPM'] ? safeFloat(row['Indeks SPM']) : rapor.indeks_spm,
                catatan_bpmp: finalNote
            });
            count++;
        }
    });

    return count;
};

export const simulateBulkImport = (mode: 'SEKOLAH' | 'DINAS', district: string, filename: string) => {
    const targets = usersStorage.filter(u => 
        (mode === 'SEKOLAH' ? u.role === UserRole.SEKOLAH : u.role === UserRole.DINAS) &&
        u.district === district
    );

    if (targets.length === 0) return 0;

    targets.forEach(t => {
        let rapor = getRaporByNPSN(t.scopeId);
        if (rapor) {
            const newScore = () => parseFloat((Math.random() * 40 + 50).toFixed(2));
            updateRapor(t.scopeId, {
                skor_literasi: newScore(),
                skor_numerasi: newScore(),
                skor_karakter: newScore(),
                skor_iklim_keamanan: newScore(),
                indeks_spm: newScore(),
                catatan_bpmp: `Data berhasil diperbarui dari import file: ${filename} pada ${new Date().toLocaleDateString()}`
            });
        }
    });

    return targets.length;
};

export const getAllRapor = (): RaporPendidikan[] => {
    usersStorage.filter(u => u.role === UserRole.SEKOLAH || u.role === UserRole.DINAS).forEach(u => {
        if (!raporStorage.find(r => r.npsn === u.scopeId)) {
            const init = generateInitialRapor(u);
            raporStorage = [...raporStorage, init];
        }
    });
    saveToDB(DB_KEYS.RAPOR, raporStorage);
    return raporStorage;
};

export const getAkarMasalah = (rapor: RaporPendidikan): IndikatorRefleksi[] => {
    const issues: IndikatorRefleksi[] = [];
    
    if (rapor.custom_refleksi) {
        const keyMap: Record<string, string> = {
            'literasi': 'Kemampuan Literasi',
            'numerasi': 'Kemampuan Numerasi',
            'karakter': 'Karakter',
            'keamanan': 'Iklim Keamanan Sekolah',
            'kebinekaan': 'Iklim Kebinekaan',
            'kualitas': 'Kualitas Pembelajaran',
            'penyerapan': 'Penyerapan Lulusan SMK',
            'kepuasan': 'Kepuasan Dunia Kerja'
        };

        Object.keys(keyMap).forEach(key => {
            const items = rapor.custom_refleksi?.[key];
            if (items && items.length > 0) {
                items.forEach((item, idx) => {
                     if (item.akar && item.benahi) {
                         issues.push({
                            indikator: keyMap[key],
                            skor: 0,
                            akar_masalah_l1: item.akar,
                            akar_masalah_l2: `Masalah Prioritas ${idx+1}`,
                            inspirasi_benahi: item.benahi,
                            inspirasi_link: '#'
                         });
                     }
                });
            }
        });
        if (issues.length > 0) return issues;
    }

    const check = (label: string, score: number, l1: string, l2: string) => {
        if (score < 70) {
            issues.push({
                indikator: label,
                skor: score,
                akar_masalah_l1: l1,
                akar_masalah_l2: l2,
                inspirasi_benahi: 'Lihat di PMM / Rekomendasi Pusat',
                inspirasi_link: 'https://guru.kemdikbud.go.id/'
            });
        }
    };

    check('Kemampuan Literasi', rapor.skor_literasi, 'A.1 Kemampuan Literasi', 'A.1.1 Kompetensi Membaca Teks Informasi');
    check('Kemampuan Numerasi', rapor.skor_numerasi, 'A.2 Kemampuan Numerasi', 'A.2.1 Kompetensi pada Domain Bilangan');
    check('Karakter', rapor.skor_karakter, 'A.3 Karakter', 'A.3.1 Beriman, Bertakwa kepada Tuhan YME');
    check('Iklim Keamanan', rapor.skor_iklim_keamanan, 'D.4 Iklim Keamanan Sekolah', 'D.4.1 Kesejahteraan Psikologis Murid');
    check('Iklim Kebinekaan', rapor.skor_iklim_kebinekaan, 'D.8 Iklim Kebinekaan', 'D.8.1 Toleransi Agama dan Budaya');
    check('Kualitas Pembelajaran', rapor.skor_kualitas_pembelajaran, 'D.1 Kualitas Pembelajaran', 'D.1.1 Manajemen Kelas');

    if (rapor.jenjang === 'SMK' && rapor.skor_penyerapan_lulusan !== undefined && rapor.skor_kepuasan_dunia_kerja !== undefined) {
        check('Penyerapan Lulusan SMK', rapor.skor_penyerapan_lulusan, 'A.4 Penyerapan Lulusan', 'A.4.1 Tingkat Kebekerjaan Lulusan');
        check('Kepuasan Dunia Kerja', rapor.skor_kepuasan_dunia_kerja, 'A.5 Link and Match', 'A.5.1 Keselarasan Kurikulum');
    }

    return issues;
};

// --- RKT & RKAS SERVICES ---
export const getRKTByNPSN = (npsn: string) => rktStorage.filter(r => r.npsn === npsn);
export const saveRKT = (item: Omit<RKTItem, 'id'>) => {
    const newItem = { ...item, id: `RKT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` };
    rktStorage = [...rktStorage, newItem];
    saveToDB(DB_KEYS.RKT, rktStorage);
    return newItem;
};

export const verifyRKT = (npsn: string) => {
    rktStorage = rktStorage.map(r => 
        r.npsn === npsn ? { ...r, status: 'DISETUJUI' } : r
    );
    saveToDB(DB_KEYS.RKT, rktStorage);
    return true;
};

export const getAllRKASByNPSN = (npsn: string) => {
    const myRktIds = rktStorage.filter(r => r.npsn === npsn).map(r => r.id);
    return rkasStorage.filter(rk => myRktIds.includes(rk.rkt_id));
};
export const saveRKAS = (item: Omit<RKASItem, 'id'>) => {
    const newItem = { ...item, id: `RKAS-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` };
    rkasStorage = [...rkasStorage, newItem];
    saveToDB(DB_KEYS.RKAS, rkasStorage);
    return newItem;
};

// --- IMPLEMENTATION & EVALUATION SERVICES ---
export const getImplementationByRKTId = (rktId: string) => implementationStorage.find(i => i.rkt_id === rktId);
export const saveImplementation = (item: Omit<ProgramImplementation, 'id'>) => {
    const idx = implementationStorage.findIndex(i => i.rkt_id === item.rkt_id);
    if (idx >= 0) {
        const updated = [...implementationStorage];
        updated[idx] = { ...updated[idx], ...item };
        implementationStorage = updated;
        saveToDB(DB_KEYS.IMPL, implementationStorage);
        return implementationStorage[idx];
    }
    const newItem = { ...item, id: `IMPL-${Date.now()}` };
    implementationStorage = [...implementationStorage, newItem];
    saveToDB(DB_KEYS.IMPL, implementationStorage);
    return newItem;
};
export const getEvaluationByRKTId = (rktId: string) => evaluationStorage.find(e => e.rkt_id === rktId);
export const saveEvaluation = (item: Omit<ProgramEvaluation, 'id'>) => {
    const idx = evaluationStorage.findIndex(e => e.rkt_id === item.rkt_id);
    if (idx >= 0) {
        const updated = [...evaluationStorage];
        updated[idx] = { ...updated[idx], ...item };
        evaluationStorage = updated;
        saveToDB(DB_KEYS.EVAL, evaluationStorage);
        return evaluationStorage[idx];
    }
    const newItem = { ...item, id: `EVAL-${Date.now()}` };
    evaluationStorage = [...evaluationStorage, newItem];
    saveToDB(DB_KEYS.EVAL, evaluationStorage);
    return newItem;
};

// --- PENGAWAS SERVICES ---
export const getCoachingPlans = (pengawasId: string) => coachingPlanStorage.filter(p => p.pengawas_id === pengawasId);
export const getCoachingPlanBySchool = (pengawasId: string, npsn: string) => coachingPlanStorage.find(p => p.pengawas_id === pengawasId && p.npsn_sekolah === npsn);
export const saveCoachingPlan = (item: Omit<CoachingPlan, 'id'>) => {
    const idx = coachingPlanStorage.findIndex(p => p.npsn_sekolah === item.npsn_sekolah && p.pengawas_id === item.pengawas_id);
    if (idx >= 0) {
        const updated = [...coachingPlanStorage];
        updated[idx] = { ...updated[idx], ...item };
        coachingPlanStorage = updated;
        saveToDB(DB_KEYS.PLAN, coachingPlanStorage);
        return coachingPlanStorage[idx];
    }
    const newItem = { ...item, id: `PLAN-${Date.now()}` };
    coachingPlanStorage = [...coachingPlanStorage, newItem];
    saveToDB(DB_KEYS.PLAN, coachingPlanStorage);
    return newItem;
};
export const getCoachingDocs = (pengawasId: string) => coachingDocStorage.filter(d => d.pengawas_id === pengawasId);
export const saveCoachingDoc = (item: Omit<CoachingDocumentation, 'id'>) => {
    const newItem = { ...item, id: `DOC-${Date.now()}` };
    coachingDocStorage = [...coachingDocStorage, newItem];
    saveToDB(DB_KEYS.DOC, coachingDocStorage);
    return newItem;
};
export const getCoachingRecs = (pengawasId: string) => coachingRecStorage.filter(r => r.pengawas_id === pengawasId);
export const saveCoachingRec = (item: Omit<CoachingRecommendation, 'id'>) => {
    const newItem = { ...item, id: `REC-${Date.now()}` };
    coachingRecStorage = [...coachingRecStorage, newItem];
    saveToDB(DB_KEYS.REC, coachingRecStorage);
    return newItem;
};

// --- MONITORING ---
export const getMonitoringData = (): SchoolProgress[] => {
    const schoolUsers = usersStorage.filter(u => u.role === UserRole.SEKOLAH);
    return schoolUsers.map(u => {
        const rkts = rktStorage.filter(r => r.npsn === u.scopeId);
        const rktIds = rkts.map(r => r.id);
        const rkas = rkasStorage.filter(rk => rktIds.includes(rk.rkt_id));
        let status: 'Belum Mulai' | 'Draft' | 'Final' = 'Belum Mulai';
        if (rkts.length > 0) status = 'Draft';
        if (rkts.some(r => r.status === 'DISETUJUI') || rkas.length > 0) status = 'Final';
        
        return {
            user: u,
            rktCount: rkts.length,
            rkasTotal: rkas.reduce((acc, curr) => acc + curr.total, 0),
            rktStatus: status
        };
    });
};
