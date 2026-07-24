export function Button({
  children,
  variant = 'primary',
  className = '',
  loading = false,
  disabled,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0';

  const variants = {
    primary:
      'bg-sage text-white hover:bg-sage-mid focus-visible:outline-sage',
    secondary:
      'border border-ink/20 bg-transparent text-ink hover:bg-cream-2 focus-visible:outline-ink',
    soft:
      'bg-sage-mist text-sage hover:bg-sage-soft focus-visible:outline-sage',
    ghost:
      'bg-transparent text-ink-soft hover:text-ink focus-visible:outline-ink',
    danger:
      'bg-danger text-white hover:brightness-110 focus-visible:outline-danger',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
      )}
      {children}
    </button>
  );
}
