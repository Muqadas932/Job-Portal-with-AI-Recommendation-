export default function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-800">
      {children}
    </span>
  );
}
