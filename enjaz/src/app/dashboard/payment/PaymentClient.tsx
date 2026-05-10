"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, CheckCircle, AlertTriangle, Phone, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";
import { logger } from "@/lib/logger";

interface Plan {
  id: string;
  name: string;
  price: number;
  priceLabel: string;
  generations: number;
}

const VODAFONE_CASH_NUMBER = "01000000000";

export default function PaymentClient({
  plan,
  userName,
  paypalOrderId,
  paypalStatus,
}: {
  plan: Plan;
  userName: string;
  paypalOrderId: string;
  paypalStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [paypalLoading, setPaypalLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function capturePayPal() {
      if (!paypalOrderId || paypalStatus !== "success") return;
      setPaypalLoading(true);
      setError("");

      try {
        const res = await fetch("/api/paypal/capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: paypalOrderId,
            planId: plan.id,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "تعذر تأكيد دفع PayPal");
          return;
        }

        setSuccess(true);
      } catch (err) {
        logger.error("PayPal capture client error", { error: String(err) });
        setError("حدث خطأ أثناء تأكيد عملية PayPal");
      } finally {
        setPaypalLoading(false);
      }
    }

    capturePayPal();
  }, [paypalOrderId, paypalStatus, plan.id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const phone = form.get("phone") as string;
    const transferPhoto = form.get("transferPhoto") as File;

    if (!transferPhoto || transferPhoto.size === 0) {
      setError("يرجى إرفاق صورة تأكيد التحويل");
      setLoading(false);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(transferPhoto);

    reader.onload = async () => {
      const base64Image = reader.result as string;

      try {
        const res = await fetch("/api/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: plan.id,
            amount: plan.price,
            phone,
            transferPhoto: base64Image,
            customerName: userName,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "حدث خطأ");
          return;
        }
        setSuccess(true);
        logger.info("Payment submitted", { planId: plan.id, amount: plan.price });
      } catch (err) {
        logger.error("Payment submit error", { error: String(err) });
        setError("حدث خطأ في الاتصال");
      } finally {
        setLoading(false);
      }
    };

    reader.onerror = () => {
      setError("حدث خطأ في قراءة الصورة");
      setLoading(false);
    };
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }

  async function handlePayPalCheckout() {
    setPaypalLoading(true);
    setError("");

    try {
      const res = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id }),
      });

      const data = await res.json();
      if (!res.ok || !data.approvalUrl) {
        setError(data.error || "تعذر بدء عملية PayPal");
        return;
      }

      window.location.href = data.approvalUrl;
    } catch (err) {
      logger.error("PayPal checkout client error", { error: String(err) });
      setError("حدث خطأ أثناء فتح PayPal");
    } finally {
      setPaypalLoading(false);
    }
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg mx-auto"
      >
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold mb-2">تم استلام طلبك بنجاح!</h2>
            <p className="text-muted-foreground mb-6">
              سيتم مراجعة طلبك والدفع خلال 24 ساعة. ستُفعل الباقة فور التأكد من الدفع.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => router.push("/dashboard/billing")}>
                العودة للباقات
              </Button>
              <Button onClick={() => router.push("/dashboard")}>
                لوحة التحكم
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">إتمام الدفع</h1>
        <p className="text-muted-foreground mt-1">ادفع عبر PayPal مباشرة أو استخدم التحويل اليدوي كخيار بديل</p>
      </div>

      <Card>
        <CardContent className="py-6">
          <div className="text-center mb-6">
            <Badge variant="default" className="mb-3">{plan.name}</Badge>
            <div className="text-4xl font-bold text-primary">${plan.price}</div>
            <p className="text-sm text-muted-foreground mt-1">شهر واحد</p>
          </div>

          <div className="grid gap-3 mb-6">
            <Button type="button" size="lg" onClick={handlePayPalCheckout} loading={paypalLoading} disabled={paypalLoading || loading}>
              <CreditCard className="w-5 h-5" />
              الدفع الآن عبر PayPal
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              عند نجاح الدفع سيتفعل الاشتراك تلقائياً ويتم إيقاف المزايا تلقائياً إذا فشل التجديد أو أُلغي الدفع.
            </p>
          </div>

          <div className="bg-muted rounded-xl p-6 text-center mb-6">
            <Phone className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-sm text-muted-foreground mb-1">رقم فودافون كاش</p>
            <p className="text-2xl font-bold tracking-wider">{VODAFONE_CASH_NUMBER}</p>
            <p className="text-xs text-muted-foreground mt-2">حوّل المبلغ وأرسل screenshot التأكيد</p>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 mb-6">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800">
              الدفع اليدوي ما زال متاحاً كخطة احتياطية. إذا استخدمته، تأكد من إرسال المبلغ <strong>${plan.price}</strong> ثم ارفع screenshot التحويل.
            </p>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>بيانات الدفع</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              id="phone"
              name="phone"
              label="رقم موبايل فودافون اللي حوّلت منه"
              placeholder="01xxxxxxxxx"
              required
              dir="ltr"
              className="text-left"
            />

            <div>
              <label className="block text-sm font-medium mb-2">
                صورة تأكيد التحويل <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                id="transferPhoto"
                name="transferPhoto"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
                required
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer bg-muted/30"
              >
                <Upload className="w-8 h-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {uploadedFileName ? uploadedFileName : "اضغط لرفع screenshot التحويل"}
                </span>
              </button>
              {previewUrl && (
                <div className="mt-3 relative">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full max-h-48 rounded-lg object-contain border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl(null);
                      setUploadedFileName(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="absolute top-2 left-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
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

        <Button type="submit" className="w-full" size="lg" loading={loading} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              جاري الإرسال...
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              تأكيد الدفع
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
