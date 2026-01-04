export default function Textarea({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label ? <span className="mb-1 block text-sm text-slate-600">{label}</span> : null}
      <textarea
        className={`w-full min-h-[120px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100 ${className}`}
        {...props}
      />
    </label>
  );
}
