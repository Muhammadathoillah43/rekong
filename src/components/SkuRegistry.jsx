import React, { useState } from 'react';
import { database } from '../firebaseConfig';
import { ref, push, set, serverTimestamp } from 'firebase/database';
import { toast } from 'react-hot-toast'; // 👈 Tambahkan Toast

const SkuRegistry = ({ metadata, onClose }) => {
  const [formData, setFormData] = useState({ 
    sku: '', nama: '', merek: '', kategori: '', 
    tipeUom: '2_LEVEL', 
    satuanBesar: 'DUS', satuanTengah: 'BOX', satuanKecil: 'PCS', 
    konversiBesarKecil: 24, konversiBesarTengah: 4, konversiTengahKecil: 10,
    isFefo: false, imageUrl: '' 
  });
  const [activePicker, setActivePicker] = useState(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [imgPreview, setImgPreview] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // 🚀 RADAR IDENTITAS PERUSAHAAN
  const companyCode = localStorage.getItem('company_code');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setImgPreview(reader.result); setFormData({ ...formData, imageUrl: reader.result }); };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!formData.nama || !formData.sku) return toast.error("Nama dan SKU Wajib Diisi!");
    if (!companyCode) return toast.error("Sesi tidak valid! Silakan Relogin.");
    
    setIsProcessing(true);
    const loadId = toast.loading("Mendaftarkan Aset ke Database...");
    
    try {
      // 🚀 JALUR BARU MULTI-TENANT V8
      const targetPath = `Workspaces/${companyCode}/Data/Products`;
      const fallbackImage = `https://ui-avatars.com/api/?name=${formData.kategori || 'Asset'}&background=amber&color=000&size=128`;
      const newItemRef = push(ref(database, targetPath));
      
      await set(newItemRef, { 
        ...formData, 
        nama: formData.nama.toUpperCase(), sku: formData.sku.toUpperCase(),
        satuanBesar: formData.satuanBesar.toUpperCase(), satuanTengah: formData.satuanTengah.toUpperCase(), satuanKecil: formData.satuanKecil.toUpperCase(),
        konversiBesarKecil: Number(formData.konversiBesarKecil) || 1, konversiBesarTengah: Number(formData.konversiBesarTengah) || 1, konversiTengahKecil: Number(formData.konversiTengahKecil) || 1,
        imageUrl: formData.imageUrl || fallbackImage, 
        stokGudang: 0, stokEtalase: 0, stokToko: 0, lastHpp: 0,   
        createdAt: serverTimestamp() 
      });
      
      toast.success("Aset Resmi Terdaftar!", { id: loadId, icon: '💎' });
      onClose(); 
    } catch (err) { 
      toast.error("Gagal mendaftar: " + err.message, { id: loadId }); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  const addMetadata = async (type) => {
    const val = prompt(`Input ${type} Baru:`);
    if (val && companyCode) {
      const upperVal = val.toUpperCase();
      try {
        await set(ref(database, `Workspaces/${companyCode}/Data/Master_Metadata/${type}/${upperVal}`), upperVal);
        setFormData(prev => ({ ...prev, [type.toLowerCase()]: upperVal }));
        setActivePicker(null);
        toast.success(`${upperVal} ditambahkan ke ${type}`);
      } catch (error) {
        toast.error("Gagal menambahkan metadata: " + error.message);
      }
    }
  };

  const ElegantPickerField = ({ label, field, value, placeholder }) => (
    <div className="relative mb-6 group shrink-0 text-left">
      <div className="flex justify-between items-center mb-1">
        <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest ml-1">{label}</label>
        <button type="button" onClick={(e) => { e.stopPropagation(); addMetadata(label); }} className="text-amber-500 text-xs font-black px-2 bg-amber-500/10 rounded">+</button>
      </div>
      <div onClick={() => { setActivePicker(label); setPickerSearch(''); }} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-sm cursor-pointer hover:border-amber-500 transition-colors">
        <span className={value ? "text-white font-bold uppercase text-xs" : "text-zinc-600 font-bold text-xs"}>{value || placeholder}</span>
      </div>
      {activePicker === label && (
        <div className="absolute z-[250] left-0 right-0 mt-2 bg-zinc-900 border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 text-left">
          <div className="p-2 bg-zinc-950 border-b border-zinc-800">
             <input autoFocus placeholder="Cari..." value={pickerSearch} onChange={(e) => setPickerSearch(e.target.value)} className="w-full bg-zinc-900 p-2 rounded-lg text-[10px] text-white font-bold outline-none uppercase" />
          </div>
          <div className="max-h-40 overflow-y-auto overscroll-none">
            {Object.values(metadata?.[label] || {}).filter(opt => typeof opt === 'string' && opt.toLowerCase().includes(pickerSearch.toLowerCase())).map(opt => (
              <div key={opt} onClick={() => { setFormData(prev => ({ ...prev, [field]: opt })); setActivePicker(null); }} className="px-4 py-3 text-[10px] font-bold text-zinc-400 hover:bg-amber-500 hover:text-black cursor-pointer uppercase border-b border-zinc-800/30 last:border-0">{opt}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[200] flex items-end md:items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300 overscroll-none touch-none" onClick={() => setActivePicker(null)}>
      <div className="w-full max-w-lg bg-zinc-950 border-t md:border border-amber-500/30 rounded-t-[2rem] md:rounded-[2rem] p-6 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] max-h-[90vh] overflow-y-auto overscroll-contain pointer-events-auto scrollbar-hide animate-in slide-in-from-bottom-full duration-300 relative" onClick={(e) => e.stopPropagation()}>
        
        {/* Handle Bar UI (iOS style) */}
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6 md:hidden"></div>

        <div className="flex justify-between items-center mb-6">
           <h2 className="text-white font-black text-lg uppercase tracking-tighter">Pendaftaran Aset</h2>
           <button onClick={onClose} className="bg-zinc-900 text-zinc-500 hover:text-white p-2 rounded-full"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
        </div>

        <div className="mb-8 flex flex-col items-center">
          <label className="cursor-pointer group relative">
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            <div className="w-24 h-24 bg-zinc-900 border-2 border-dashed border-zinc-700 rounded-3xl flex items-center justify-center overflow-hidden group-hover:border-amber-500 transition-all shadow-inner">
               {imgPreview ? ( <img src={imgPreview} className="w-full h-full object-cover" alt="Preview" /> ) : (
                 <div className="text-center">
                    <svg className="w-6 h-6 mx-auto text-zinc-600 group-hover:text-amber-500 mb-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    <span className="text-[7px] font-black text-zinc-500 uppercase tracking-widest group-hover:text-amber-500">FOTO</span>
                 </div>
               )}
            </div>
          </label>
        </div>

        <form onSubmit={handleSaveItem} className="space-y-4 pb-safe">
          <div className="grid grid-cols-2 gap-4 text-left">
            <div>
               <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest ml-1 block mb-2">SKU Barcode</label>
               <input required type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 text-amber-500 font-black p-3.5 rounded-xl outline-none focus:border-amber-500 text-xs uppercase" placeholder="BRG-001" />
            </div>
            <ElegantPickerField label="Merek Brand" field="merek" value={formData.merek} placeholder="PILIH MEREK" />
          </div>

          <div>
            <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest ml-1 block mb-2">Nama Barang Resmi</label>
            <input required type="text" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 text-white font-black p-3.5 rounded-xl outline-none focus:border-amber-500 text-xs uppercase" placeholder="NAMA LENGKAP ASET" />
          </div>
          
          <ElegantPickerField label="Kategori Rak" field="kategori" value={formData.kategori} placeholder="PILIH KATEGORI RAK" />

          {/* Konversi Satuan */}
          <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800 p-4">
            <div className="flex justify-between items-center mb-4">
               <label className="text-[9px] text-amber-500 uppercase font-black tracking-widest">Tipe UoM (Satuan)</label>
               <select value={formData.tipeUom} onChange={e => setFormData({...formData, tipeUom: e.target.value})} className="bg-zinc-950 text-white border border-zinc-700 text-[9px] p-2 rounded-lg outline-none font-bold tracking-widest">
                  <option value="2_LEVEL">2 TINGKAT (DUS ➜ PCS)</option>
                  <option value="3_LEVEL">3 TINGKAT (DUS ➜ BOX ➜ PCS)</option>
               </select>
            </div>

            {formData.tipeUom === '2_LEVEL' ? (
              <div className="grid grid-cols-2 gap-3">
                 <div><label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">Satuan Besar</label><input type="text" placeholder="DUS" value={formData.satuanBesar} onChange={e => setFormData({...formData, satuanBesar: e.target.value.toUpperCase()})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white text-[10px] font-bold uppercase outline-none focus:border-amber-500" /></div>
                 <div><label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">Satuan Kecil</label><input type="text" placeholder="PCS" value={formData.satuanKecil} onChange={e => setFormData({...formData, satuanKecil: e.target.value.toUpperCase()})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white text-[10px] font-bold uppercase outline-none focus:border-amber-500" /></div>
                 <div className="col-span-2 flex items-center gap-3 bg-zinc-950 p-2 rounded-xl border border-zinc-800">
                    <input type="number" placeholder="24" min="1" value={formData.konversiBesarKecil} onChange={e => setFormData({...formData, konversiBesarKecil: Number(e.target.value)})} className="w-16 bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-amber-500 font-black text-xs text-center outline-none" />
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">1 {formData.satuanBesar||'DUS'} = <span className="text-amber-500">{formData.konversiBesarKecil||'...'} {formData.satuanKecil||'PCS'}</span></span>
                 </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                 <div><label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">L1 (Besar)</label><input type="text" placeholder="DUS" value={formData.satuanBesar} onChange={e => setFormData({...formData, satuanBesar: e.target.value.toUpperCase()})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white text-[10px] font-bold uppercase outline-none focus:border-amber-500" /></div>
                 <div><label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">L2 (Tengah)</label><input type="text" placeholder="BOX" value={formData.satuanTengah} onChange={e => setFormData({...formData, satuanTengah: e.target.value.toUpperCase()})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white text-[10px] font-bold uppercase outline-none focus:border-amber-500" /></div>
                 <div><label className="text-[7px] text-zinc-500 uppercase font-black tracking-widest block mb-1">L3 (Kecil)</label><input type="text" placeholder="PCS" value={formData.satuanKecil} onChange={e => setFormData({...formData, satuanKecil: e.target.value.toUpperCase()})} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-white text-[10px] font-bold uppercase outline-none focus:border-amber-500" /></div>
                 
                 <div className="col-span-3 flex flex-col gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800 mt-2">
                    <div className="flex items-center gap-3">
                       <input type="number" placeholder="4" value={formData.konversiBesarTengah} onChange={e => setFormData({...formData, konversiBesarTengah: Number(e.target.value)})} className="w-16 bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-amber-500 font-black text-xs text-center outline-none" />
                       <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">1 {formData.satuanBesar||'DUS'} = <span className="text-amber-500">{formData.konversiBesarTengah||'...'} {formData.satuanTengah||'BOX'}</span></span>
                    </div>
                    <div className="flex items-center gap-3">
                       <input type="number" placeholder="10" value={formData.konversiTengahKecil} onChange={e => setFormData({...formData, konversiTengahKecil: Number(e.target.value)})} className="w-16 bg-zinc-900 border border-zinc-700 p-2 rounded-lg text-amber-500 font-black text-xs text-center outline-none" />
                       <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">1 {formData.satuanTengah||'BOX'} = <span className="text-amber-500">{formData.konversiTengahKecil||'...'} {formData.satuanKecil||'PCS'}</span></span>
                    </div>
                 </div>
              </div>
            )}
          </div>

          {/* Toggle FEFO */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-center items-center cursor-pointer mt-4" onClick={() => setFormData({...formData, isFefo: !formData.isFefo})}>
             <label className="text-[9px] font-black text-zinc-500 uppercase block mb-3 text-center tracking-[0.2em]">Metode Kedaluwarsa</label>
             <div className="flex items-center gap-4">
                <span className={`text-[10px] font-black tracking-widest ${!formData.isFefo ? 'text-zinc-300' : 'text-zinc-600'}`}>FIFO (UMUM)</span>
                <div className={`w-14 h-7 rounded-full relative transition-colors ${formData.isFefo ? 'bg-amber-500' : 'bg-zinc-700'}`}>
                   <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${formData.isFefo ? 'translate-x-8' : 'translate-x-1'}`}></div>
                </div>
                <span className={`text-[10px] font-black tracking-widest ${formData.isFefo ? 'text-amber-500' : 'text-zinc-600'}`}>FEFO (EXPIRED)</span>
             </div>
          </div>

          <button type="submit" disabled={isProcessing} className="w-full bg-amber-500 text-black py-4 mt-6 rounded-2xl font-black text-[11px] uppercase tracking-[0.4em] active:scale-95 transition-all shadow-[0_10px_20px_rgba(245,158,11,0.2)] disabled:opacity-50">
             {isProcessing ? 'MENYIMPAN...' : 'SIMPAN ASET'}
          </button>
        </form>
      </div>
    </div>
  );
};
export default SkuRegistry;
