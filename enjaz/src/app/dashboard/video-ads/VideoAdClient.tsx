"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { canUseFeature, getVideoAdLimit } from "@/lib/constants";
import { Lock, Sparkles, Film, Copy, Loader2, AlertTriangle, Video, Mic, Type, Hash, MessageSquare } from "lucide-react";
import { logger } from "@/lib/logger";
import Link from "next/link";

interface Props {
  plan: string;
  usageCount: number;
}

interface VideoAdResult {
  script: string;
  prompt: string;
  shotList: string;
  voiceover: string;
  caption: string;
  hashtags: string;
}

export default function VideoAdClient({ plan, usageCount }: Props) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VideoAdResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const hasAccess = canUseFeature(plan, "videoAdScript");
  const limit = getVideoAdLimit(plan);
  const remaining = limit === -1 ? "∞" : Math.max(0, limit - usageCount);

  async function handleGenerate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/video-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productService: form.get("productService"),
          targetAudience: form.get("targetAudience"),
          platform: form.get("platform"),
          objective: form.get("objective"),
          tone: form.get("tone"),
          duration: form.get("duration"),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ");
        return;
      }
      setResult(data);
    } catch (err) {
      logger.error("Video ad error", { error: String(err) });
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  }

  function renderSection(title: string, content: string, icon: React.ReactNode, key: string, badge: string = "") {
    return (
      <motion.div
        key={key}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-lg border border-border bg-white"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-semibold text-sm">{title}</h3>
            {badge && <Badge variant="success" className="text-xs">{badge}</Badge>}
          </div>
          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(content, key)}>
            <Copy className="w-4 h-4" />
            {copied === key ? "تم!" : "نسخ"}
          </Button>
        </div>
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground bg-muted/30 p-3 rounded-lg">
          {content}
        </div>
      </motion.div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2"> Video Ad Script Studio</h2>
            <p className="text-muted-foreground mb-6">
              هذه الميزة متاحة فقط لخطة Pro أو Business
            </p>
            <Link href="/dashboard/billing">
              <Button>ترقية خطتك</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Video Ad Script Studio</h1>
          <p className="text-muted-foreground mt-1">أنشئ سكريبت إعلان فيديو احترافي بالذكاء الاصطناعي</p>
        </div>
        <div className="flex items-center gap-3">
          {limit !== -1 && (
            <Badge variant={remaining === 0 ? "danger" : "default"}>
              متبقي: {remaining} / {limit}
            </Badge>
          )}
          <Badge variant="success">
            {plan === "pro" ? "Pro" : plan === "business" ? "Business" : plan}
          </Badge>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>معلومات الإعلان</CardTitle>
            <CardDescription>حدد تفاصيل إعلان الفيديو الخاص بك</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              id="productService"
              name="productService"
              label="المنتج أو الخدمة"
              placeholder="مثل:套餐 جديدة - برجر لحم 150 جرام مع بطاطس وبهارات خاصة"
              rows={2}
              required
            />
            <Input
              id="targetAudience"
              name="targetAudience"
              label="الجمهور المستهدف"
              placeholder="مثل: شباب 18-35 سنة في الرياض"
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                id="platform"
                name="platform"
                label="المنصة"
                options={[
                  { value: "facebook", label: "Facebook" },
                  { value: "instagram", label: "Instagram" },
                  { value: "tiktok", label: "TikTok" },
                  { value: "youtube", label: "YouTube" },
                ]}
                placeholder="اختر المنصة"
                required
              />
              <Select
                id="objective"
                name="objective"
                label="الهدف"
                options={[
                  { value: "sales", label: "بيع" },
                  { value: "awareness", label: "توعية" },
                  { value: "engagement", label: "تفاعل" },
                  { value: "traffic", label: "زيارات" },
                ]}
                placeholder="اختر الهدف"
                required
              />
              <Select
                id="tone"
                name="tone"
                label="النبرة"
                options={[
                  { value: "professional", label: "احترافية" },
                  { value: "friendly", label: "ودية" },
                  { value: "egyptian", label: "مصرية" },
                  { value: "khaleeji", label: "خليجية" },
                  { value: "youth", label: "شبابية" },
                  { value: "bold", label: "جريئة" },
                ]}
                placeholder="اختر النبرة"
                required
              />
            </div>
            <Select
              id="duration"
              name="duration"
              label="مدة الفيديو"
              options={[
                { value: "15", label: "15 ثانية (Reel/Story)" },
                { value: "30", label: "30 ثانية" },
                { value: "60", label: "60 ثانية" },
              ]}
              placeholder="اختر مدة الفيديو"
              required
            />
          </CardContent>
        </Card>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 rounded-lg bg-red-50 text-red-600 text-sm flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </motion.div>
        )}

        <Button type="submit" className="w-full" size="lg" loading={loading} disabled={loading || remaining === 0}>
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              جاري التوليد...
            </>
          ) : (
            <>
              <Film className="w-5 h-5" />
              توليد سكريبت الإعلان
            </>
          )}
        </Button>

        {remaining === 0 && (
          <div className="text-center text-sm text-muted-foreground">
            استنفدت جميع التوليدات المتاحة.{" "}
            <Link href="/dashboard/billing" className="text-primary hover:underline">
              رقّ خطتك
            </Link>{" "}
            لمزيد من التوليدات.
          </div>
        )}
      </form>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h2 className="text-xl font-bold">النتيجة</h2>
          {renderSection("سكريبت الإعلان", result.script, <Video className="w-4 h-4" />, "script")}
          {canUseFeature(plan, "videoAdPrompt") && renderSection("Prompt للفيديو", result.prompt, <Sparkles className="w-4 h-4" />, "prompt")}
          {canUseFeature(plan, "shotList") && renderSection("Shot List", result.shotList, <Film className="w-4 h-4" />, "shots")}
          {canUseFeature(plan, "voiceover") && renderSection("Voiceover (نص التعليق الصوتي)", result.voiceover, <Mic className="w-4 h-4" />, "voiceover", "Pro+")}
          {canUseFeature(plan, "caption") && renderSection("Caption (النص الظاهر على الشاشة)", result.caption, <Type className="w-4 h-4" />, "caption")}
          {canUseFeature(plan, "hashtags") && renderSection("Hashtags", result.hashtags, <Hash className="w-4 h-4" />, "hashtags")}
        </motion.div>
      )}
    </div>
  );
}