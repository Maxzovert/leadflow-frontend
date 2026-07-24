import { forwardRef, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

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

function optionsFromChildren(children) {
  const list = [];

  const walk = (nodes) => {
    const items = Array.isArray(nodes) ? nodes : [nodes];
    items.forEach((child) => {
      if (!child || typeof child !== 'object') return;
      if (child.type === 'option') {
        list.push({
          value: child.props.value ?? '',
          label: child.props.children,
          disabled: Boolean(child.props.disabled),
        });
        return;
      }
      if (child.props?.children) walk(child.props.children);
    });
  };

  walk(children);
  return list;
}

export const Select = forwardRef(function Select(
  {
    label,
    error,
    className = '',
    id,
    name,
    value,
    defaultValue,
    onChange,
    onBlur,
    options,
    children,
    placeholder = 'Select…',
    disabled = false,
    size = 'md',
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || name || generatedId;
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const [internalValue, setInternalValue] = useState(
    value !== undefined ? value : defaultValue ?? ''
  );
  const isSm = size === 'sm';

  const resolvedOptions = useMemo(() => {
    if (Array.isArray(options)) return options;
    return optionsFromChildren(children);
  }, [options, children]);

  const currentValue = value !== undefined ? value : internalValue;
  const selected = resolvedOptions.find((o) => String(o.value) === String(currentValue));

  useEffect(() => {
    if (value !== undefined) setInternalValue(value);
  }, [value]);

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return undefined;

    const updatePosition = () => {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 220 && rect.top > spaceBelow;
      const maxHeight = Math.min(240, openUp ? rect.top - 12 : spaceBelow - 12);

      setMenuStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        zIndex: 80,
        maxHeight,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + 8 }
          : { top: rect.bottom + 8 }),
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      const inTrigger = rootRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inTrigger && !inMenu) setOpen(false);
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const emitChange = (nextValue) => {
    if (value === undefined) setInternalValue(nextValue);
    if (onChange) {
      onChange({
        target: { name: name || '', value: nextValue },
        currentTarget: { name: name || '', value: nextValue },
      });
    }
  };

  const selectOption = (option) => {
    if (option.disabled) return;
    emitChange(option.value);
    setOpen(false);
    onBlur?.({ target: { name: name || '', value: option.value } });
  };

  const triggerClass = isSm
    ? `${fieldClass(error)} !px-3 !py-2 !text-sm flex items-center justify-between gap-2 text-left`
    : `${fieldClass(error)} flex items-center justify-between gap-3 text-left`;

  const menu = open
    ? createPortal(
        <ul
          ref={menuRef}
          role="listbox"
          aria-labelledby={inputId}
          style={menuStyle}
          className="overflow-auto rounded-[1.35rem] border border-[#e5e1d8] bg-white p-1.5 shadow-[0_24px_50px_-24px_rgba(45,74,62,0.5)]"
        >
          {resolvedOptions.length === 0 && (
            <li className="px-3.5 py-3 text-sm text-ink-soft">No options available</li>
          )}
          {resolvedOptions.map((option) => {
            const isSelected = String(option.value) === String(currentValue);
            return (
              <li key={`${String(option.value)}-${option.label}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={option.disabled}
                  onClick={() => selectOption(option)}
                  className={`flex w-full items-center justify-between rounded-[1rem] px-3.5 py-2.5 text-left text-sm transition ${
                    isSelected
                      ? 'bg-sage text-white'
                      : 'text-ink hover:bg-sage-mist/70'
                  } ${option.disabled ? 'cursor-not-allowed opacity-40' : ''}`}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <span className="text-xs font-semibold opacity-90" aria-hidden>
                      ✓
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>,
        document.body
      )
    : null;

  return (
    <div className={`block space-y-2 ${className}`} ref={rootRef}>
      {label && (
        <label htmlFor={inputId} className="label-caps text-ink/70">
          {label}
        </label>
      )}

      <input ref={ref} type="hidden" name={name} value={currentValue ?? ''} readOnly />

      <div className="relative">
        <button
          id={inputId}
          ref={buttonRef}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => !disabled && setOpen((v) => !v)}
          className={`${triggerClass} ${
            open ? 'border-sage bg-white ring-[3px] ring-sage/10' : ''
          } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
        >
          <span className={`truncate ${selected ? 'text-ink' : 'text-ink-soft/70'}`}>
            {selected?.label ?? placeholder}
          </span>
          <span
            className={`grid shrink-0 place-items-center rounded-full bg-sage-mist text-sage transition duration-300 ${
              isSm ? 'h-6 w-6' : 'h-7 w-7'
            } ${open ? 'rotate-180' : ''}`}
            aria-hidden
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 4.5L6 8L9.5 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
        {menu}
      </div>

      {error && <span className="pl-1 text-xs text-danger">{error}</span>}
    </div>
  );
});
