import { useState, useEffect } from 'react';
import { BookOpen, Search, Grid, List } from 'lucide-react';
import { apiCall } from '../utils/api';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ArticlesPageProps {
  type?: 'article' | 'tutorial' | 'vlog';
  onNavigate: (page: string, data?: any) => void;
}

export function ArticlesPage({ type, onNavigate }: ArticlesPageProps) {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadArticles();
  }, [type]);

  async function loadArticles() {
    try {
      const endpoint = type ? `/articles?type=${type}` : '/articles';
      const data = await apiCall(endpoint, {}, false);
      setArticles(data.articles || []);
    } catch (error) {
      console.error('Error loading articles:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredArticles = articles.filter(article =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pageTitle = type === 'tutorial' ? 'آموزش‌های آموزشگاه شکوفی' : type === 'vlog' ? 'ولاگ‌های آموزشگاه شکوفی' : 'مقالات آموزشگاه شکوفی';
  const pageDescription = type === 'tutorial' 
    ? 'محتوای آموزشی گام به گام برای یادگیری بهتر' 
    : type === 'vlog' 
    ? 'ویدئوها و تجربیات آموزشی' 
    : 'مقالات تخصصی و آموزشی';

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <header className="bg-card border border-border rounded-2xl shadow-sm p-8 mb-8">
          <h1 className="mb-3">{pageTitle}</h1>
          <p className="text-muted-foreground mb-6">{pageDescription}</p>
          
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در مقالات..."
                className="w-full pr-12 pl-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>

            {/* View Toggle */}
            <div className="flex gap-2 bg-secondary p-1 rounded-lg w-fit">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-md transition-all ${
                  viewMode === 'grid' 
                    ? 'bg-card shadow-sm' 
                    : 'hover:bg-card/50'
                }`}
                title="نمایش شبکه‌ای"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-md transition-all ${
                  viewMode === 'list' 
                    ? 'bg-card shadow-sm' 
                    : 'hover:bg-card/50'
                }`}
                title="نمایش لیستی"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        {loading ? (
          <div className="bg-card border border-border rounded-2xl shadow-sm p-16 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">در حال بارگذاری...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl shadow-sm p-16 text-center">
            <BookOpen className="w-20 h-20 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="mb-2">مقاله‌ای یافت نشد</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'نتیجه‌ای برای جستجوی شما یافت نشد' : 'هنوز مقاله‌ای منتشر نشده است'}
            </p>
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
            : 'flex flex-col gap-4'
          }>
            {filteredArticles.map((article) => (
              viewMode === 'grid' ? (
                <article
                  key={article.id}
                  className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1"
                  onClick={() => onNavigate('article', article)}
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
                    <h3 className="mb-3 line-clamp-2">{article.title}</h3>
                    
                    <div className="text-sm text-muted-foreground line-clamp-3 mb-4"
                      dangerouslySetInnerHTML={{ __html: article.content }}
                    />
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                        {article.type === 'article' ? 'مقاله' : article.type === 'tutorial' ? 'آموزش' : 'ولاگ'}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(article.createdAt).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                  </div>
                </article>
              ) : (
                <article
                  key={article.id}
                  className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden cursor-pointer hover:shadow-lg transition-all flex flex-col md:flex-row"
                  onClick={() => onNavigate('article', article)}
                >
                  {article.thumbnail ? (
                    <ImageWithFallback
                      src={article.thumbnail}
                      alt={article.title}
                      className="w-full md:w-64 h-48 md:h-auto object-cover"
                    />
                  ) : (
                    <div className="w-full md:w-64 h-48 md:h-auto bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-primary/30" />
                    </div>
                  )}
                  
                  <div className="p-6 flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="flex-1 line-clamp-2">{article.title}</h3>
                    </div>
                    
                    <div className="text-sm text-muted-foreground line-clamp-2 mb-4"
                      dangerouslySetInnerHTML={{ __html: article.content }}
                    />
                    
                    <div className="flex items-center gap-3 text-sm">
                      <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                        {article.type === 'article' ? 'مقاله' : article.type === 'tutorial' ? 'آموزش' : 'ولاگ'}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(article.createdAt).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                  </div>
                </article>
              )
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
