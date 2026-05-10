"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Send, Sparkles } from "lucide-react";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);

    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message: form.get("message"),
        }),
      });
      setDone(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            <Sparkles className="w-4 h-4" />
            تواصل معنا
          </div>
          <h1 className="text-4xl font-bold mb-4">نحن هنا لمساعدتك</h1>
          <p className="text-muted-foreground">لديك سؤال أو اقتراح؟ اكتب لنا وسنرد عليك في أقرب وقت</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            {done ? (
              <div className="text-center py-8">
                <Send className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">تم إرسال رسالتك</h3>
                <p className="text-muted-foreground">سنرد عليك في أقرب وقت ممكن</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input id="name" name="name" label="الاسم" placeholder="اسمك الكريم" required />
                <Input id="email" name="email" type="email" label="البريد الإلكتروني" placeholder="example@email.com" required />
                <Textarea id="message" name="message" label="الرسالة" placeholder="اكتب رسالتك هنا..." rows={5} required />
                <Button type="submit" className="w-full" loading={loading}>
                  <Send className="w-4 h-4" />
                  إرسال
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
