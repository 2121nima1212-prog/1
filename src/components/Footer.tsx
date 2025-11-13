import { GraduationCap, Mail, Phone, MapPin, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-primary via-green-500 to-emerald-600 text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-white mb-0.5">آموزشگاه شکوفی</h3>
                <p className="text-sm text-white/70">سیستم جامع آموزشی</p>
              </div>
            </div>
            <p className="text-white/80 leading-relaxed">
              آموزشگاه شکوفی پلتفرمی هوشمند و جامع برای مدیریت کارنامه‌ها، محتوای آموزشی و 
              پیگیری پیشرفت تحصیلی است. ما به دانش‌آموزان کمک می‌کنیم تا با استفاده از 
              فناوری‌های نوین، مسیر یادگیری خود را بهبود بخشند.
            </p>
          </div>

          <div>
            <h4 className="text-white mb-4">دسترسی سریع</h4>
            <ul className="space-y-2.5 text-white/80">
              <li className="hover:text-white transition-colors cursor-pointer">صفحه اصلی</li>
              <li className="hover:text-white transition-colors cursor-pointer">مقالات آموزشی</li>
              <li className="hover:text-white transition-colors cursor-pointer">آموزش‌ها</li>
              <li className="hover:text-white transition-colors cursor-pointer">سنجش‌ها</li>
              <li className="hover:text-white transition-colors cursor-pointer">دیکشنری</li>
              <li className="hover:text-white transition-colors cursor-pointer">تماس با ما</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white mb-4">ارتباط با ما</h4>
            <ul className="space-y-3 text-white/80">
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span dir="ltr">info@shokoofischool.ir</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span dir="ltr">021-12345678</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>تهران، خیابان ولیعصر، پلاک ۱۲۳</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/70">
            <p>© ۱۴۰۳ آموزشگاه شکوفی. تمامی حقوق محفوظ است.</p>
            <p className="flex items-center gap-2">
              ساخته شده با
              <Heart className="w-4 h-4 text-red-400 fill-red-400" />
              برای آینده‌سازان
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
