import { cn } from "@/lib/utils"
import {
  Users,
  Settings,
  LayoutDashboard,
  MessageSquare,
  Calendar,
  FileText,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface SidebarProps {
  isRTL: boolean
  language: string
}

const menuItems = [
  { icon: LayoutDashboard, label: { en: "Dashboard", he: "לוח בקרה", ar: "لوحة القيادة", de: "Dashboard", fr: "Tableau de bord", it: "Cruscotto" }, active: true },
  { icon: Users, label: { en: "Therapists", he: "מטפלים", ar: "المعالجون", de: "Therapeuten", fr: "Thérapeutes", it: "Terapeuti" }, active: false },
  { icon: Calendar, label: { en: "Schedule", he: "לוח זמנים", ar: "الجدول", de: "Zeitplan", fr: "Horaire", it: "Programma" }, active: false },
  { icon: MessageSquare, label: { en: "Sessions", he: "פגישות", ar: "الجلسات", de: "Sitzungen", fr: "Séances", it: "Sessioni" }, active: false },
  { icon: FileText, label: { en: "Reports", he: "דוחות", ar: "التقارير", de: "Berichte", fr: "Rapports", it: "Rapporti" }, active: false },
  { icon: Settings, label: { en: "Settings", he: "הגדרות", ar: "الإعدادات", de: "Einstellungen", fr: "Paramètres", it: "Impostazioni" }, active: false },
]

const platformLabel: Record<string, string> = {
  en: "Advanced Therapy Platform",
  he: "פלטפורמת הטיפול המתקדמת",
  ar: "منصة العلاج المتقدمة",
  de: "Fortschrittliche Therapieplattform",
  fr: "Plateforme de thérapie avancée",
  it: "Piattaforma di terapia avanzata",
}

export function Sidebar({ isRTL, language }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  const getLabel = (labels: Record<string, string>) => labels[language] || labels.en

  return (
    <aside
      className={cn(
        "h-screen bg-white border-e border-gray-100 flex flex-col transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-3 flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2DA3A8] via-[#7BC6CC] to-[#9B8ADE] flex items-center justify-center flex-shrink-0 shadow-lg">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="font-extrabold text-2xl bg-gradient-to-r from-[#2DA3A8] via-[#9B8ADE] to-[#E879A9] bg-clip-text text-transparent">
              Mentalica
            </h1>
            <p className="text-base text-gray-500 truncate font-medium">
              {getLabel(platformLabel)}
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2 py-1 space-y-0.5">
        {menuItems.map((item) => (
          <Button
            key={item.label.en}
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 h-11 rounded-xl transition-all text-lg font-semibold",
              item.active 
                ? "bg-gradient-to-r from-[#E8F5F3] to-[#F0E6FA] text-[#2DA3A8] shadow-sm" 
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              collapsed && "justify-center px-3"
            )}
          >
            <item.icon className={cn(
              "w-5 h-5 flex-shrink-0",
              item.active && "text-[#2DA3A8]"
            )} />
            {!collapsed && (
              <span className="truncate">{getLabel(item.label)}</span>
            )}
          </Button>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl h-10"
        >
          {collapsed ? (
            isRTL ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />
          ) : (
            isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />
          )}
        </Button>
      </div>
    </aside>
  )
}
