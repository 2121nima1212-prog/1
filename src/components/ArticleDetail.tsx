import { useState, useEffect } from 'react';
import { Calendar, MessageCircle, Send, ArrowRight } from 'lucide-react';
import { apiCall } from '../utils/api';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ArticleDetailProps {
  article: any;
  currentUser: any;
  onNavigate: (page: string) => void;
}

export function ArticleDetail({ article, currentUser, onNavigate }: ArticleDetailProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadComments();
  }, [article.id]);

  async function loadComments() {
    try {
      const data = await apiCall(`/comments/${article.id}`, {}, false);
      setComments(data.comments || []);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) {
      alert('برای ارسال نظر باید وارد شوید');
      onNavigate('login');
      return;
    }

    setSubmitting(true);
    try {
      await apiCall(`/comments/${article.id}`, {
        method: 'POST',
        body: JSON.stringify({ content: newComment })
      });

      setNewComment('');
      loadComments();
    } catch (error: any) {
      console.error('Error submitting comment:', error);
      alert(error.message || 'خطا در ارسال نظر');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <button
          onClick={() => onNavigate('articles')}
          className="flex items-center gap-2 mb-6 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowRight className="w-5 h-5" />
          <span>بازگشت به لیست مقالات</span>
        </button>

        {/* Article Content */}
        <article className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
          {article.thumbnail && (
            <ImageWithFallback
              src={article.thumbnail}
              alt={article.title}
              className="w-full h-96 object-cover"
            />
          )}

          <div className="p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-4 py-2 bg-primary/10 text-primary rounded-full">
                {article.type === 'article' ? 'مقاله' : article.type === 'tutorial' ? 'آموزش' : 'ولاگ'}
              </span>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>{new Date(article.createdAt).toLocaleDateString('fa-IR')}</span>
              </div>
            </div>

            <h1 className="mb-6">{article.title}</h1>

            <div 
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* Images */}
            {article.images && article.images.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {article.images.map((img: string, index: number) => (
                  <ImageWithFallback
                    key={index}
                    src={img}
                    alt={`تصویر ${index + 1}`}
                    className="w-full rounded-lg"
                  />
                ))}
              </div>
            )}
          </div>
        </article>

        {/* Comments Section */}
        {article.commentsEnabled && (
          <div className="bg-white rounded-xl shadow-sm p-8">
            <div className="flex items-center gap-2 mb-6">
              <MessageCircle className="w-6 h-6 text-primary" />
              <h2>نظرات ({comments.length})</h2>
            </div>

            {/* Comment Form */}
            {currentUser ? (
              <form onSubmit={handleSubmitComment} className="mb-8">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="نظر خود را بنویسید..."
                  rows={4}
                  required
                  className="w-full px-4 py-3 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-3"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'در حال ارسال...' : 'ارسال نظر'}</span>
                </button>
              </form>
            ) : (
              <div className="mb-8 p-4 bg-secondary rounded-lg text-center">
                <p className="text-muted-foreground mb-3">برای ارسال نظر باید وارد شوید</p>
                <button
                  onClick={() => onNavigate('login')}
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  ورود / ثبت‌نام
                </button>
              </div>
            )}

            {/* Comments List */}
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-muted-foreground text-sm">در حال بارگذاری نظرات...</p>
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>هنوز نظری ثبت نشده است. اولین نفر باشید!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-4 bg-secondary rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-primary">{comment.userName}</div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
