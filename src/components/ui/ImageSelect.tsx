interface ImageSelectOption {
  id: string
  label: string
  image?: string
}

interface ImageSelectProps {
  label: string
  options: ImageSelectOption[]
  value: string
  onChange: (value: string) => void
  error?: string
}

function PlaceholderIcon() {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <rect width="120" height="120" rx="8" fill="#F3F0EA" />
      <rect x="30" y="35" width="60" height="50" rx="4" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="4 3" fill="none" />
      <circle cx="48" cy="52" r="6" stroke="#D1D5DB" strokeWidth="1.5" fill="none" />
      <polyline points="35,75 50,60 65,70 75,58 90,75" stroke="#D1D5DB" strokeWidth="1.5" fill="none" />
    </svg>
  )
}

export function ImageSelect({ label, options, value, onChange, error }: ImageSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {options.map((opt) => {
          const selected = value === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer
                ${selected
                  ? 'border-[var(--tenant-primary,#2563eb)] bg-[var(--tenant-primary,#2563eb)]/5 ring-2 ring-[var(--tenant-primary,#2563eb)]/20'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }`}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden flex-shrink-0">
                {opt.image ? (
                  <img src={opt.image} alt={opt.label} className="w-full h-full object-cover" />
                ) : (
                  <PlaceholderIcon />
                )}
              </div>
              <span className={`text-xs sm:text-sm text-center font-medium leading-tight
                ${selected ? 'text-[var(--tenant-primary,#2563eb)]' : 'text-gray-700'}`}>
                {opt.label}
              </span>
            </button>
          )
        })}
      </div>
      {error && <span className="text-sm text-red-500">{error}</span>}
    </div>
  )
}
