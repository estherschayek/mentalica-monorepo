import { Filter } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { useLanguage } from "@/lib/language-context"

interface FilterSidebarProps {
  statusFilter: string[]
  setStatusFilter: (filters: string[]) => void
  emotionalFilter: string[]
  setEmotionalFilter: (filters: string[]) => void
  groupTypeFilter: string[]
  setGroupTypeFilter: (filters: string[]) => void
  timeFilter: string[]
  setTimeFilter: (filters: string[]) => void
}

export function FilterSidebar({
  statusFilter,
  setStatusFilter,
  emotionalFilter,
  setEmotionalFilter,
  groupTypeFilter,
  setGroupTypeFilter,
  timeFilter,
  setTimeFilter,
}: FilterSidebarProps) {
  const { t } = useLanguage()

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

  return (
    <aside className="w-full lg:w-64 lg:shrink-0">
      <div className="rounded-2xl border border-white/40 bg-white/40 p-4 backdrop-blur-xl lg:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-foreground">{t("filter.title")}</h2>
        </div>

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
    </aside>
  )
}

interface FilterOptionProps {
  label: string
  color: "green" | "yellow" | "red"
  active: boolean
  onClick: () => void
}

export function FilterOption({
  label,
  color,
  active,
  onClick,
}: FilterOptionProps) {
  const dotColors = {
    green: "bg-status-green",
    yellow: "bg-status-yellow",
    red: "bg-status-red",
  }

  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-white/60 text-foreground"
          : "text-muted-foreground hover:bg-white/40 hover:text-foreground"
      }`}
    >
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColors[color]}`} />
      <span className="truncate">{label}</span>
    </button>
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
