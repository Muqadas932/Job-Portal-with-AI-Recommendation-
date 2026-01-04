export default function Input({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label ? <span className="mb-1 block text-sm text-slate-600">{label}</span> : null}
      <input
        className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100 ${className}`}
        {...props}
      />
    </label>
  );
}
