import { useState } from 'react';
import { Mail, Phone, MapPin, Send, Clock, GraduationCap } from 'lucide-react';
import { apiCall } from '../utils/api';

interface ContactPageProps {
  onNavigate: (page: string) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await apiCall('/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, message })
      }, false);

      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');

      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      alert('خطا در ارسال پیام. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-green-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div className="text-right">
              <h1 className="mb-0">ارتباط با آموزشگاه شکوفی</h1>
            </div>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            سوالات، پیشنهادات یا انتقادات خود را با ما در میان بگذارید
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-12">
          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
              <h2 className="mb-6">فرم تماس</h2>

              {success && (
                <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-xl">
                  ✓ پیام شما با موفقیت ارسال شد. به زودی با شما تماس خواهیم گرفت.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="contact-name" className="block mb-2">نام و نام خانوادگی</label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3.5 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    placeholder="نام خود را وارد کنید"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block mb-2">ایمیل</label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3.5 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    placeholder="example@email.com"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block mb-2">پیام</label>
                  <textarea
                    id="contact-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={7}
                    className="w-full px-4 py-3.5 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none transition-all"
                    placeholder="پیام خود را بنویسید..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-primary to-green-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                  <span>{loading ? 'در حال ارسال...' : 'ارسال پیام'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
              <h2 className="mb-6">اطلاعات تماس</h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2">ایمیل</h3>
                    <p className="text-muted-foreground text-sm mb-1" dir="ltr">info@shokoofischool.ir</p>
                    <p className="text-muted-foreground text-sm" dir="ltr">support@shokoofischool.ir</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2">تلفن</h3>
                    <p className="text-muted-foreground text-sm mb-1">۰۲۱-۱۲۳۴۵۶۷۸</p>
                    <p className="text-muted-foreground text-sm">۰۹۱۲-۳۴۵۶۷۸۹</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500/20 to-purple-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2">آدرس</h3>
                    <p className="text-muted-foreground text-sm">
                      تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary via-green-500 to-emerald-600 text-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <Clock className="w-6 h-6" />
                <h2 className="text-white mb-0">ساعات پاسخگویی</h2>
              </div>
              <div className="space-y-3.5">
                <div className="flex justify-between items-center pb-3.5 border-b border-white/20">
                  <span>شنبه تا چهارشنبه</span>
                  <span className="font-mono">۹:۰۰ - ۱۸:۰۰</span>
                </div>
                <div className="flex justify-between items-center pb-3.5 border-b border-white/20">
                  <span>پنج‌شنبه</span>
                  <span className="font-mono">۹:۰۰ - ۱۴:۰۰</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>جمعه</span>
                  <span className="text-white/70">تعطیل</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
          <h2 className="mb-6">موقعیت آموزشگاه شکوفی</h2>
          <div className="w-full h-96 bg-gradient-to-br from-secondary to-secondary/50 rounded-xl flex items-center justify-center border border-border">
            <div className="text-center text-muted-foreground">
              <MapPin className="w-20 h-20 mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-lg">نقشه محل استقرار آموزشگاه</p>
              <p className="text-sm mt-2">تهران، خیابان ولیعصر، پلاک ۱۲۳</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
