"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, ChevronLeft, CalendarDays, Sparkles } from "lucide-react";

const MONTHS = [
  "يناير", "فبراير", "مارس", "إبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const DAYS = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];

const MOCK_CONTENT: Record<string, { title: string; type: string; time: string }[]> = {
  "2026-5-10": [
    { title: "بوست تعريفي بالمشروع", type: "facebook_post", time: "10:00" },
    { title: "ستوري خلف الكواليس", type: "reel_script", time: "14:00" },
  ],
  "2026-5-12": [
    { title: "عرض نهاية الأسبوع", type: "ad", time: "09:00" },
  ],
  "2026-5-15": [
    { title: "نصائح للمبتدئين", type: "content_ideas", time: "11:00" },
    { title: "فيديو قصير", type: "reel_script", time: "16:00" },
    { title: "كابشن إنستجرام", type: "instagram_caption", time: "18:00" },
  ],
  "2026-5-20": [
    { title: "تقييم ومراجعة", type: "customer_reply", time: "10:00" },
  ],
};

const TYPE_COLORS: Record<string, string> = {
  facebook_post: "bg-blue-100 text-blue-700",
  instagram_caption: "bg-pink-100 text-pink-700",
  reel_script: "bg-purple-100 text-purple-700",
  ad: "bg-amber-100 text-amber-700",
  weekly_plan: "bg-green-100 text-green-700",
  content_ideas: "bg-cyan-100 text-cyan-700",
  customer_reply: "bg-orange-100 text-orange-700",
  product_description: "bg-slate-100 text-slate-700",
};

const TYPE_LABELS: Record<string, string> = {
  facebook_post: "بوست", instagram_caption: "كابشن", reel_script: "ريلز",
  ad: "إعلان", weekly_plan: "خطة", content_ideas: "أفكار",
  customer_reply: "رد", product_description: "وصف",
};

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(d);
    return days;
  }, [year, month, daysInMonth, firstDayOfWeek]);

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelectedDay(null);
  }

  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelectedDay(null);
  }

  const selectedContent = selectedDay ? MOCK_CONTENT[`${year}-${month + 1}-${selectedDay}`] || [] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">تقويم المحتوى</h1>
        <p className="text-muted-foreground mt-1">خطة النشر الشهرية لمشروعك</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={prevMonth}>
                <ChevronRight className="w-5 h-5" />
              </Button>
              <CardTitle>{MONTHS[month]} {year}</CardTitle>
              <Button variant="ghost" size="sm" onClick={nextMonth}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((d, i) => {
                if (d === null) return <div key={`e-${i}`} />;
                const key = `${year}-${month + 1}-${d}`;
                const content = MOCK_CONTENT[key];
                const isToday = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
                const isSelected = d === selectedDay;
                return (
                  <button
                    key={d}
                    onClick={() => setSelectedDay(d)}
                    className={`rounded-lg p-2 text-sm transition-all hover:bg-muted ${
                      isSelected ? "bg-primary/10 ring-2 ring-primary" : ""
                    } ${isToday ? "font-bold text-primary" : ""}`}
                  >
                    <span className="block text-center mb-1">{d}</span>
                    {content && (
                      <div className="flex flex-col gap-0.5">
                        <div className="h-1.5 w-full rounded-full bg-primary/60" />
                        {content.length > 1 && (
                          <span className="text-[10px] text-muted-foreground text-center">{content.length}</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" />
              <CardTitle>{selectedDay ? `${selectedDay} ${MONTHS[month]}` : "اختر يوماً"}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {!selectedDay ? (
              <div className="text-center py-8">
                <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">اختر يوماً من التقويم لعرض المحتوى المجدول</p>
              </div>
            ) : selectedContent.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">لا يوجد محتوى مجدول لهذا اليوم</p>
                <Link href="/dashboard/create">
                  <Button size="sm"><Sparkles className="w-4 h-4" /> توليد محتوى</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedContent.map((c, i) => (
                  <div key={i} className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${TYPE_COLORS[c.type] || "bg-muted text-muted-foreground"}`}>
                        {TYPE_LABELS[c.type] || c.type}
                      </span>
                      <span className="text-xs text-muted-foreground">{c.time}</span>
                    </div>
                    <p className="text-sm font-medium">{c.title}</p>
                  </div>
                ))}
                <div className="pt-2">
                  <Link href="/dashboard/create">
                    <Button variant="outline" className="w-full" size="sm"><Sparkles className="w-4 h-4" /> إضافة محتوى</Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
