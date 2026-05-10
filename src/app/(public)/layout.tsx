import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold text-foreground">ENJAZ</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                الأسعار
              </Link>
              <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                من نحن
              </Link>
              <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                تواصل معنا
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                دخول
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark transition-colors"
              >
                ابدأ مجاناً
              </Link>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border bg-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-lg font-bold">ENJAZ</span>
              </div>
              <p className="text-sm text-muted-foreground">
                منصة ذكاء اصطناعي تساعد أصحاب المشاريع الصغيرة على صناعة محتوى تسويقي يومي باحتراف.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">الروابط</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/pricing" className="hover:text-foreground">الأسعار</Link></li>
                <li><Link href="/about" className="hover:text-foreground">من نحن</Link></li>
                <li><Link href="/contact" className="hover:text-foreground">تواصل معنا</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">قانوني</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy" className="hover:text-foreground">سياسة الخصوصية</Link></li>
                <li><Link href="/terms" className="hover:text-foreground">شروط الاستخدام</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">تواصل معنا</h4>
              <p className="text-sm text-muted-foreground">info@enjaz.ai</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} ENJAZ. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </div>
  );
}
