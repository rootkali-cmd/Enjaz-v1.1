import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PLANS } from "@/lib/constants";

export default function PricingPage() {
  return (
    <div className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">خطط الأسعار</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            اختر الخطة المناسبة لطريقة عملك، لا لعدد التوليدات فقط. كل باقة مرتبطة بقيمة عملية ومسار نمو واضح.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {PLANS.map((plan) => (
            <Card key={plan.id} className={`relative ${plan.popular ? "border-primary shadow-lg" : ""}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex rounded-full bg-primary px-4 py-1 text-xs font-medium text-white">
                  الأكثر شهرة
                </div>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>
                  {plan.bestFor}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.priceLabel}</span>
                  {plan.price > 0 && <span className="text-muted-foreground">/شهرياً</span>}
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {plan.generations === -1 ? "توليد غير محدود" : `${plan.generations} توليدة/شهر`}
                </p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-accent shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Link href={plan.price === 0 ? "/register" : `/dashboard/payment?plan=${plan.id}`} className="block">
                  <Button variant={plan.popular ? "primary" : "outline"} className="w-full">
                    {plan.price === 0 ? "ابدأ مجاناً" : "اختر الخطة"}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
