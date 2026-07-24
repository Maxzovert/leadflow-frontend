import { forwardRef, useState } from 'react';

const fieldBase =
  'w-full border bg-[#fbfaf7] px-4 py-3.5 text-[15px] text-ink placeholder:text-ink-soft/55 outline-none transition-all duration-300 ease-out hover:border-ink/20 focus:border-sage focus:bg-white focus:ring-[3px] focus:ring-sage/10';

const fieldClass = (error) =>
  `${fieldBase} rounded-full ${error ? 'border-danger focus:ring-danger/15' : 'border-[#e5e1d8]'}`;

export const Input = forwardRef(function Input(
  { label, error, className = '', id, ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <label className={`block space-y-2 ${className}`} htmlFor={inputId}>
      {label && <span className="label-caps text-ink/70">{label}</span>}
      <input id={inputId} ref={ref} className={fieldClass(error)} {...props} />
      {error && <span className="pl-1 text-xs text-danger">{error}</span>}
    </label>
  );
});

export const PasswordInput = forwardRef(function PasswordInput(
  { label = 'Password', error, className = '', id, ...props },
  ref
) {
  const [visible, setVisible] = useState(false);
  const inputId = id || props.name || 'password';

  return (
    <label className={`block space-y-2 ${className}`} htmlFor={inputId}>
      {label && <span className="label-caps text-ink/70">{label}</span>}
      <div className="relative">
        <input
          id={inputId}
          ref={ref}
          type={visible ? 'text' : 'password'}
          className={`${fieldClass(error)} pr-14`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-cream-2 hover:text-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <span className="pl-1 text-xs text-danger">{error}</span>}
    </label>
  );
});

export function TextArea({ label, error, className = '', id, ...props }) {
  const inputId = id || props.name;

  return (
    <label className={`block space-y-2 ${className}`} htmlFor={inputId}>
      {label && <span className="label-caps text-ink/70">{label}</span>}
      <textarea
        id={inputId}
        className={`${fieldBase} min-h-[7.5rem] resize-none rounded-[1.35rem] px-4 py-3.5 ${
          error ? 'border-danger focus:ring-danger/15' : 'border-[#e5e1d8]'
        }`}
        {...props}
      />
      {error && <span className="pl-1 text-xs text-danger">{error}</span>}
    </label>
  );
}

export function Select({ label, error, className = '', id, children, ...props }) {
  const inputId = id || props.name;

  return (
    <label className={`block space-y-2 ${className}`} htmlFor={inputId}>
      {label && <span className="label-caps text-ink/70">{label}</span>}
      <div className="relative">
        <select
          id={inputId}
          className={`${fieldClass(error)} appearance-none pr-10`}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-ink-soft">
          ▾
        </span>
      </div>
      {error && <span className="pl-1 text-xs text-danger">{error}</span>}
    </label>
  );
}
