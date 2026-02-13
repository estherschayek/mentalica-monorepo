import { useState } from "react"
import { LanguageProvider } from "@/lib/language-context"
import { TopBar } from "@/components/top-bar"
import { StatusStrip } from "@/components/status-strip"
import { FilterSidebar } from "@/components/filter-sidebar"
import { AlertsSection } from "@/components/alerts-section"
import { GroupList } from "@/components/group-list"
import { MobileFilterSheet } from "@/components/mobile-filter-sheet"
import { BackgroundBlobs } from "@/components/background-blobs"

const FacilitatorControlCenter = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchBy, setSearchBy] = useState("groupName")
  const [statusFilter, setStatusFilter] = useState([])
  const [emotionalFilter, setEmotionalFilter] = useState([])
  const [groupTypeFilter, setGroupTypeFilter] = useState([])
  const [timeFilter, setTimeFilter] = useState([])
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  return (
    <LanguageProvider>
      <div className="min-h-screen">
        <BackgroundBlobs />
        <TopBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchBy={searchBy}
          setSearchBy={setSearchBy}
          onOpenMobileFilter={() => setMobileFiltersOpen(true)}
        />
        <StatusStrip />

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pb-8 lg:flex-row lg:items-start lg:gap-6">
          <FilterSidebar
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            emotionalFilter={emotionalFilter}
            setEmotionalFilter={setEmotionalFilter}
            groupTypeFilter={groupTypeFilter}
            setGroupTypeFilter={setGroupTypeFilter}
            timeFilter={timeFilter}
            setTimeFilter={setTimeFilter}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <AlertsSection />
            <GroupList
              searchQuery={searchQuery}
              searchBy={searchBy}
              statusFilter={statusFilter}
              emotionalFilter={emotionalFilter}
              groupTypeFilter={groupTypeFilter}
              timeFilter={timeFilter}
            />
          </div>
        </div>

        <MobileFilterSheet
          open={mobileFiltersOpen}
          onOpenChange={setMobileFiltersOpen}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          emotionalFilter={emotionalFilter}
          setEmotionalFilter={setEmotionalFilter}
          groupTypeFilter={groupTypeFilter}
          setGroupTypeFilter={setGroupTypeFilter}
          timeFilter={timeFilter}
          setTimeFilter={setTimeFilter}
        />
      </div>
    </LanguageProvider>
  )
}

export default FacilitatorControlCenter

