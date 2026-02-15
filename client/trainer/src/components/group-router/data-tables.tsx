"use client"
import { Database } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface DataTablesProps { t: Record<string, string>; routerId: string; date: string; therapistName: string; riskLevel: number; topics: Array<{ id: string; title: string }>; keywords: string[] }

export function DataTables({ t, routerId, date, therapistName, riskLevel, topics, keywords }: DataTablesProps) {
  return (
    <section className="m-card rounded-3xl p-6">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-[#4CB8C4]/15 to-[#3B82F6]/15">
          <Database className="h-4.5 w-4.5 text-[#4CB8C4]" />
        </div>
        <h2 className="text-xl font-extrabold text-foreground">{t.dataTables}</h2>
        <Badge className="bg-gradient-to-r from-[#4CB8C4]/10 to-[#3B82F6]/10 text-[#4CB8C4] border-[#4CB8C4]/20 text-xs font-bold px-2.5 py-1 rounded-full">Backend</Badge>
      </div>

      <Tabs defaultValue="headers" className="w-full">
        <TabsList className="w-full justify-start flex-wrap h-auto gap-1.5 p-1.5 rounded-xl border border-white/40" style={{ background: "rgba(255,255,255,0.35)", backdropFilter: "blur(12px)" }}>
          {["headers","topics","links","keywords"].map((val) => (
            <TabsTrigger key={val} value={val} className="text-sm rounded-lg px-4 py-1.5 font-bold data-[state=active]:bg-white data-[state=active]:text-[#4CB8C4] data-[state=active]:shadow-sm transition-all">
              {t[val === "headers" ? "tableHeaders" : val === "topics" ? "tableTopics" : val === "links" ? "tableLinks" : "tableKeywords"]}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="headers">
          <div className="rounded-xl border border-[hsl(150,10%,90%)] overflow-hidden mt-3">
            <Table>
              <TableHeader>
                <TableRow className="bg-[hsl(150,15%,97%)] border-b border-[hsl(150,10%,90%)]">
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colRouterId}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colDate}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colTherapistCode}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colTherapistName}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colRiskLevel}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-[hsl(150,10%,98%)]">
                  <TableCell className="text-sm px-3 py-2.5 font-mono text-[#4CB8C4] font-bold">{routerId}</TableCell>
                  <TableCell className="text-sm px-3 py-2.5 text-foreground">{date}</TableCell>
                  <TableCell className="text-sm px-3 py-2.5 font-mono text-foreground">TH-001</TableCell>
                  <TableCell className="text-sm px-3 py-2.5 text-foreground">{therapistName}</TableCell>
                  <TableCell className="text-sm px-3 py-2.5">
                    <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 font-bold border ${riskLevel <= 2 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : riskLevel <= 3 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-red-50 text-red-700 border-red-200"}`}>{riskLevel}</Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="topics">
          <div className="rounded-xl border border-[hsl(150,10%,90%)] overflow-hidden mt-3">
            <Table>
              <TableHeader>
                <TableRow className="bg-[hsl(150,15%,97%)] border-b border-[hsl(150,10%,90%)]">
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colTopicId}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colTopicName}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colSegmentRole}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colTimeAllocation}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colPresentationText}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topics.length > 0 ? topics.map((topic, index) => (
                  <TableRow key={topic.id} className="hover:bg-[hsl(150,10%,98%)]">
                    <TableCell className="text-sm px-3 py-2.5 font-mono text-[#3B82F6] font-bold">T-{String(index + 1).padStart(3, "0")}</TableCell>
                    <TableCell className="text-sm px-3 py-2.5 text-foreground">{topic.title || "--"}</TableCell>
                    <TableCell className="text-sm px-3 py-2.5">
                      <Badge variant="outline" className="text-xs rounded-full px-2.5 py-0.5 font-bold border bg-[#4CB8C4]/8 text-[#4CB8C4] border-[#4CB8C4]/20">{index === 0 ? "Opening" : index === topics.length - 1 ? "Closing" : "Discussion"}</Badge>
                    </TableCell>
                    <TableCell className="text-sm px-3 py-2.5 text-foreground font-semibold">{10 + index * 5}</TableCell>
                    <TableCell className="text-sm px-3 py-2.5 text-muted-foreground max-w-[160px] truncate">--</TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={5} className="text-sm text-center text-muted-foreground py-8">{t.noData}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="links">
          <div className="rounded-xl border border-[hsl(150,10%,90%)] overflow-hidden mt-3">
            <Table>
              <TableHeader>
                <TableRow className="bg-[hsl(150,15%,97%)] border-b border-[hsl(150,10%,90%)]">
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colLinkedRouterId}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colLinkedTopicId}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topics.length > 0 ? topics.map((topic, index) => (
                  <TableRow key={topic.id} className="hover:bg-[hsl(150,10%,98%)]">
                    <TableCell className="text-sm px-3 py-2.5 font-mono text-[#4CB8C4] font-bold">{routerId}</TableCell>
                    <TableCell className="text-sm px-3 py-2.5 font-mono text-[#3B82F6] font-bold">T-{String(index + 1).padStart(3, "0")}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={2} className="text-sm text-center text-muted-foreground py-8">{t.noData}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="keywords">
          <div className="rounded-xl border border-[hsl(150,10%,90%)] overflow-hidden mt-3">
            <Table>
              <TableHeader>
                <TableRow className="bg-[hsl(150,15%,97%)] border-b border-[hsl(150,10%,90%)]">
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colSequence}</TableHead>
                  <TableHead className="text-xs font-bold h-9 px-3 text-muted-foreground">{t.colKeywordPhrase}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keywords.length > 0 ? keywords.map((kw, index) => (
                  <TableRow key={kw} className="hover:bg-[hsl(150,10%,98%)]">
                    <TableCell className="text-sm px-3 py-2.5 font-mono text-foreground font-bold">{index + 1}</TableCell>
                    <TableCell className="text-sm px-3 py-2.5">
                      <Badge variant="outline" className="bg-red-50 text-destructive border-red-200 text-xs rounded-full px-2.5 py-0.5 font-bold">{kw}</Badge>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={2} className="text-sm text-center text-muted-foreground py-8">{t.noData}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  )
}
