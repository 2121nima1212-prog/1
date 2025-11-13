import { useState, useEffect } from "react";
import {
  BookOpen,
  GraduationCap,
  Video,
  TrendingUp,
  ChevronLeft,
  Award,
  Users,
  FileText,
  Sparkles,
} from "lucide-react";
import { apiCall } from "../utils/api";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface HomePageProps {
  onNavigate: (page: string, data?: any) => void;
  currentUser?: any;
}

export function HomePage({
  onNavigate,
  currentUser,
}: HomePageProps) {
  const [featuredArticles, setFeaturedArticles] = useState<
    any[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedArticles();
  }, []);

  async function loadFeaturedArticles() {
    try {
      const data = await apiCall("/articles", {}, false);
      setFeaturedArticles(data.articles.slice(0, 3));
    } catch (error) {
      console.error("Error loading featured articles:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section with Background Image */}
      <section className="relative bg-gradient-to-br from-primary via-green-500 to-emerald-600 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1661023794107-529ddad809fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlZHVjYXRpb24lMjBjZW50ZXIlMjBiYWNrZ3JvdW5kfGVufDF8fHx8MTc2MjcxMjMzNnww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Education Center Background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-green-500/80 to-emerald-600/80"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm">سیستم جامع آموزشی</span>
            </div>
            <h1 className="mb-6 text-5xl md:text-6xl">
              مرکز تخصصی زبان های خارجی شکوفی
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-white/90 leading-relaxed">
              پلتفرم هوشمند برای یادگیری، رشد و پیشرفت تحصیلی
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              {!currentUser ? (
                <>
                  <button
                    onClick={() => onNavigate("login")}
                    className="px-8 py-4 bg-white text-primary rounded-xl hover:bg-white/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  >
                    ورود به سیستم
                  </button>
                  <button
                    onClick={() => onNavigate("articles")}
                    className="px-8 py-4 bg-white/10 text-white border-2 border-white/30 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all"
                  >
                    مشاهده مقالات
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() =>
                      onNavigate(
                        currentUser.role === "admin"
                          ? "admin"
                          : "dashboard",
                      )
                    }
                    className="px-8 py-4 bg-white text-primary rounded-xl hover:bg-white/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  >
                    {currentUser.role === "admin"
                      ? "پنل مدیریت"
                      : "داشبورد من"}
                  </button>
                  <button
                    onClick={() => onNavigate("articles")}
                    className="px-8 py-4 bg-white/10 text-white border-2 border-white/30 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all"
                  >
                    مشاهده مقالات
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="mb-4">
              ویژگی‌های برتر آموزشگاه شکوفی
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              با امکانات پیشرفته و کاربرپسند، مسیر یادگیری خود
              را هموار کنید
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mb-5">
                <GraduationCap className="w-7 h-7 text-primary" />
              </div>
              <h3 className="mb-3">مدیریت کارنامه</h3>
              <p className="text-muted-foreground">
                مشاهده و مدیریت کارنامه‌های تحصیلی به صورت
                آنلاین و سازمان‌یافته
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-xl flex items-center justify-center mb-5">
                <BookOpen className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="mb-3">محتوای آموزشی</h3>
              <p className="text-muted-foreground">
                دسترسی به مقالات، آموزش‌ها و ولاگ‌های آموزشی با
                کیفیت بالا
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500/20 to-purple-500/10 rounded-xl flex items-center justify-center mb-5">
                <TrendingUp className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="mb-3">سنجش و ارزیابی</h3>
              <p className="text-muted-foreground">
                شرکت در آزمون‌های آنلاین و دریافت نتایج فوری و
                دقیق
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500/20 to-orange-500/10 rounded-xl flex items-center justify-center mb-5">
                <Award className="w-7 h-7 text-orange-600" />
              </div>
              <h3 className="mb-3">پیگیری پیشرفت</h3>
              <p className="text-muted-foreground">
                مشاهده نمودار پیشرفت و دریافت گزارش‌های تحلیلی
                از عملکرد
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Articles */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="mb-2">مقالات برجسته</h2>
              <p className="text-muted-foreground">
                جدیدترین مطالب آموزشی آموزشگاه شکوفی
              </p>
            </div>
            <button
              onClick={() => onNavigate("articles")}
              className="flex items-center gap-2 text-primary hover:gap-3 transition-all px-4 py-2 bg-card rounded-lg hover:shadow-md"
            >
              <span>مشاهده همه</span>
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                در حال بارگذاری...
              </p>
            </div>
          ) : featuredArticles.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-2xl border border-border">
              <BookOpen className="w-20 h-20 mx-auto mb-4 text-muted-foreground/30" />
              <h3 className="mb-2">
                مقالات به زودی منتشر می‌شوند
              </h3>
              <p className="text-muted-foreground">
                {currentUser?.role === "admin"
                  ? "برای افزودن مقاله به پنل مدیریت بروید"
                  : "محتوای آموزشی جدید در راه است"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArticles.map((article) => (
                <article
                  key={article.id}
                  className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1"
                  onClick={() => onNavigate("article", article)}
                >
                  {article.thumbnail ? (
                    <ImageWithFallback
                      src={article.thumbnail}
                      alt={article.title}
                      className="w-full h-52 object-cover"
                    />
                  ) : (
                    <div className="w-full h-52 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center">
                      <BookOpen className="w-20 h-20 text-primary/30" />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="mb-3 line-clamp-2">
                      {article.title}
                    </h3>
                    <div
                      className="text-sm text-muted-foreground line-clamp-3 mb-4"
                      dangerouslySetInnerHTML={{
                        __html: article.content,
                      }}
                    />
                    <div className="flex items-center justify-between text-sm">
                      <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                        {article.type === "article"
                          ? "مقاله"
                          : article.type === "tutorial"
                            ? "آموزش"
                            : "ولاگ"}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(
                          article.createdAt,
                        ).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-br from-primary/5 to-green-500/5 rounded-3xl p-12 border border-primary/20">
            <div className="text-center mb-12">
              <h2 className="mb-4">
                آموزشگاه شکوفی در یک نگاه
              </h2>
              <p className="text-muted-foreground text-lg">
                پلتفرمی که به هزاران دانش‌آموز کمک کرده است
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <div className="text-4xl mb-2 text-primary">
                  ۱۰۰+
                </div>
                <p className="text-muted-foreground">
                  دانش‌آموز فعال
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <div className="text-4xl mb-2 text-blue-600">
                  ۵۰+
                </div>
                <p className="text-muted-foreground">
                  مقاله آموزشی
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-purple-600" />
                </div>
                <div className="text-4xl mb-2 text-purple-600">
                  ۲۰+
                </div>
                <p className="text-muted-foreground">
                  سنجش و آزمون
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Video className="w-8 h-8 text-orange-600" />
                </div>
                <div className="text-4xl mb-2 text-orange-600">
                  ۳۰+
                </div>
                <p className="text-muted-foreground">
                  ولاگ آموزشی
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-br from-primary via-green-500 to-emerald-600 text-white rounded-3xl p-12 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-green-500/80 to-emerald-600/80"></div>
            <div className="relative z-10">
              <h2 className="mb-4 text-white text-4xl">
                آماده شروع سفر یادگیری هستید؟
              </h2>
              <p className="text-xl mb-10 text-white/90 max-w-2xl mx-auto">
                همین الان به آموزشگاه شکوفی بپیوندید و از
                امکانات پیشرفته سیستم بهره‌مند شوید
              </p>
              <button
                onClick={() => onNavigate("login")}
                className="px-10 py-4 bg-white text-primary rounded-xl hover:bg-white/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 inline-flex items-center gap-2"
              >
                <span>شروع رایگان</span>
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
