"use client"

import { Headphones, UserPlus, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"

interface GroupActionsProps {
  groupId: string
}

export function GroupActions({ groupId }: GroupActionsProps) {
  const { t, direction } = useLanguage()

  // Icon margin class based on text direction
  const iconMargin = direction === "rtl" ? "ml-2" : "mr-2"

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/30 pt-3 sm:mt-4 sm:gap-3 sm:pt-4">
      <Button
        variant="default"
        size="sm"
        className="bg-gradient-to-r from-teal-400 to-blue-500 text-white hover:from-teal-500 hover:to-blue-600 sm:size-default"
        onClick={() => console.log("Listen to group:", groupId)}
      >
        <Headphones className={`h-4 w-4 ${iconMargin}`} />
        {t("actions.listen")}
      </Button>

      <Button
        variant="secondary"
        size="sm"
        className="border border-white/40 bg-white/40 text-foreground backdrop-blur-sm hover:bg-white/60 sm:size-default"
        onClick={() => console.log("Join group:", groupId)}
      >
        <UserPlus className={`h-4 w-4 ${iconMargin}`} />
        {t("actions.join")}
      </Button>

      <Button
        variant="secondary"
        size="sm"
        className="border border-white/40 bg-white/40 text-foreground backdrop-blur-sm hover:bg-white/60 sm:size-default"
        onClick={() => console.log("View transcript:", groupId)}
      >
        <FileText className={`h-4 w-4 ${iconMargin}`} />
        {t("actions.transcript")}
      </Button>
    </div>
  )
}
