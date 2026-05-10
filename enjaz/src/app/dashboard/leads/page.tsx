"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Phone, Sparkles, Clock, MessageCircle, CheckCircle, XCircle, AlertCircle } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "new", label: "جديد" },
  { value: "contacted", label: "تم التواصل" },
  { value: "interested", label: "مهتم" },
  { value: "purchased", label: "اشترى" },
  { value: "lost", label: "ضاع" },
] as const;

const SOURCE_OPTIONS = [
  { value: "facebook", label: "فيسبوك" },
  { value: "instagram", label: "إنستجرام" },
  { value: "whatsapp", label: "واتساب" },
  { value: "website", label: "الموقع" },
  { value: "referral", label: "توصية" },
  { value: "other", label: "آخر" },
] as const;

const STATUS_CONFIG: Record<string, { label: string; variant: "success" | "warning" | "danger" | "default"; icon: any }> = {
  new: { label: "جديد", variant: "default", icon: AlertCircle },
  contacted: { label: "تم التواصل", variant: "warning", icon: Clock },
  interested: { label: "مهتم", variant: "success", icon: MessageCircle },
  purchased: { label: "اشترى", variant: "success", icon: CheckCircle },
  lost: { label: "ضاع", variant: "danger", icon: XCircle },
};

const AI_SUGGESTIONS: Record<string, string> = {
  new: "ابعت رسالة ترحيب وتعريف بالمشروع",
  contacted: "تابع معاه واسأله إذا كان عنده أي استفسارات",
  interested: "اعرض عليه عرض خاص قبل ما يفوت",
  purchased: "اطلب منه تقييم واطلب منه يجيب أصدقاءه",
  lost: "حاول تعرف سبب الخسارة واعرض عليه عرض أفضل",
};

const MOCK_LEADS = [
  { id: "1", name: "أحمد محمد", phone: "0555123456", source: "facebook", status: "interested", notes: "مهتم بالخدمة الممتازة", followUp: "2026-05-12" },
  { id: "2", name: "سارة خالد", phone: "0555987654", source: "instagram", status: "new", notes: "", followUp: "2026-05-10" },
  { id: "3", name: "عمر حسن", phone: "0555112233", source: "whatsapp", status: "contacted", notes: "طلب معلومات عن الأسعار", followUp: "2026-05-11" },
  { id: "4", name: "نورة عبدالله", phone: "0555445566", source: "referral", status: "purchased", notes: "عميل دائم", followUp: null },
  { id: "5", name: "فهد علي", phone: "0555778899", source: "facebook", status: "lost", notes: "قال هفكر", followUp: null },
];

export default function LeadsPage() {
  const [leads, setLeads] = useState(MOCK_LEADS);
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);

  function addOrUpdateLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      id: editingLead?.id || String(Date.now()),
      name: form.get("name") as string,
      phone: form.get("phone") as string,
      source: form.get("source") as string,
      status: form.get("status") as string,
      notes: form.get("notes") as string,
      followUp: form.get("followUp") as string || null,
    };

    if (editingLead) {
      setLeads(leads.map(l => l.id === data.id ? data : l));
    } else {
      setLeads([data, ...leads]);
    }
    setShowForm(false);
    setEditingLead(null);
  }

  function deleteLead(id: string) {
    setLeads(leads.filter(l => l.id !== id));
  }

  function getSuggestion(status: string, name: string) {
    return `💡 اقتراح لـ ${name}: ${AI_SUGGESTIONS[status] || "تابع مع العميل"}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">العملاء المحتملين</h1>
          <p className="text-muted-foreground mt-1">إدارة العملاء المحتملين وتتبع المتابعات</p>
        </div>
        <Button onClick={() => { setEditingLead(null); setShowForm(!showForm); }}>
          <Plus className="w-4 h-4" /> إضافة عميل
        </Button>
      </div>

      {showForm && (
        <Card className="animate-fade-in">
          <CardContent className="pt-6">
            <form onSubmit={addOrUpdateLead} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input id="name" name="name" label="الاسم" defaultValue={editingLead?.name || ""} required />
                <Input id="phone" name="phone" label="رقم الهاتف" defaultValue={editingLead?.phone || ""} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select id="source" name="source" label="المصدر" options={SOURCE_OPTIONS} placeholder="اختر المصدر" />
                <Select id="status" name="status" label="الحالة" options={STATUS_OPTIONS} placeholder="اختر الحالة" />
              </div>
              <Input id="followUp" name="followUp" type="date" label="موعد المتابعة" defaultValue={editingLead?.followUp || ""} />
              <Textarea id="notes" name="notes" label="ملاحظات" defaultValue={editingLead?.notes || ""} />
              <Button type="submit" className="w-full">{editingLead ? "تحديث" : "حفظ"}</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {leads.map((lead) => {
          const cfg = STATUS_CONFIG[lead.status] || STATUS_CONFIG.new;
          const Icon = cfg.icon;
          return (
            <Card key={lead.id} className="animate-fade-in">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{lead.name}</h3>
                      <Badge variant={cfg.variant}><Icon className="w-3 h-3" /> {cfg.label}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                      <Phone className="w-3 h-3" /> {lead.phone}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      المصدر: {SOURCE_OPTIONS.find(s => s.value === lead.source)?.label || lead.source}
                    </p>
                    {lead.notes && (
                      <p className="text-sm text-muted-foreground mt-2">{lead.notes}</p>
                    )}
                    {lead.followUp && (
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> متابعة: {lead.followUp}
                      </p>
                    )}
                    <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                      <p className="text-xs text-amber-800">{getSuggestion(lead.status, lead.name)}</p>
                      <Button variant="ghost" size="sm" className="text-amber-700 mt-1 h-7 text-xs">
                        <MessageCircle className="w-3 h-3" /> إرسال رسالة متابعة
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setEditingLead(lead); setShowForm(true); }}>تعديل</Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteLead(lead.id)} className="text-red-500 hover:text-red-700">حذف</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
