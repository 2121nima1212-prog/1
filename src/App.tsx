import { useState, useEffect } from 'react';
import { createClient } from './utils/supabase/client';
import { apiCall } from './utils/api';

// Components
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { UserDashboard } from './components/UserDashboard';
import { AdminPanel } from './components/AdminPanel';
import { ArticlesPage } from './components/ArticlesPage';
import { ArticleDetail } from './components/ArticleDetail';
import { QuizPage } from './components/QuizPage';
import { ContactPage } from './components/ContactPage';
import { DictionaryPage } from './components/DictionaryPage';
import { SetupHelper } from './components/SetupHelper';
import { NotFoundPage } from './components/NotFoundPage';

type Page = 'home' | 'login' | 'dashboard' | 'admin' | 'articles' | 'tutorials' | 'vlogs' | 'article' | 'quizzes' | 'contact' | 'dictionary' | '404';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
    checkSession();
  }, []);

  function toggleTheme() {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  async function checkSession() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        localStorage.setItem('access_token', session.access_token);
        const userData = await apiCall('/me', {}, true);
        setCurrentUser(userData.user);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleNavigate(page: string, data?: any) {
    if (page === 'article' && data) {
      setSelectedArticle(data);
      setCurrentPage('article');
    } else {
      setCurrentPage(page as Page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleLogin(user: any) {
    setCurrentUser(user);
    // فقط ادمین‌های مشخص می‌توانند به پنل ادمین دسترسی داشته باشند
    const allowedAdmins = ['admin@gmail.com', 'admin1@gmail.com'];
    if (user.role === 'admin' && allowedAdmins.includes(user.email)) {
      setCurrentPage('admin');
    } else {
      setCurrentPage('dashboard');
    }
  }

  function handleLogout() {
    supabase.auth.signOut();
    localStorage.removeItem('access_token');
    setCurrentUser(null);
    setCurrentPage('home');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <SetupHelper />
      
      <Header 
        currentUser={currentUser} 
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage onNavigate={handleNavigate} currentUser={currentUser} />
        )}

        {currentPage === 'login' && (
          <LoginPage onLogin={handleLogin} onNavigate={handleNavigate} />
        )}

        {currentPage === 'dashboard' && currentUser && (
          <UserDashboard currentUser={currentUser} />
        )}

        {currentPage === 'admin' && currentUser?.role === 'admin' && 
          ['admin@gmail.com', 'admin1@gmail.com'].includes(currentUser.email) && (
          <AdminPanel currentUser={currentUser} />
        )}
        
        {currentPage === 'admin' && (!currentUser || currentUser.role !== 'admin' || 
          !['admin@gmail.com', 'admin1@gmail.com'].includes(currentUser.email)) && (
          <NotFoundPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'articles' && (
          <ArticlesPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'tutorials' && (
          <ArticlesPage type="tutorial" onNavigate={handleNavigate} />
        )}

        {currentPage === 'vlogs' && (
          <ArticlesPage type="vlog" onNavigate={handleNavigate} />
        )}

        {currentPage === 'article' && selectedArticle && (
          <ArticleDetail 
            article={selectedArticle} 
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'quizzes' && (
          <QuizPage currentUser={currentUser} onNavigate={handleNavigate} />
        )}

        {currentPage === 'contact' && (
          <ContactPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'dictionary' && (
          <DictionaryPage currentUser={currentUser} />
        )}

        {currentPage === '404' && (
          <NotFoundPage onNavigate={handleNavigate} />
        )}
      </main>

      <Footer />
    </div>
  );
}
