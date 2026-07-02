const COLOR_MAP = {
  amber: 'border-amber-500/20 border-t-amber-500',
  green: 'border-green-500/20 border-t-green-500',
  blue: 'border-blue-500/20 border-t-blue-500',
};

const SIZE_MAP = {
  sm: 'w-6 h-6 border-[3px]',
  md: 'w-8 h-8 border-4',
  lg: 'w-10 h-10 border-4',
};

const LoadingSpinner = ({ color = 'amber', size = 'md', label }) => (
  <div className="flex-1 flex items-center justify-center flex-col gap-4">
    <div
      className={`rounded-full animate-spin ${SIZE_MAP[size] || SIZE_MAP.md} ${COLOR_MAP[color] || COLOR_MAP.amber}`}
    />
    {label && (
      <span className="font-black text-[10px] text-zinc-500 uppercase tracking-[0.4em]">
        {label}
      </span>
    )}
  </div>
);

export default LoadingSpinner;
