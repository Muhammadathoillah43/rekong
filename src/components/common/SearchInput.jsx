import { MagnifyingGlass } from 'phosphor-react';

const SearchInput = ({ value, onChange, placeholder = 'CARI...', autoFocus = false }) => (
  <div className="relative">
    <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
    <input
      type="text"
      autoFocus={autoFocus}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-zinc-900 border border-zinc-800 p-2 pl-9 rounded-xl text-white text-[10px] font-bold uppercase outline-none focus:border-amber-500"
    />
  </div>
);

export default SearchInput;
