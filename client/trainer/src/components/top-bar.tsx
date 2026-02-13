import { useState } from "react"
import { Bell, Search, Menu, Languages, Settings, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLanguage } from "@/lib/language-context"

export type SearchByType = "groupName" | "facilitator" | "participant"

interface TopBarProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  searchBy: SearchByType
  setSearchBy: (type: SearchByType) => void
  onOpenMobileFilter: () => void
}

export function TopBar({
  searchQuery,
  setSearchQuery,
  searchBy,
  setSearchBy,
  onOpenMobileFilter,
}: TopBarProps) {
  const { t, toggleLanguage, language, direction } = useLanguage()
  const [status, setStatus] = useState<"online" | "busy" | "away">("online")

  const statusColors = {
    online: "bg-status-green",
    busy: "bg-status-yellow",
    away: "bg-status-red",
  }

  const statusLabels = {
    online: t("topBar.online"),
    busy: t("topBar.busy"),
    away: t("topBar.away"),
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/40 bg-white/40 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between gap-3 px-4 md:h-16 md:px-6">
        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 lg:hidden"
          onClick={onOpenMobileFilter}
          aria-label={t("mobile.openFilters")}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Logo & Title */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400 to-blue-500 md:h-10 md:w-10 md:rounded-xl">
            <span className="text-sm font-bold text-white md:text-lg">M</span>
          </div>
          <h1 className="hidden text-lg font-semibold text-foreground sm:block md:text-xl">
            {t("topBar.title")}
          </h1>
        </div>

        {/* Search Bar with Search By Filter - Responsive */}
        <div className="relative mx-2 flex flex-1 max-w-xs items-center gap-1 sm:mx-4 sm:max-w-sm md:mx-8 md:max-w-lg lg:gap-2">
          {/* Search By Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="hidden h-9 shrink-0 gap-1 border border-white/40 bg-white/50 px-2 backdrop-blur-sm hover:bg-white/60 sm:flex md:h-10 md:px-3"
              >
                <span className="text-xs text-muted-foreground md:text-sm">
                  {t("search.searchBy")}:
                </span>
                <span className="text-xs font-medium md:text-sm">
                  {t(`search.${searchBy}`)}
                </span>
                <ChevronDown className="h-3 w-3 text-muted-foreground md:h-4 md:w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align={direction === "rtl" ? "end" : "start"}
              className="border-white/40 bg-white/90 backdrop-blur-xl"
            >
              <DropdownMenuItem
                onClick={() => setSearchBy("groupName")}
                className="cursor-pointer"
              >
                {t("search.groupName")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setSearchBy("facilitator")}
                className="cursor-pointer"
              >
                {t("search.facilitator")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setSearchBy("participant")}
                className="cursor-pointer"
              >
                {t("search.participant")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground ${
                direction === "rtl" ? "right-3" : "left-3"
              }`}
            />
            <Input
              type="search"
              placeholder={t("topBar.search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`h-9 border-white/40 bg-white/50 backdrop-blur-sm placeholder:text-muted-foreground focus:border-primary focus:bg-white/60 md:h-10 ${
                direction === "rtl" ? "pr-10" : "pl-10"
              }`}
            />
          </div>
        </div>

        {/* Actions Section */}
        <div className="flex items-center gap-1 sm:gap-2 md:gap-4">
          {/* Language Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleLanguage}
            className="shrink-0 rounded-full transition-colors hover:bg-white/50"
            aria-label="Toggle Language"
          >
            <Languages className="h-5 w-5 text-foreground" />
          </Button>

          {/* Settings */}
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 rounded-full transition-colors hover:bg-white/50"
            aria-label={t("topBar.settings")}
          >
            <Settings className="h-5 w-5 text-foreground" />
          </Button>

          {/* Notifications */}
          <button
            className="relative shrink-0 rounded-full p-2 transition-colors hover:bg-white/50"
            aria-label={t("topBar.notifications")}
          >
            <Bell className="h-5 w-5 text-foreground" />
            <span className="absolute -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white ltr:-right-0.5 rtl:-left-0.5">
              3
            </span>
          </button>

          {/* Profile with Status Dropdown - Hidden on small mobile */}
          <div className="hidden items-center gap-2 sm:flex md:gap-3">
            <div className={direction === "rtl" ? "text-left" : "text-right"}>
              <p className="text-sm font-medium text-foreground">
                {language === "he" ? "דנה כהן" : "Dana Cohen"}
              </p>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-80">
                    <span
                      className={`h-2 w-2 rounded-full ${statusColors[status]}`}
                    />
                    <span className="text-xs text-muted-foreground">
                      {statusLabels[status]}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align={direction === "rtl" ? "start" : "end"}
                  className="border-white/40 bg-white/90 backdrop-blur-xl"
                >
                  <DropdownMenuItem
                    onClick={() => setStatus("online")}
                    className="cursor-pointer gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-status-green" />
                    {t("topBar.online")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatus("busy")}
                    className="cursor-pointer gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-status-yellow" />
                    {t("topBar.busy")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatus("away")}
                    className="cursor-pointer gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-status-red" />
                    {t("topBar.away")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Avatar className="h-8 w-8 border-2 border-white/60 md:h-9 md:w-9">
              <AvatarImage
                src="/placeholder-avatar.jpg"
                alt={language === "he" ? "דנה כהן" : "Dana Cohen"}
              />
              <AvatarFallback className="bg-gradient-to-br from-teal-400 to-blue-500 text-sm text-white">
                {language === "he" ? "דכ" : "DC"}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  )
}
