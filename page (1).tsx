'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FilePlus, Eye, BarChart2, Building2 } from 'lucide-react'

const tabs = [
  { href: '/dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard },
  { href: '/report', label: 'รายงานงานวันนี้', icon: FilePlus },
  { href: '/review', label: 'ตรวจสอบรายงาน', icon: Eye },
  { href: '/kpi', label: 'KPI รายบุคคล', icon: BarChart2 },
]

export default function Navbar() {
  const path = usePathname()
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-2 font-semibold text-blue-700">
            <Building2 size={20} />
            <span className="hidden sm:block">ระบบติดตาม Work From Anywhere</span>
            <span className="sm:hidden">WFA Monitor</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">สก</div>
            <span className="hidden sm:block">สมศักดิ์ กาญจนา</span>
          </div>
        </div>
        <nav className="flex gap-0 -mb-px overflow-x-auto">
          {tabs.map(tab => {
            const active = path === tab.href
            const Icon = tab.icon
            return (
              <Link key={tab.href} href={tab.href}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? 'border-blue-600 text-blue-600 font-medium'
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                }`}>
                <Icon size={15} />
                {tab.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
