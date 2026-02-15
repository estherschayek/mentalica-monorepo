"use client"
import React, { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Link2, Plus, Trash2 } from "lucide-react"

interface LinkEntry { id: string; routerId: string; topicId: string }
interface LinksTableProps { t: Record<string, string>; routerId: string }

export function LinksTable({ t, routerId }: LinksTableProps) {
  const [links, setLinks] = useState<LinkEntry[]>([
    { id: "link-1", routerId, topicId: "T-001" },
    { id: "link-2", routerId, topicId: "T-002" },
    { id: "link-3", routerId, topicId: "T-003" },
  ])
  const addLink = () => { setLinks([...links, { id: crypto.randomUUID(), routerId, topicId: `T-${String(links.length + 1).padStart(3, "0")}` }]) }
  const updateLink = (id: string, field: "routerId" | "topicId", value: string) => { setLinks(links.map((l) => l.id === id ? { ...l, [field]: value } : l)) }
  const removeLink = (id: string) => { setLinks(links.filter((l) => l.id !== id)) }

  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-[#4CB8C4]/10">
            <Link2 className="h-4.5 w-4.5 text-[#4CB8C4]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-foreground">{t.tableLinks}</h2>
              <Badge className="bg-gradient-to-r from-[#4CB8C4]/10 to-[#3B82F6]/10 text-[#4CB8C4] border-[#4CB8C4]/20 text-xs font-bold px-2.5 py-1 rounded-full">{t.dtTableTag?.replace("2", "3") || "Table 3"}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{t.linksTableDesc || "Link router headers to specific discussion topics"}</p>
          </div>
        </div>
        <Button type="button" onClick={addLink} className="h-9 text-sm rounded-xl m-btn-cta px-4 font-bold">
          <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" />{t.addLink || "Add Link"}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {links.map((link, index) => (
          <div key={link.id} className="flex items-center gap-3 m-subcard rounded-xl bg-gradient-to-br from-[#4CB8C4]/[0.05] to-transparent p-3 group hover:border-[#4CB8C4]/25 transition-all">
            <div className="flex items-center justify-center h-7 w-7 rounded-lg bg-[#4CB8C4]/10 shrink-0">
              <span className="text-xs font-bold text-[#4CB8C4]">{index + 1}</span>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <Label className="text-base font-bold text-muted-foreground">{t.colLinkedRouterId}</Label>
                <Input value={link.routerId} onChange={(e) => updateLink(link.id, "routerId", e.target.value)} className="m-input font-mono" />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-base font-bold text-muted-foreground">{t.colLinkedTopicId}</Label>
                <Input value={link.topicId} onChange={(e) => updateLink(link.id, "topicId", e.target.value)} className="m-input font-mono" />
              </div>
            </div>
            <Button type="button" size="sm" variant="ghost" onClick={() => removeLink(link.id)} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0" aria-label={t.removeTopic}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
        {links.length === 0 && (
          <div className="text-center py-8 text-muted-foreground rounded-xl border border-dashed border-[hsl(150,10%,88%)]">
            <Link2 className="h-8 w-8 mx-auto mb-2 opacity-15" />
            <p className="text-sm font-semibold">{t.noData}</p>
          </div>
        )}
      </div>

      {links.length > 0 && (
        <div className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#4CB8C4]/5 to-[#3B82F6]/5 border border-[#4CB8C4]/10">
          <span className="text-sm text-muted-foreground font-bold">Total: <span className="text-[#4CB8C4] font-extrabold">{links.length}</span> {t.tableLinks?.toLowerCase()}</span>
        </div>
      )}
    </section>
  )
}
