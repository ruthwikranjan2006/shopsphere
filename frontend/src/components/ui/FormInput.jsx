import { cn } from '../../utils/format';

const baseFieldClass =
  'w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#18181B]/10 disabled:bg-[#F4F4F5] disabled:text-[#71717A]';

export function FormInput({
  id,
  label,
  error,
  hint,
  required = false,
  className = '',
  ...props
}) {
  const inputId = id || props.name;
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-[#18181B]">
          {label}
          {required && <span className="ml-0.5 text-[#B91C1C]">*</span>}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={cn(
          baseFieldClass,
          'h-10',
          error && 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/10'
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-[#B91C1C]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#71717A]">{hint}</p>
      ) : null}
    </div>
  );
}

export function SelectInput({
  id,
  label,
  error,
  options = [],
  required = false,
  className = '',
  ...props
}) {
  const selectId = id || props.name;
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-[#18181B]">
          {label}
          {required && <span className="ml-0.5 text-[#B91C1C]">*</span>}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        className={cn(
          baseFieldClass,
          'h-10',
          error && 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/10'
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
    </div>
  );
}

export function TextareaInput({
  id,
  label,
  error,
  required = false,
  rows = 4,
  className = '',
  ...props
}) {
  const areaId = id || props.name;
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={areaId} className="block text-xs font-medium text-[#18181B]">
          {label}
          {required && <span className="ml-0.5 text-[#B91C1C]">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          baseFieldClass,
          'py-2.5',
          error && 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/10'
        )}
        {...props}
      />
      {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
    </div>
  );
}

export function CheckboxInput({ id, label, className = '', ...props }) {
  const checkId = id || props.name;
  return (
    <label htmlFor={checkId} className={cn('inline-flex items-center gap-2.5 text-sm text-[#18181B]', className)}>
      <input
        id={checkId}
        type="checkbox"
        className="h-4 w-4 rounded border-[#D4D4D8] text-[#18181B] focus:ring-[#18181B]"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}

export function RadioGroup({ name, label, options = [], value, onChange, className = '' }) {
  return (
    <fieldset className={cn('space-y-2', className)}>
      {label && <legend className="text-xs font-medium text-[#18181B]">{label}</legend>}
      <div className="space-y-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-[#E4E4E7] bg-white p-3 text-sm transition-colors hover:border-[#D4D4D8]"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={(e) => onChange?.(e.target.value)}
              className="mt-0.5 h-4 w-4 border-[#D4D4D8] text-[#18181B] focus:ring-[#18181B]"
            />
            <div>
              <span className="block font-medium text-[#18181B]">{opt.label}</span>
              {opt.description && (
                <span className="mt-0.5 block text-xs text-[#71717A]">{opt.description}</span>
              )}
            </div>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default FormInput;
