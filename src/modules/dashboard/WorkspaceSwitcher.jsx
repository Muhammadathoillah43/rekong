import React, { useState, useEffect } from 'react';
import { Buildings, ArrowRight, X, CircleWavyCheck, Plus, Storefront, Coffee, GameController, CircleNotch } from 'phosphor-react';
import { createNewWorkspace } from '../../services/authService';
import { useAuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { database } from '../../firebaseConfig'; // 👈 Import database
import { ref, get } from 'firebase/database'; // 👈 Import fungsi get

const WorkspaceSwitcher = ({ workspaces, currentWS, onSelect, onClose }) => {
  const { user } = useAuthContext();
  
  // 🚀 STATE UNTUK DAFTAR TERMINAL DINAMIS
  const [wsList, setWsList] = useState([]);
  const [isScanning, setIsScanning] = useState(true);

  // State untuk mode formulir
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ perusahaan: '', alamat: '', whatsapp: '', tipeBisnis: 'RETAIL' });

  // 🚀 RADAR PENANGKAP NAMA PERUSAHAAN DARI DATABASE
  useEffect(() => {
    const fetchNames = async () => {
      if (!workspaces) return;
      setIsScanning(true);
      const codes = Object.keys(workspaces);
      const data = [];

      for (const code of codes) {
        try {
          const snap = await get(ref(database, `Workspaces/${code}/Settings/name`));
          data.push({
            code,
            name: snap.exists() ? snap.val() : 'Terminal Tak Dikenal'
          });
        } catch (e) {
          data.push({ code, name: code });
        }
      }
      setWsList(data);
      setIsScanning(false);
    };
    
    // Hanya scan jika tidak sedang dalam mode bikin cabang baru
    if (!isCreating) fetchNames();
  }, [workspaces, isCreating]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.perusahaan) return toast.error("Nama Cabang wajib diisi!");
    
    setLoading(true);
    const loadId = toast.loading('Mendirikan cabang baru...');
    try {
      const newCode = await createNewWorkspace(user.uid, formData);
      toast.success(`Cabang ${formData.perusahaan} Resmi Beroperasi!`, { id: loadId, icon: '🏢' });
      onSelect(newCode); // Langsung teleportasi ke cabang baru
    } catch (error) {
      toast.error("Gagal mendirikan cabang.", { id: loadId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300 overflow-hidden">
      <div className="w-full max-w-sm relative z-10">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-amber-500 font-black tracking-[0.2em] text-lg uppercase italic">
              {isCreating ? "Ekspansi Bisnis" : "Executive Portal"}
            </h2>
            <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
              {isCreating ? "Registrasi Unit Baru" : "Pilih Unit Bisnis Anda"}
            </p>
          </div>
          <button 
            onClick={() => isCreating ? setIsCreating(false) : onClose()} 
            className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-500 hover:text-white transition-colors shadow-lg"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        {/* 📋 MODE FORMULIR PEMBUATAN CABANG */}
        {isCreating ? (
          <form onSubmit={handleCreate} className="space-y-4 animate-in slide-in-from-right-8 duration-300">
            <div>
              <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest ml-4 mb-2 block">Nama Cabang / Unit</label>
              <input type="text" value={formData.perusahaan} onChange={e => setFormData({...formData, perusahaan: e.target.value})} placeholder="Cth: Obsidian Playground" className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:border-amber-500 transition-colors" required />
            </div>
            
            {/* PILIHAN DNA BISNIS (TIPE BISNIS) */}
            <div className="pt-2">
              <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest ml-4 mb-3 block">Pilih DNA Bisnis (Mode Bunglon)</label>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => setFormData({...formData, tipeBisnis: 'RETAIL'})} className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition-all ${formData.tipeBisnis === 'RETAIL' ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                  <Storefront size={24} weight={formData.tipeBisnis === 'RETAIL' ? 'fill' : 'regular'} />
                  <span className="text-[8px] font-black uppercase tracking-wider">Grosir</span>
                </button>
                <button type="button" onClick={() => setFormData({...formData, tipeBisnis: 'FNB'})} className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition-all ${formData.tipeBisnis === 'FNB' ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                  <Coffee size={24} weight={formData.tipeBisnis === 'FNB' ? 'fill' : 'regular'} />
                  <span className="text-[8px] font-black uppercase tracking-wider">Cafe</span>
                </button>
                <button type="button" onClick={() => setFormData({...formData, tipeBisnis: 'JASA'})} className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition-all ${formData.tipeBisnis === 'JASA' ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                  <GameController size={24} weight={formData.tipeBisnis === 'JASA' ? 'fill' : 'regular'} />
                  <span className="text-[8px] font-black uppercase tracking-wider">Taman Main</span>
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full mt-8 py-4 bg-amber-500 text-black rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-amber-400 transition-colors disabled:opacity-50">
              {loading ? "Membangun..." : "Dirikan Cabang Sekarang"}
            </button>
          </form>
        ) : (
          /* 🏢 MODE DAFTAR CABANG (TAMPILAN AWAL) */
          <div className="animate-in slide-in-from-left-8 duration-300">
            <div className="space-y-4 max-h-[55vh] overflow-y-auto custom-scrollbar pr-2">
              
              {/* 🚀 EFEK LOADING SCAN JARINGAN */}
              {isScanning ? (
                <div className="flex flex-col items-center justify-center py-10 text-amber-500">
                  <CircleNotch size={32} className="animate-spin mb-2" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Memindai Jaringan...</p>
                </div>
              ) : (
                wsList.map(ws => (
                  <button key={ws.code} onClick={() => onSelect(ws.code)} className={`w-full p-5 rounded-[2rem] border flex items-center justify-between transition-all active:scale-95 group shadow-2xl ${currentWS === ws.code ? 'bg-amber-500 border-amber-400 text-black' : 'bg-zinc-900/50 border-zinc-800 text-white hover:border-amber-500/50'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-colors ${currentWS === ws.code ? 'bg-black/10 border-black/20 text-black' : 'bg-zinc-950 border-zinc-800 text-amber-500'}`}>
                        <Buildings size={24} weight={currentWS === ws.code ? "fill" : "duotone"} />
                      </div>
                      <div className="text-left w-[160px]">
                         <p className={`text-[9px] font-black uppercase tracking-widest ${currentWS === ws.code ? 'text-black/60' : 'text-zinc-500'}`}>{ws.code}</p>
                         {/* 🏢 NAMA ASLI PERUSAHAAN MUNCUL DI SINI */}
                         <p className={`font-black italic uppercase tracking-tighter text-sm truncate ${currentWS === ws.code ? 'text-black' : 'text-white'}`}>
                           {ws.name}
                         </p>
                      </div>
                    </div>
                    {currentWS === ws.code ? <CircleWavyCheck size={24} weight="fill" className="text-black" /> : <ArrowRight size={20} className="text-zinc-700 group-hover:text-amber-500 transition-colors" />}
                  </button>
                ))
              )}
            </div>

            <button onClick={() => setIsCreating(true)} className="w-full mt-6 py-4 rounded-[1.5rem] border border-dashed border-zinc-700 bg-zinc-900/30 text-zinc-400 hover:text-amber-500 hover:border-amber-500/50 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all">
              <Plus size={16} weight="bold" /> Ekspansi Cabang Baru
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default WorkspaceSwitcher;
