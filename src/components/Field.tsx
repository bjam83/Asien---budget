export function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={className ? `block min-w-0 ${className}` : "block min-w-0"}>
      <span className="mb-1.5 block text-sm font-medium text-foreground-muted">{label}</span>
      {children}
    </label>
  );
}
