import { Home, ArrowRight, Search } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (page: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <div className="text-9xl mb-4 bg-gradient-to-br from-primary via-green-500 to-emerald-600 bg-clip-text text-transparent">
              404
            </div>
            <h1 className="mb-4">صفحه مورد نظر یافت نشد</h1>
            <p className="text-muted-foreground text-lg mb-8">
              متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              <Home className="w-5 h-5" />
              <span>بازگشت به صفحه اصلی</span>
            </button>
            <button
              onClick={() => onNavigate('articles')}
              className="flex items-center gap-2 px-8 py-4 bg-card border-2 border-border rounded-xl hover:bg-secondary transition-all"
            >
              <Search className="w-5 h-5" />
              <span>مشاهده مقالات</span>
            </button>
          </div>

          <div className="bg-card border border-border rounded-2xl p-8">
            <h3 className="mb-4">لینک‌های پرکاربرد</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate('home')}
                className="text-right p-3 rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
                <span>صفحه اصلی</span>
              </button>
              <button
                onClick={() => onNavigate('articles')}
                className="text-right p-3 rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
                <span>مقالات</span>
              </button>
              <button
                onClick={() => onNavigate('tutorials')}
                className="text-right p-3 rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
                <span>آموزش‌ها</span>
              </button>
              <button
                onClick={() => onNavigate('quizzes')}
                className="text-right p-3 rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
                <span>سنجش‌ها</span>
              </button>
              <button
                onClick={() => onNavigate('dictionary')}
                className="text-right p-3 rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
                <span>دیکشنری</span>
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="text-right p-3 rounded-lg hover:bg-secondary transition-colors flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
                <span>تماس با ما</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
