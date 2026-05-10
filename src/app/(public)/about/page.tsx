import { Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            <Sparkles className="w-4 h-4" />
            من نحن
          </div>
          <h1 className="text-4xl font-bold mb-4">قصة ENJAZ</h1>
        </div>
        <div className="prose prose-lg mx-auto space-y-6 text-muted-foreground">
          <p>
            ENJAZ منصة عربية متخصصة في التسويق بالذكاء الاصطناعي، صممناها خصيصاً لأصحاب المشاريع
            الصغيرة والمتوسطة في الوطن العربي الذين يواجهون صعوبة في تسويق أنفسهم بشكل يومي.
          </p>
          <p>
            نؤمن أن كل صاحب مشروع يستحق وجودة تسويقية احترافية، حتى لو كانت ميزانيته محدودة.
            لذلك بنينا ENJAZ لتكون أداة عملية تولد محتوى تسويقي عربي أصلي بجودة عالية وفي ثوانٍ.
          </p>
          <p>
            فريقنا يجمع بين خبراء التسويق الرقمي ومهندسي الذكاء الاصطناعي، وجميعنا نتفق على شغف
            واحد: تمكين أصحاب المشاريع العرب من النمو عبر محتوى تسويقي مميز.
          </p>
        </div>
      </div>
    </div>
  );
}
