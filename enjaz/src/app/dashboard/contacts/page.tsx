"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Phone, Mail, Trash2, Users } from "lucide-react";
import { logger } from "@/lib/logger";

const STATUS_OPTIONS = [
  { value: "lead", label: "عميل محتمل" },
  { value: "active", label: "عميل نشط" },
  { value: "archived", label: "مؤرشف" },
] as const;

const SOURCE_OPTIONS = [
  { value: "social_media", label: "تواصل اجتماعي" },
  { value: "referral", label: "توصية" },
  { value: "website", label: "الموقع" },
  { value: "other", label: "آخر" },
] as const;

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/contacts");
      const data = await res.json();
      setContacts(data.contacts || []);
    } catch (err) {
      logger.error("Load contacts error", { error: String(err) });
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
      await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          notes: form.get("notes"),
          status: form.get("status"),
          source: form.get("source"),
        }),
      });
      setShowForm(false);
      load();
    } catch (err) {
      logger.error("Save contact error", { error: String(err) });
    } finally {
      setSaving(false);
    }
  }

  async function deleteContact(id: string) {
    try {
      await fetch("/api/contacts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      load();
    } catch (err) {
      logger.error("Delete contact error", { error: String(err) });
    }
  }

  const statusColors: Record<string, "success" | "warning" | "danger"> = {
    active: "success",
    lead: "warning",
    archived: "danger",
  };

  const statusLabels: Record<string, string> = {
    lead: "محتمل",
    active: "نشط",
    archived: "مؤرشف",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mini CRM</h1>
          <p className="text-muted-foreground mt-1">إدارة العملاء والمتابعين داخل وحدة العملاء والردود</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" />
          إضافة جهة اتصال
        </Button>
      </div>

      {showForm && (
        <Card className="animate-fade-in">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input id="name" name="name" label="الاسم" required />
                <Input id="phone" name="phone" label="رقم الهاتف" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input id="email" name="email" type="email" label="البريد الإلكتروني" />
                <Select id="status" name="status" label="الحالة" options={STATUS_OPTIONS} placeholder="اختر الحالة" />
              </div>
              <Select id="source" name="source" label="المصدر" options={SOURCE_OPTIONS} placeholder="اختر المصدر" />
              <Textarea id="notes" name="notes" label="ملاحظات" />
              <Button type="submit" className="w-full" loading={saving}>
                حفظ
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">جاري التحميل...</div>
      ) : contacts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد جهات اتصال بعد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((c) => (
            <Card key={c.id} className="animate-fade-in">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{c.name}</h3>
                    <Badge variant={statusColors[c.status] || "default"}>
                      {statusLabels[c.status] || c.status}
                    </Badge>
                  </div>
                  <button
                    onClick={() => deleteContact(c.id)}
                    className="p-1 hover:bg-red-50 rounded text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {c.phone && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                    <Phone className="w-3 h-3" /> {c.phone}
                  </p>
                )}
                {c.email && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                    <Mail className="w-3 h-3" /> {c.email}
                  </p>
                )}
                {c.notes && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{c.notes}</p>
                )}
                {c.source && (
                  <span className="text-xs text-muted-foreground mt-2 block">
                    المصدر: {SOURCE_OPTIONS.find(s => s.value === c.source)?.label || c.source}
                  </span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
