import { useTenant } from '../../hooks/useTenant'

export function Header() {
  const tenant = useTenant()

  return (
    <header className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 bg-white">
      <img src={`${import.meta.env.BASE_URL}${tenant.logo.replace(/^\//, '')}`} alt={tenant.companyName} className="h-10 w-auto" />
      {/* <h1 className="text-xl font-semibold text-gray-900">{tenant.companyName}</h1> */}
    </header>
  )
}
