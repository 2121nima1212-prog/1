import { useState } from 'react';
import { Book, Search, Loader, BookOpen, Volume2 } from 'lucide-react';

interface DictionaryPageProps {
  currentUser: any;
}

interface TranslationResult {
  translatedText: string;
  examples?: string[];
}

export function DictionaryPage({ currentUser }: DictionaryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      setError('لطفاً یک کلمه فارسی وارد کنید');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      // استفاده از MyMemory Translation API (رایگان)
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(searchQuery)}&langpair=fa|en`
      );
      
      const data = await response.json();
      
      if (data.responseStatus === 200 && data.responseData) {
        setResult({
          translatedText: data.responseData.translatedText,
          examples: data.matches?.slice(0, 3).map((match: any) => match.translation) || []
        });
      } else {
        setError('ترجمه یافت نشد. لطفاً دوباره تلاش کنید.');
      }
    } catch (err) {
      console.error('Translation error:', err);
      setError('خطا در برقراری ارتباط با سرویس ترجمه');
    } finally {
      setLoading(false);
    }
  }

  function handleQuickSearch(word: string) {
    setSearchQuery(word);
    // Trigger search automatically
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) {
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    }, 100);
  }

  const popularWords = [
    'سلام', 'کتاب', 'مدرسه', 'آموزش', 'دانش', 'معلم', 
    'دانش‌آموز', 'درس', 'امتحان', 'موفقیت'
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <header className="bg-gradient-to-br from-primary via-green-500 to-emerald-600 rounded-3xl shadow-xl p-8 md:p-12 text-white mb-8">
          <div className="max-w-3xl">
            <h1 className="mb-3 text-white flex items-center gap-3">
              <BookOpen className="w-10 h-10" />
              دیکشنری آنلاین آموزشگاه شکوفی
            </h1>
            <p className="text-white/90 text-lg">
              ترجمه آنلاین فارسی به انگلیسی برای یادگیری بهتر
            </p>
          </div>
        </header>

        <div className="max-w-4xl mx-auto">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="bg-card border border-border rounded-2xl shadow-sm p-6 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="کلمه فارسی را وارد کنید..."
                  className="w-full pr-12 pl-4 py-3.5 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  dir="rtl"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 px-8 py-3.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-sm whitespace-nowrap disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>در حال جستجو...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>ترجمه</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl p-4 mb-6">
              <p>{error}</p>
            </div>
          )}

          {/* Translation Result */}
          {result && (
            <div className="bg-card border border-border rounded-2xl shadow-sm p-8 mb-6">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Book className="w-5 h-5 text-primary" />
                  <h2 className="text-sm text-muted-foreground">ترجمه:</h2>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-3xl" dir="ltr">{result.translatedText}</p>
                  <button
                    onClick={() => {
                      const utterance = new SpeechSynthesisUtterance(result.translatedText);
                      utterance.lang = 'en-US';
                      window.speechSynthesis.speak(utterance);
                    }}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                    title="تلفظ"
                  >
                    <Volume2 className="w-5 h-5 text-primary" />
                  </button>
                </div>
              </div>

              {result.examples && result.examples.length > 0 && (
                <div className="pt-6 border-t border-border">
                  <h3 className="mb-4 flex items-center gap-2">
                    <span>نمونه‌های ترجمه:</span>
                  </h3>
                  <div className="space-y-3">
                    {result.examples.map((example, index) => (
                      <div key={index} className="p-4 bg-secondary rounded-xl">
                        <p className="text-sm" dir="ltr">{example}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Popular Words */}
          {!result && !loading && (
            <div className="bg-card border border-border rounded-2xl shadow-sm p-8">
              <h3 className="mb-6">کلمات پرکاربرد:</h3>
              <div className="flex flex-wrap gap-3">
                {popularWords.map((word) => (
                  <button
                    key={word}
                    onClick={() => handleQuickSearch(word)}
                    className="px-4 py-2 bg-secondary hover:bg-primary/10 hover:text-primary rounded-lg transition-all border border-transparent hover:border-primary"
                  >
                    {word}
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="mb-4">راهنما:</h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>کلمه یا عبارت فارسی خود را در کادر بالا وارد کنید</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>برای شنیدن تلفظ کلمه انگلیسی، روی آیکن بلندگو کلیک کنید</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>می‌توانید از کلمات پرکاربرد برای شروع سریع استفاده کنید</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
