import { X, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useLanguage } from "@/lib/language-context"
import { FilterOption } from "./filter-sidebar"

interface MobileFilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  statusFilter: string[]
  setStatusFilter: (filters: string[]) => void
  emotionalFilter: string[]
  setEmotionalFilter: (filters: string[]) => void
  groupTypeFilter: string[]
  setGroupTypeFilter: (filters: string[]) => void
  timeFilter: string[]
  setTimeFilter: (filters: string[]) => void
}

export function MobileFilterSheet({
  open,
  onOpenChange,
  statusFilter,
  setStatusFilter,
  emotionalFilter,
  setEmotionalFilter,
  groupTypeFilter,
  setGroupTypeFilter,
  timeFilter,
  setTimeFilter,
}: MobileFilterSheetProps) {
  const { t, direction } = useLanguage()

  const toggleFilter = (
    filter: string,
    current: string[],
    setter: (filters: string[]) => void
  ) => {
    if (current.includes(filter)) {
      setter(current.filter((f) => f !== filter))
    } else {
      setter([...current, filter])
    }
  }

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm lg:hidden"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />

      {/* Sheet Panel - positioned based on direction */}
      <div
        className={`fixed inset-y-0 z-50 flex w-80 max-w-[85vw] flex-col border-white/40 bg-white/90 backdrop-blur-xl transition-transform duration-300 ease-out lg:hidden ${
          direction === "rtl"
            ? "right-0 border-l animate-in slide-in-from-right"
            : "left-0 border-r animate-in slide-in-from-left"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/40 p-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-foreground">
              {t("filter.title")}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label={t("mobile.closeFilters")}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Filter Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Group Status Filter */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t("filter.groupStatus")}
            </h3>
            <div className="space-y-2">
              <FilterOption
                label={t("filter.active")}
                color="green"
                active={statusFilter.includes("active")}
                onClick={() =>
                  toggleFilter("active", statusFilter, setStatusFilter)
                }
              />
              <FilterOption
                label={t("filter.attention")}
                color="yellow"
                active={statusFilter.includes("attention")}
                onClick={() =>
                  toggleFilter("attention", statusFilter, setStatusFilter)
                }
              />
              <FilterOption
                label={t("filter.critical")}
                color="red"
                active={statusFilter.includes("critical")}
                onClick={() =>
                  toggleFilter("critical", statusFilter, setStatusFilter)
                }
              />
            </div>
          </div>

          {/* Emotional Status Filter */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t("filter.emotionalStatus")}
            </h3>
            <div className="space-y-2">
              <FilterOption
                label={t("filter.positive")}
                color="green"
                active={emotionalFilter.includes("positive")}
                onClick={() =>
                  toggleFilter("positive", emotionalFilter, setEmotionalFilter)
                }
              />
              <FilterOption
                label={t("filter.neutral")}
                color="yellow"
                active={emotionalFilter.includes("neutral")}
                onClick={() =>
                  toggleFilter("neutral", emotionalFilter, setEmotionalFilter)
                }
              />
              <FilterOption
                label={t("filter.negative")}
                color="red"
                active={emotionalFilter.includes("negative")}
                onClick={() =>
                  toggleFilter("negative", emotionalFilter, setEmotionalFilter)
                }
              />
            </div>
          </div>

          {/* Time Range Filter */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t("filter.timeRange")}
            </h3>
            <div className="space-y-2">
              <CheckboxFilterOption
                label={t("filter.startedLastHour")}
                checked={timeFilter.includes("startedLastHour")}
                onCheckedChange={() =>
                  toggleFilter("startedLastHour", timeFilter, setTimeFilter)
                }
              />
              <CheckboxFilterOption
                label={t("filter.endingNext30")}
                checked={timeFilter.includes("endingNext30")}
                onCheckedChange={() =>
                  toggleFilter("endingNext30", timeFilter, setTimeFilter)
                }
              />
            </div>
          </div>

          {/* Group Type Filter */}
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              {t("filter.groupType")}
            </h3>
            <div className="space-y-2">
              <CheckboxFilterOption
                label={t("filter.trauma")}
                checked={groupTypeFilter.includes("trauma")}
                onCheckedChange={() =>
                  toggleFilter("trauma", groupTypeFilter, setGroupTypeFilter)
                }
              />
              <CheckboxFilterOption
                label={t("filter.anxiety")}
                checked={groupTypeFilter.includes("anxiety")}
                onCheckedChange={() =>
                  toggleFilter("anxiety", groupTypeFilter, setGroupTypeFilter)
                }
              />
              <CheckboxFilterOption
                label={t("filter.support")}
                checked={groupTypeFilter.includes("support")}
                onCheckedChange={() =>
                  toggleFilter("support", groupTypeFilter, setGroupTypeFilter)
                }
              />
              <CheckboxFilterOption
                label={t("filter.couples")}
                checked={groupTypeFilter.includes("couples")}
                onCheckedChange={() =>
                  toggleFilter("couples", groupTypeFilter, setGroupTypeFilter)
                }
              />
              <CheckboxFilterOption
                label={t("filter.youth")}
                checked={groupTypeFilter.includes("youth")}
                onCheckedChange={() =>
                  toggleFilter("youth", groupTypeFilter, setGroupTypeFilter)
                }
              />
            </div>
          </div>
        </div>

        {/* Apply Button */}
        <div className="border-t border-white/40 p-4">
          <Button
            className="w-full bg-gradient-to-r from-teal-400 to-blue-500 text-white hover:from-teal-500 hover:to-blue-600"
            onClick={() => onOpenChange(false)}
          >
            {t("mobile.applyFilters")}
          </Button>
        </div>
      </div>
    </>
  )
}

interface CheckboxFilterOptionProps {
  label: string
  checked: boolean
  onCheckedChange: () => void
}

function CheckboxFilterOption({
  label,
  checked,
  onCheckedChange,
}: CheckboxFilterOptionProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/40 hover:text-foreground">
      <Checkbox
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="border-muted-foreground/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
      />
      <span className="truncate">{label}</span>
    </label>
  )
}
