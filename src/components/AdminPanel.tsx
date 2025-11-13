import { useState, useEffect } from 'react';
import { Users, FileText, MessageSquare, ClipboardList, Upload, Plus, Edit, Trash2, X, Eye, FileDown, UserCheck, UserX, Image as ImageIcon } from 'lucide-react';
import { apiCall } from '../utils/api';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface AdminPanelProps {
  currentUser: any;
}

export function AdminPanel({ currentUser }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'articles' | 'quizzes' | 'contacts'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [showUserModal, setShowUserModal] = useState(false);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  async function loadData() {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const data = await apiCall('/admin/users');
        setUsers(data.users || []);
      } else if (activeTab === 'articles') {
        const data = await apiCall('/articles', {}, false);
        setArticles(data.articles || []);
      } else if (activeTab === 'quizzes') {
        const data = await apiCall('/quizzes', {}, false);
        setQuizzes(data.quizzes || []);
      } else if (activeTab === 'contacts') {
        const data = await apiCall('/contact');
        setContacts(data.messages || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleMute(user: any) {
    try {
      await apiCall(`/admin/users/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isMuted: !user.isMuted })
      });
      loadData();
    } catch (error) {
      console.error('Error toggling mute:', error);
      alert('خطا در تغییر وضعیت کاربر');
    }
  }

  async function handleDeleteUser(userId: string) {
    if (!confirm('آیا از حذف این کاربر مطمئن هستید؟')) return;
    
    try {
      await apiCall(`/admin/users/${userId}`, { method: 'DELETE' });
      loadData();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('خطا در حذف کاربر');
    }
  }

  async function handleDeleteArticle(articleId: string) {
    if (!confirm('آیا از حذف این مقاله مطمئن هستید؟')) return;
    
    try {
      await apiCall(`/articles/${articleId}`, { method: 'DELETE' });
      loadData();
    } catch (error) {
      console.error('Error deleting article:', error);
      alert('خطا در حذف مقاله');
    }
  }

  function openEditUserModal(user: any) {
    setSelectedUser(user);
    setShowUserModal(true);
  }

  function openUserDetailModal(user: any) {
    setSelectedUser(user);
    setShowUserDetailModal(true);
  }

  function openEditArticleModal(article: any) {
    setSelectedArticle(article);
    setShowArticleModal(true);
  }

  return (
    <div className="min-h-screen bg-background py-6 md:py-10">
      <div className="container mx-auto px-4">
        {/* Header with Image */}
        <header className="relative bg-gradient-to-br from-primary via-green-500 to-emerald-600 rounded-3xl shadow-xl overflow-hidden mb-8">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30"></div>
          <div className="relative z-10 p-8 md:p-12 text-white">
            <h1 className="mb-2 text-white">پنل مدیریت آموزشگاه شکوفی</h1>
            <p className="text-white/90">مدیریت کاربران، محتوا و سنجش‌ها</p>
          </div>
        </header>

        {/* Tabs */}
        <div className="bg-card border border-border rounded-2xl shadow-sm mb-8 overflow-hidden">
          <nav className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-6 py-4 whitespace-nowrap transition-all border-b-2 ${
                activeTab === 'users' 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-transparent hover:bg-secondary'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>کاربران</span>
            </button>
            <button
              onClick={() => setActiveTab('articles')}
              className={`flex items-center gap-2 px-6 py-4 whitespace-nowrap transition-all border-b-2 ${
                activeTab === 'articles' 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-transparent hover:bg-secondary'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>مقالات و آموزش‌ها</span>
            </button>
            <button
              onClick={() => setActiveTab('quizzes')}
              className={`flex items-center gap-2 px-6 py-4 whitespace-nowrap transition-all border-b-2 ${
                activeTab === 'quizzes' 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-transparent hover:bg-secondary'
              }`}
            >
              <ClipboardList className="w-5 h-5" />
              <span>سنجش‌ها</span>
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`flex items-center gap-2 px-6 py-4 whitespace-nowrap transition-all border-b-2 ${
                activeTab === 'contacts' 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-transparent hover:bg-secondary'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span>پیام‌ها</span>
            </button>
          </nav>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-card border border-border rounded-2xl shadow-sm p-16 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">در حال بارگذاری...</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl shadow-sm p-6 md:p-8">
            {activeTab === 'users' && (
              <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h2 className="mb-1">مدیریت کاربران</h2>
                    <p className="text-sm text-muted-foreground">مشاهده و مدیریت کاربران سیستم</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedUser(null);
                      setShowUserModal(true);
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-md w-full sm:w-auto"
                  >
                    <Plus className="w-5 h-5" />
                    <span>کاربر جدید</span>
                  </button>
                </div>
                {users.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">کاربری یافت نشد</div>
                ) : (
                  <div className="space-y-4">
                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-right pb-3 pr-2">نام</th>
                            <th className="text-right pb-3">ایمیل</th>
                            <th className="text-right pb-3">نقش</th>
                            <th className="text-right pb-3">وضعیت</th>
                            <th className="text-right pb-3">عملیات</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((user) => (
                            <tr key={user.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                              <td className="py-4 pr-2">{user.name}</td>
                              <td className="py-4 text-sm" dir="ltr">{user.email}</td>
                              <td className="py-4">
                                <span className={`px-3 py-1.5 rounded-lg text-sm ${
                                  user.role === 'admin' 
                                    ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' 
                                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                }`}>
                                  {user.role === 'admin' ? 'ادمین' : 'کاربر'}
                                </span>
                              </td>
                              <td className="py-4">
                                <span className={`px-3 py-1.5 rounded-lg text-sm ${
                                  user.isMuted 
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' 
                                    : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                }`}>
                                  {user.isMuted ? 'محروم' : 'فعال'}
                                </span>
                              </td>
                              <td className="py-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => openUserDetailModal(user)}
                                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                    title="مشاهده جزئیات"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => openEditUserModal(user)}
                                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                    title="ویرایش"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleToggleMute(user)}
                                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                      user.isMuted 
                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200' 
                                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200'
                                    }`}
                                  >
                                    {user.isMuted ? 'فعال' : 'میوت'}
                                  </button>
                                  {user.id !== currentUser.id && (
                                    <button
                                      onClick={() => handleDeleteUser(user.id)}
                                      className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                                      title="حذف"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden space-y-3">
                      {users.map((user) => (
                        <div key={user.id} className="p-4 border border-border rounded-xl">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="mb-1">{user.name}</h3>
                              <p className="text-sm text-muted-foreground" dir="ltr">{user.email}</p>
                            </div>
                            <div className="flex gap-2">
                              <span className={`px-2 py-1 rounded text-xs ${
                                user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                              }`}>
                                {user.role === 'admin' ? 'ادمین' : 'کاربر'}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs ${
                                user.isMuted ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                              }`}>
                                {user.isMuted ? 'محروم' : 'فعال'}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => openUserDetailModal(user)}
                              className="flex-1 px-3 py-2 bg-secondary rounded-lg text-sm hover:bg-secondary/80 transition-colors"
                            >
                              جزئیات
                            </button>
                            <button
                              onClick={() => openEditUserModal(user)}
                              className="flex-1 px-3 py-2 bg-primary/10 text-primary rounded-lg text-sm hover:bg-primary/20 transition-colors"
                            >
                              ویرایش
                            </button>
                            <button
                              onClick={() => handleToggleMute(user)}
                              className={`px-3 py-2 rounded-lg text-sm ${
                                user.isMuted ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {user.isMuted ? 'فعال' : 'میوت'}
                            </button>
                            {user.id !== currentUser.id && (
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="p-2 text-destructive hover:bg-destructive/10 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {activeTab === 'articles' && (
              <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h2 className="mb-1">مدیریت مقالات و آموزش‌ها</h2>
                    <p className="text-sm text-muted-foreground">ایجاد و مدیریت محتوای آموزشی</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedArticle(null);
                      setShowArticleModal(true);
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-md w-full sm:w-auto"
                  >
                    <Plus className="w-5 h-5" />
                    <span>مقاله جدید</span>
                  </button>
                </div>
                {articles.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                    <p className="text-muted-foreground">هنوز مقاله‌ای ایجاد نشده است</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {articles.map((article) => (
                      <article key={article.id} className="p-5 border border-border rounded-2xl hover:shadow-md transition-all">
                        <div className="flex items-start gap-4">
                          {article.thumbnail ? (
                            <ImageWithFallback
                              src={article.thumbnail}
                              alt={article.title}
                              className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
                            />
                          ) : (
                            <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center flex-shrink-0">
                              <FileText className="w-10 h-10 text-primary/40" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="mb-2 line-clamp-2">{article.title}</h3>
                            <div className="flex flex-wrap items-center gap-2 text-sm mb-3">
                              <span className="px-2.5 py-1 bg-primary/10 text-primary rounded-lg">
                                {article.type === 'article' ? 'مقاله' : article.type === 'tutorial' ? 'آموزش' : 'ولاگ'}
                              </span>
                              <span className="text-muted-foreground">
                                {new Date(article.createdAt).toLocaleDateString('fa-IR')}
                              </span>
                              <span className="text-muted-foreground text-xs">
                                نظرات: {article.commentsEnabled ? 'فعال' : 'غیرفعال'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEditArticleModal(article)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors text-sm"
                              >
                                <Edit className="w-4 h-4" />
                                <span>ویرایش</span>
                              </button>
                              <button
                                onClick={() => handleDeleteArticle(article.id)}
                                className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                                title="حذف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === 'quizzes' && (
              <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h2 className="mb-1">مدیریت سنجش‌ها</h2>
                    <p className="text-sm text-muted-foreground">ایجاد و مدیریت آزمون‌های آنلاین</p>
                  </div>
                  <button
                    onClick={() => setShowQuizModal(true)}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-md w-full sm:w-auto"
                  >
                    <Plus className="w-5 h-5" />
                    <span>سنجش جدید</span>
                  </button>
                </div>
                {quizzes.length === 0 ? (
                  <div className="text-center py-12">
                    <ClipboardList className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                    <p className="text-muted-foreground">هنوز سنجشی ایجاد نشده است</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {quizzes.map((quiz) => (
                      <div key={quiz.id} className="p-5 border border-border rounded-2xl hover:shadow-md transition-all">
                        <h3 className="mb-2">{quiz.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{quiz.description}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span className="px-3 py-1 bg-secondary rounded-lg">
                            تعداد سوالات: {quiz.questions?.length || 0}
                          </span>
                          <span>{new Date(quiz.createdAt).toLocaleDateString('fa-IR')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === 'contacts' && (
              <section>
                <div className="mb-8">
                  <h2 className="mb-1">پیام‌های دریافتی</h2>
                  <p className="text-sm text-muted-foreground">مشاهده پیام‌های ارسالی کاربران</p>
                </div>
                {contacts.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                    <p className="text-muted-foreground">پیامی دریافت نشده است</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contacts.map((contact) => (
                      <div key={contact.id} className="p-5 border border-border rounded-2xl hover:shadow-md transition-all">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                          <div>
                            <h3 className="mb-1">{contact.name}</h3>
                            <p className="text-sm text-muted-foreground" dir="ltr">{contact.email}</p>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(contact.createdAt).toLocaleDateString('fa-IR')}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{contact.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showUserModal && <UserEditModal user={selectedUser} onClose={() => { setShowUserModal(false); loadData(); }} />}
      {showArticleModal && <ArticleEditModal article={selectedArticle} onClose={() => { setShowArticleModal(false); loadData(); }} />}
      {showQuizModal && <QuizCreateModal onClose={() => { setShowQuizModal(false); loadData(); }} />}
      {showUserDetailModal && <UserDetailModal user={selectedUser} onClose={() => setShowUserDetailModal(false)} />}
    </div>
  );
}

// User Detail Modal with Report Cards and Reports
function UserDetailModal({ user, onClose }: { user: any; onClose: () => void }) {
  const [reportCards, setReportCards] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    try {
      const [cardsData, reportsData] = await Promise.all([
        apiCall(`/report-cards/${user.id}`),
        apiCall(`/reports/${user.id}`)
      ]);

      setReportCards(cardsData.reportCards || []);
      setReports(reportsData.reports || []);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteReportCard(cardId: string) {
    if (!confirm('آیا از حذف این کارنامه مطمئن هستید؟')) return;
    
    try {
      await apiCall(`/report-cards/${user.id}/${cardId}`, { method: 'DELETE' });
      loadUserData();
    } catch (error) {
      console.error('Error deleting report card:', error);
      alert('خطا در حذف کارنامه');
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-4xl w-full my-8 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="mb-1">جزئیات کاربر</h2>
            <p className="text-sm text-muted-foreground">{user.name} - {user.email}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">در حال بارگذاری...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* User Info Card */}
            <div className="p-5 bg-secondary rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">نام</p>
                  <p>{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">ایمیل</p>
                  <p className="text-sm" dir="ltr">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">وضعیت</p>
                  <span className={`inline-block px-3 py-1.5 rounded-lg text-sm ${
                    user.isMuted ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {user.isMuted ? 'محروم' : 'فعال'}
                  </span>
                </div>
              </div>
            </div>

            {/* Report Cards Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3>کارنامه‌ها ({reportCards.length}/3)</h3>
                {reportCards.length < 3 && (
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors text-sm shadow-sm"
                  >
                    <Upload className="w-4 h-4" />
                    <span>آپلود کارنامه</span>
                  </button>
                )}
              </div>
              {reportCards.length === 0 ? (
                <div className="text-center py-12 bg-secondary rounded-xl">
                  <FileText className="w-14 h-14 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-muted-foreground text-sm">هنوز کارنامه‌ای آپلود نشده است</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reportCards.map((card) => (
                    <div key={card.id} className="flex items-center justify-between p-4 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="w-6 h-6 text-primary flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="mb-1 truncate">{card.fileName}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(card.uploadedAt).toLocaleDateString('fa-IR')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {card.fileUrl && (
                          <a
                            href={card.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-card rounded-lg transition-colors"
                            title="دانلود"
                          >
                            <FileDown className="w-5 h-5 text-primary" />
                          </a>
                        )}
                        <button
                          onClick={() => handleDeleteReportCard(card.id)}
                          className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reports Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3>گزارش‌ها ({reports.length})</h3>
                <button
                  onClick={() => setShowReportModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors text-sm shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>گزارش جدید</span>
                </button>
              </div>
              {reports.length === 0 ? (
                <div className="text-center py-12 bg-secondary rounded-xl">
                  <FileText className="w-14 h-14 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-muted-foreground text-sm">هنوز گزارشی ثبت نشده است</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reports.map((report) => (
                    <div key={report.id} className="p-5 border border-border rounded-xl">
                      <h4 className="mb-2">{report.title}</h4>
                      <div className="text-sm text-muted-foreground mb-2"
                        dangerouslySetInnerHTML={{ __html: report.content }}
                      />
                      <p className="text-xs text-muted-foreground">
                        {new Date(report.createdAt).toLocaleDateString('fa-IR')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {showUploadModal && (
          <UploadReportCardModal
            userId={user.id}
            onClose={() => {
              setShowUploadModal(false);
              loadUserData();
            }}
          />
        )}

        {showReportModal && (
          <CreateReportModal
            userId={user.id}
            onClose={() => {
              setShowReportModal(false);
              loadUserData();
            }}
          />
        )}
      </div>
    </div>
  );
}

// Upload Report Card Modal
function UploadReportCardModal({ userId, onClose }: { userId: string; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const fileData = reader.result as string;
        
        await apiCall(`/report-cards/${userId}/upload`, {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            fileData,
            fileType: file.type
          })
        });

        alert('کارنامه با موفقیت آپلود شد');
        onClose();
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading report card:', error);
      alert('خطا در آپلود کارنامه');
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3>آپلود کارنامه</h3>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="space-y-5">
          <div>
            <label htmlFor="report-file" className="block mb-2">انتخاب فایل (PDF, JPG, PNG)</label>
            <input
              id="report-file"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {file && (
              <p className="text-sm text-muted-foreground mt-2">
                فایل انتخاب شده: {file.name}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || !file}
              className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
            >
              {loading ? 'در حال آپلود...' : 'آپلود'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Create Report Modal
function CreateReportModal({ userId, onClose }: { userId: string; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await apiCall(`/reports/${userId}`, {
        method: 'POST',
        body: JSON.stringify({ title, content })
      });

      alert('گزارش با موفقیت ثبت شد');
      onClose();
    } catch (error) {
      console.error('Error creating report:', error);
      alert('خطا در ثبت گزارش');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3>ایجاد گزارش جدید</h3>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="report-title" className="block mb-2">عنوان گزارش</label>
            <input
              id="report-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="عنوان گزارش را وارد کنید"
            />
          </div>

          <div>
            <label htmlFor="report-content" className="block mb-2">محتوای گزارش</label>
            <textarea
              id="report-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={6}
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="محتوای گزارش را وارد کنید..."
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
            >
              {loading ? 'در حال ثبت...' : 'ثبت گزارش'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// User Edit Modal
function UserEditModal({ user, onClose }: { user: any; onClose: () => void }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(user?.role || 'user');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (user) {
        // Update existing user
        const updates: any = { name, role };
        if (password) updates.password = password;

        await apiCall(`/admin/users/${user.id}`, {
          method: 'PUT',
          body: JSON.stringify(updates)
        });

        alert('کاربر با موفقیت بروزرسانی شد');
      } else {
        // Create new user
        if (!password || password.length < 6) {
          alert('رمز عبور باید حداقل 6 کاراکتر باشد');
          setLoading(false);
          return;
        }

        await apiCall('/admin/create-user', {
          method: 'POST',
          body: JSON.stringify({ email, name, password })
        });

        alert('کاربر با موفقیت ایجاد شد');
      }
      
      onClose();
    } catch (error: any) {
      console.error('Error saving user:', error);
      alert(error.message || 'خطا در ذخیره کاربر');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2>{user ? 'ویرایش کاربر' : 'کاربر جدید'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="user-name" className="block mb-2">نام</label>
            <input
              id="user-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="user-email" className="block mb-2">ایمیل</label>
            <input
              id="user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              dir="ltr"
            />
          </div>

          <div>
            <label htmlFor="user-password" className="block mb-2">
              رمز عبور {user ? '(اختیاری)' : '(حداقل 6 کاراکتر)'}
            </label>
            <input
              id="user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!user}
              minLength={user ? 0 : 6}
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              dir="ltr"
              placeholder={user ? 'برای تغییر وارد کنید' : 'رمز عبور را وارد کنید'}
            />
          </div>

          {user && (
            <div>
              <label htmlFor="user-role" className="block mb-2">نقش</label>
              <select
                id="user-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="user">کاربر</option>
                <option value="admin">ادمین</option>
              </select>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
            >
              {loading ? 'در حال ذخیره...' : user ? 'ذخیره تغییرات' : 'ایجاد کاربر'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Article Edit Modal با قابلیت آپلود تصویر
function ArticleEditModal({ article, onClose }: { article: any; onClose: () => void }) {
  const [title, setTitle] = useState(article?.title || '');
  const [content, setContent] = useState(article?.content || '');
  const [type, setType] = useState(article?.type || 'article');
  const [commentsEnabled, setCommentsEnabled] = useState(article?.commentsEnabled !== false);
  const [thumbnail, setThumbnail] = useState(article?.thumbnail || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const fileData = reader.result as string;
        
        const response = await apiCall('/upload-media', {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            fileData,
            fileType: file.type
          })
        });

        setThumbnail(response.url);
        alert('تصویر با موفقیت آپلود شد');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('خطا در آپلود تصویر');
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const data = { title, content, type, commentsEnabled, thumbnail };

      if (article) {
        await apiCall(`/articles/${article.id}`, {
          method: 'PUT',
          body: JSON.stringify(data)
        });
      } else {
        await apiCall('/articles', {
          method: 'POST',
          body: JSON.stringify(data)
        });
      }

      alert(article ? 'مقاله با موفقیت بروزرسانی شد' : 'مقاله با موفقیت ایجاد شد');
      onClose();
    } catch (error) {
      console.error('Error saving article:', error);
      alert('خطا در ذخیره مقاله');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-3xl w-full my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2>{article ? 'ویرایش مقاله' : 'مقاله جدید'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="article-title" className="block mb-2">عنوان</label>
            <input
              id="article-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="عنوان مقاله را وارد کنید"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="article-type" className="block mb-2">نوع</label>
              <select
                id="article-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="article">مقاله</option>
                <option value="tutorial">آموزش</option>
                <option value="vlog">ولاگ</option>
              </select>
            </div>

            <div>
              <label htmlFor="article-image" className="block mb-2">تصویر شاخص</label>
              <div className="relative">
                <input
                  id="article-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {uploadingImage && (
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {thumbnail && (
            <div className="relative">
              <label className="block mb-2">پیش‌نمایش تصویر</label>
              <div className="relative w-full h-48 rounded-xl overflow-hidden border border-border">
                <ImageWithFallback
                  src={thumbnail}
                  alt="تصویر مقاله"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setThumbnail('')}
                  className="absolute top-2 left-2 p-2 bg-destructive text-white rounded-lg hover:bg-destructive/90 transition-colors"
                  title="حذف تصویر"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="article-content" className="block mb-2">محتوا</label>
            <textarea
              id="article-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={10}
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="محتوای مقاله را وارد کنید..."
            />
          </div>

          <div className="flex items-center gap-3 p-4 bg-secondary rounded-xl">
            <input
              type="checkbox"
              id="commentsEnabled"
              checked={commentsEnabled}
              onChange={(e) => setCommentsEnabled(e.target.checked)}
              className="w-5 h-5 rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="commentsEnabled" className="cursor-pointer">فعال‌سازی نظرات</label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
            >
              {loading ? 'در حال ذخیره...' : article ? 'ذخیره تغییرات' : 'ایجاد مقاله'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Quiz Create Modal
function QuizCreateModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quizType, setQuizType] = useState<'assessment' | 'poll'>('assessment');
  const [questions, setQuestions] = useState<any[]>([{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  const [loading, setLoading] = useState(false);

  function addQuestion() {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }]);
  }

  function updateQuestion(index: number, field: string, value: any) {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  }

  function updateOption(questionIndex: number, optionIndex: number, value: string) {
    const newQuestions = [...questions];
    newQuestions[questionIndex].options[optionIndex] = value;
    setQuestions(newQuestions);
  }

  function removeQuestion(index: number) {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await apiCall('/quizzes', {
        method: 'POST',
        body: JSON.stringify({ title, description, quiz_type: quizType, questions })
      });

      alert(quizType === 'assessment' ? 'سنجش با موفقیت ایجاد شد' : 'نظرسنجی با موفقیت ایجاد شد');
      onClose();
    } catch (error) {
      console.error('Error creating quiz:', error);
      alert('خطا در ایجاد سنجش');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-4xl w-full my-8 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2>ایجاد سنجش / نظرسنجی جدید</h2>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="quiz-type" className="block mb-2">نوع</label>
            <select
              id="quiz-type"
              value={quizType}
              onChange={(e) => setQuizType(e.target.value as 'assessment' | 'poll')}
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="assessment">سنجش (با نمره)</option>
              <option value="poll">نظرسنجی (بدون نمره)</option>
            </select>
          </div>

          <div>
            <label htmlFor="quiz-title" className="block mb-2">عنوان {quizType === 'assessment' ? 'سنجش' : 'نظرسنجی'}</label>
            <input
              id="quiz-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="عنوان سنجش را وارد کنید"
            />
          </div>

          <div>
            <label htmlFor="quiz-description" className="block mb-2">توضیحات</label>
            <textarea
              id="quiz-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={3}
              className="w-full px-4 py-3 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="توضیحات سنجش را وارد کنید..."
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3>سوالات ({questions.length})</h3>
              <button
                type="button"
                onClick={addQuestion}
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن سوال</span>
              </button>
            </div>

            <div className="space-y-6">
              {questions.map((q, qIndex) => (
                <div key={qIndex} className="p-5 border border-border rounded-xl bg-secondary/50">
                  <div className="flex items-start justify-between mb-4">
                    <h4>سوال {qIndex + 1}</h4>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIndex)}
                        className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor={`question-${qIndex}`} className="block mb-2 text-sm">متن سوال</label>
                      <input
                        id={`question-${qIndex}`}
                        type="text"
                        value={q.question}
                        onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                        required
                        className="w-full px-4 py-2.5 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="سوال را وارد کنید"
                      />
                    </div>

                    <div>
                      <label className="block mb-2 text-sm">گزینه‌ها</label>
                      <div className="space-y-2">
                        {q.options.map((option: string, oIndex: number) => (
                          <div key={oIndex} className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`correct-${qIndex}`}
                              checked={q.correctAnswer === oIndex}
                              onChange={() => updateQuestion(qIndex, 'correctAnswer', oIndex)}
                              className="w-5 h-5 text-primary focus:ring-primary"
                              title="پاسخ صحیح"
                            />
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                              required
                              className="flex-1 px-4 py-2.5 bg-input-background rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                              placeholder={`گزینه ${oIndex + 1}`}
                            />
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        گزینه صحیح را با کلیک بر روی دکمه رادیویی مشخص کنید
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
            >
              {loading ? 'در حال ایجاد...' : 'ایجاد سنجش'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-secondary rounded-xl hover:bg-secondary/80 transition-colors"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
