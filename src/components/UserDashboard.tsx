import { useState, useEffect } from 'react';
import { FileText, Award, TrendingUp, Download } from 'lucide-react';
import { apiCall } from '../utils/api';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface UserDashboardProps {
  currentUser: any;
}

export function UserDashboard({ currentUser }: UserDashboardProps) {
  const [reportCards, setReportCards] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [quizResults, setQuizResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    try {
      const [cardsData, reportsData, resultsData] = await Promise.all([
        apiCall(`/report-cards/${currentUser.id}`),
        apiCall(`/reports/${currentUser.id}`),
        apiCall(`/quiz-results/${currentUser.id}`)
      ]);

      setReportCards(cardsData.reportCards || []);
      setReports(reportsData.reports || []);
      setQuizResults(resultsData.results || []);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary py-4 md:py-8">
      <div className="container mx-auto px-4">
        {/* Header with Image */}
        <div className="relative bg-white rounded-xl shadow-sm overflow-hidden mb-6">
          <div className="relative h-32 md:h-48">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1636772523547-5577d04e8dc1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwZWR1Y2F0aW9uJTIwZGFzaGJvYXJkfGVufDF8fHx8MTc2MjMzMjExOXww&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Student Dashboard"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/20"></div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-white">
            <h1 className="mb-1 md:mb-2 text-white">داشبورد کاربری</h1>
            <p className="text-sm md:text-base text-white/90">
              خوش آمدید، {currentUser.name || currentUser.email}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl mb-1">{reportCards.length}</div>
                <p className="text-sm text-muted-foreground">کارنامه</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Award className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl mb-1">{quizResults.length}</div>
                <p className="text-sm text-muted-foreground">سنجش شرکت‌کرده</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl mb-1">{reports.length}</div>
                <p className="text-sm text-muted-foreground">گزارش</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Report Cards */}
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <h2 className="mb-4 md:mb-6">کارنامه‌ها</h2>
            {reportCards.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm md:text-base">هنوز کارنامه‌ای آپلود نشده است</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reportCards.map((card) => (
                  <div
                    key={card.id}
                    className="flex items-center justify-between p-3 md:p-4 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 truncate text-sm md:text-base">{card.fileName}</div>
                        <p className="text-xs md:text-sm text-muted-foreground">
                          {new Date(card.uploadedAt).toLocaleDateString('fa-IR')}
                        </p>
                      </div>
                    </div>
                    {card.fileUrl && (
                      <a
                        href={card.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-white rounded-lg transition-colors flex-shrink-0"
                        title="دانلود"
                      >
                        <Download className="w-5 h-5 text-primary" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quiz Results */}
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <h2 className="mb-4 md:mb-6">نتایج سنجش‌ها</h2>
            {quizResults.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Award className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm md:text-base">هنوز در سنجشی شرکت نکرده‌اید</p>
              </div>
            ) : (
              <div className="space-y-3">
                {quizResults.map((result, index) => {
                  const percentage = Math.round((result.score / result.totalQuestions) * 100);
                  return (
                    <div
                      key={index}
                      className="p-3 md:p-4 bg-secondary rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-sm md:text-base">سنجش شماره {index + 1}</div>
                        <div className={`px-2 md:px-3 py-1 rounded-full text-xs md:text-sm ${
                          percentage >= 70 ? 'bg-green-100 text-green-700' :
                          percentage >= 50 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {percentage}%
                        </div>
                      </div>
                      <div className="text-xs md:text-sm text-muted-foreground">
                        {result.score} از {result.totalQuestions} سوال صحیح
                      </div>
                      <div className="text-xs md:text-sm text-muted-foreground mt-1">
                        {new Date(result.completedAt).toLocaleDateString('fa-IR')}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Reports */}
        <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 mt-4 md:mt-6">
          <h2 className="mb-4 md:mb-6">گزارش‌های اختصاصی</h2>
          {reports.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-4 opacity-20" />
              <p className="text-sm md:text-base">هنوز گزارشی برای شما ثبت نشده است</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 border border-border rounded-lg hover:border-primary transition-colors"
                >
                  <h3 className="mb-2 text-base md:text-lg">{report.title}</h3>
                  <div className="text-sm md:text-base text-muted-foreground mb-3"
                    dangerouslySetInnerHTML={{ __html: report.content }}
                  />
                  <p className="text-xs md:text-sm text-muted-foreground">
                    {new Date(report.createdAt).toLocaleDateString('fa-IR')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Message */}
        {currentUser.isMuted && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-4 md:p-6 mt-4 md:mt-6">
            <h3 className="mb-2">محدودیت دسترسی</h3>
            <p className="text-sm md:text-base">
              شما در حال حاضر از شرکت در سنجش‌ها و ارسال نظرات محروم شده‌اید.
              برای اطلاعات بیشتر با ادمین تماس بگیرید.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
