import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Heart, Frown, Flame } from "lucide-react"

interface DistressSelectorProps {
  isRTL: boolean
  language: string
  selectedDistress: string
  onDistressChange: (value: string) => void
}

const distressTypes = [
  { value: "anxiety", label: { en: "Anxiety", he: "חרדה", ar: "قلق", de: "Angst", fr: "Anxiété", it: "Ansia" }, icon: AlertCircle },
  { value: "sadness", label: { en: "Sadness", he: "עצב", ar: "حزن", de: "Traurigkeit", fr: "Tristesse", it: "Tristezza" }, icon: Frown },
  { value: "anger", label: { en: "Anger", he: "כעס", ar: "غضب", de: "Wut", fr: "Colère", it: "Rabbia" }, icon: Flame },
]

const translations: Record<string, { title: string; placeholder: string }> = {
  he: { title: "בחר סוג מצוקה", placeholder: "בחר סוג מצוקה..." },
  en: { title: "Select Distress Type", placeholder: "Select distress type..." },
  ar: { title: "اختر نوع الضيق", placeholder: "اختر نوع الضيق..." },
  de: { title: "Art der Belastung auswählen", placeholder: "Art der Belastung auswählen..." },
  fr: { title: "Sélectionner le type de détresse", placeholder: "Sélectionner le type de détresse..." },
  it: { title: "Seleziona tipo di disagio", placeholder: "Seleziona tipo di disagio..." },
}

export function DistressSelector({
  isRTL,
  language,
  selectedDistress,
  onDistressChange,
}: DistressSelectorProps) {
  const t = translations[language] || translations.en
  const getLabel = (labels: Record<string, string>) => labels[language] || labels.en

  return (
    <Card className="border-0 bg-white shadow-md rounded-2xl overflow-hidden">
      <CardHeader className="py-3 px-4 bg-gradient-to-r from-[#E8F5F3] to-white border-b border-gray-50">
        <CardTitle className="text-xl font-bold flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2DA3A8] to-[#5BB8B8] flex items-center justify-center shadow-lg">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <span className="text-[#2DA3A8]">
            {t.title}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <Select value={selectedDistress} onValueChange={onDistressChange}>
          <SelectTrigger className="w-full bg-white border-gray-200 rounded-xl h-14 focus:ring-[#2DA3A8]/30 text-lg font-semibold shadow-sm">
            <SelectValue placeholder={t.placeholder} />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-gray-200 p-1 shadow-lg">
            {distressTypes.map((type) => (
              <SelectItem 
                key={type.value} 
                value={type.value}
                className="rounded-lg focus:bg-[#E8F5F3] text-lg py-3.5"
              >
                <div className="flex items-center gap-3">
                  <type.icon className="w-6 h-6 text-[#2DA3A8]" />
                  <span className="font-semibold">{getLabel(type.label)}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  )
}
