"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Copy, Trash2, MessageSquare } from "lucide-react";
import { REPLY_CATEGORIES } from "@/lib/constants";
import { logger } from "@/lib/logger";
import { PageTransition } from "@/components/ui/animations";

export default function RepliesPage() {
  const [replies, setReplies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/replies");
      const data = await res.json();
      setReplies(data.replies || []);
    } catch (err) {
      logger.error("Load replies error", { error: String(err) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);

    try {
      await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          content: form.get("content"),
          category: form.get("category"),
        }),
      });
      setShowForm(false);
      load();
    } catch (err) {
      logger.error("Save reply error", { error: String(err) });
    } finally {
      setSaving(false);
    }
  }

  async function deleteReply(id: string) {
    try {
      await fetch("/api/replies", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      load();
    } catch (err) {
      logger.error("Delete reply error", { error: String(err) });
    }
  }

  async function copyReply(content: string) {
    await navigator.clipboard.writeText(content);
  }

  const categoryLabels: Record<string, string> = {
    price: "السعر", delivery: "التوصيل", availability: "المتوفر",
    location: "العنوان", booking: "الحجز", expensive: "السعر مرتفع",
    later: "تأجيل", discount: "الخصم", comparison: "المقارنة",
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">العملاء والردود</h1>
            <p className="text-muted-foreground mt-1">قوالب الردود الجاهزة + إدارة محادثات العملاء + نسخ سريع إلى واتساب</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4" /> إضافة رد
          </Button>
        </div>

        {showForm && (
          <Card className="animate-fade-in">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input id="title" name="title" label="عنوان الرد" placeholder="مثل: رد على سعر" required />
                <Select id="category" name="category" label="التصنيف" options={REPLY_CATEGORIES} placeholder="اختر التصنيف" />
                <Textarea id="content" name="content" label="نص الرد" rows={4} required />
                <Button type="submit" className="w-full" loading={saving}>حفظ الرد</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">جاري التحميل...</div>
        ) : replies.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">لا توجد ردود بعد. أضف رداً جديداً.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {replies.map((r) => (
              <Card key={r.id} className="animate-fade-in">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{r.title}</h3>
                      {r.category && <Badge>{categoryLabels[r.category] || r.category}</Badge>}
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => copyReply(r.content)} className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground">
                        <Copy className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteReply(r.id)} className="p-1.5 hover:bg-red-50 rounded text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{r.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
