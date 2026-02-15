import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConversationTreeProps {
  isRTL: boolean
  language: string
  distressType: string
}

interface ChatMessage {
  id: string
  text: string
  textHe: string
  isBot: boolean
  time: string
}

const conversationData: Record<string, ChatMessage[]> = {
  anxiety: [
    { id: "1", text: "How are you feeling today?", textHe: "איך אתה מרגיש היום?", isBot: true, time: "10:00" },
    { id: "2", text: "I'm feeling anxious", textHe: "אני מרגיש חרדה", isBot: false, time: "10:01" },
    { id: "3", text: "I understand. Are you experiencing physical symptoms?", textHe: "אני מבין. האם אתה חווה תסמינים גופניים?", isBot: true, time: "10:01" },
    { id: "4", text: "Yes, my heart is racing", textHe: "כן, הלב שלי פועם מהר", isBot: false, time: "10:02" },
    { id: "5", text: "Let's try a breathing exercise together", textHe: "בוא ננסה תרגיל נשימה ביחד", isBot: true, time: "10:02" },
    { id: "6", text: "Okay, I'm ready", textHe: "בסדר, אני מוכן", isBot: false, time: "10:03" },
    { id: "7", text: "Great! Breathe in for 4 seconds...", textHe: "מצוין! נשום פנימה למשך 4 שניות...", isBot: true, time: "10:03" },
  ],
  sadness: [
    { id: "1", text: "How are you feeling today?", textHe: "איך אתה מרגיש היום?", isBot: true, time: "10:00" },
    { id: "2", text: "I'm feeling sad", textHe: "אני מרגיש עצוב", isBot: false, time: "10:01" },
    { id: "3", text: "I'm here for you. How long have you been feeling this way?", textHe: "אני כאן בשבילך. כמה זמן אתה מרגיש ככה?", isBot: true, time: "10:01" },
    { id: "4", text: "A few days now", textHe: "כמה ימים כבר", isBot: false, time: "10:02" },
    { id: "5", text: "Would you like to talk about what's troubling you?", textHe: "האם תרצה לדבר על מה שמטריד אותך?", isBot: true, time: "10:02" },
    { id: "6", text: "Yes, I think that would help", textHe: "כן, אני חושב שזה יעזור", isBot: false, time: "10:03" },
  ],
  anger: [
    { id: "1", text: "How are you feeling today?", textHe: "איך אתה מרגיש היום?", isBot: true, time: "10:00" },
    { id: "2", text: "I'm feeling angry", textHe: "אני מרגיש כעס", isBot: false, time: "10:01" },
    { id: "3", text: "I hear you. What triggered this feeling?", textHe: "אני שומע אותך. מה גרם להרגשה הזו?", isBot: true, time: "10:01" },
    { id: "4", text: "Someone was unfair to me", textHe: "מישהו נהג בי בצורה לא הוגנת", isBot: false, time: "10:02" },
    { id: "5", text: "That sounds frustrating. Let's work on healthy ways to express this", textHe: "זה נשמע מתסכל. בוא נעבוד על דרכים בריאות לבטא את זה", isBot: true, time: "10:02" },
  ],
}

const translations: Record<string, { title: string }> = {
  he: { title: "צ'אט טיפולי" },
  en: { title: "Therapeutic Chat" },
  ar: { title: "محادثة علاجية" },
  de: { title: "Therapeutischer Chat" },
  fr: { title: "Chat thérapeutique" },
  it: { title: "Chat terapeutica" },
}

export function ConversationTree({ isRTL, language, distressType }: ConversationTreeProps) {
  const messages = conversationData[distressType] || conversationData.anxiety
  const t = translations[language] || translations.en

  return (
    <Card className="border-0 bg-white shadow-md rounded-2xl overflow-hidden">
      <CardHeader className="py-3 px-4 bg-gradient-to-r from-[#E8F5F3] to-white border-b border-gray-50">
        <CardTitle className="text-xl font-bold flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#25D366] to-[#128C7E] flex items-center justify-center shadow-lg">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <span className="text-[#128C7E]">
            {t.title}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* WhatsApp-style chat container */}
        <div 
          className="min-h-[350px] p-3 space-y-2"
          style={{ 
            backgroundColor: '#ECE5DD',
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fillRule=\'evenodd\'%3E%3Cg fill=\'%23d4cfc7\' fillOpacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
          }}
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex",
                message.isBot 
                  ? (isRTL ? "justify-end" : "justify-start") 
                  : (isRTL ? "justify-start" : "justify-end")
              )}
            >
              <div
                className={cn(
                  "max-w-[75%] px-4 py-2.5 rounded-2xl text-lg relative shadow-sm",
                  message.isBot
                    ? cn(
                        "bg-white text-gray-800",
                        isRTL ? "rounded-tr-sm" : "rounded-tl-sm"
                      )
                    : cn(
                        "bg-[#DCF8C6] text-gray-800",
                        isRTL ? "rounded-tl-sm" : "rounded-tr-sm"
                      )
                )}
              >
                <p className="leading-relaxed font-semibold">
                  {isRTL ? message.textHe : message.text}
                </p>
                <div className="flex items-center justify-end gap-1 mt-0.5">
                  <span className="text-sm text-gray-500 font-medium">
                    {message.time}
                  </span>
                  {!message.isBot && (
                    <svg className="w-4 h-4 text-[#53BDEB]" viewBox="0 0 16 11" fill="currentColor">
                      <path d="M11.071.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-2.405-2.272a.463.463 0 0 0-.349-.133.571.571 0 0 0-.39.178.544.544 0 0 0 .006.789l2.82 2.666a.456.456 0 0 0 .349.133c.173 0 .296-.057.39-.178l6.571-8.102a.482.482 0 0 0-.117-.793z" />
                      <path d="M14.613.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-1.378-1.302a.534.534 0 0 0 .003.79l1.416 1.337a.456.456 0 0 0 .349.133c.173 0 .296-.057.39-.178l6.571-8.102a.482.482 0 0 0-.117-.793.457.457 0 0 0-.359.403z" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
