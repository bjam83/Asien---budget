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
    <label className={className ? `block ${className}` : "block"}>
      <span className="mb-1.5 block text-sm font-medium text-foreground-muted">{label}</span>
      {children}
    </label>
  );
}
