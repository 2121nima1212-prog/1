import { useState, useEffect } from 'react';
import { ClipboardList, CheckCircle, XCircle, ArrowRight, Trophy, Target, BarChart3 } from 'lucide-react';
import { apiCall } from '../utils/api';

interface QuizPageProps {
  currentUser: any;
  onNavigate: (page: string) => void;
}

export function QuizPage({ currentUser, onNavigate }: QuizPageProps) {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completedQuizzes, setCompletedQuizzes] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'assessment' | 'poll'>('assessment');

  useEffect(() => {
    loadQuizzes();
    if (currentUser) {
      loadCompletedQuizzes();
    }
  }, [currentUser]);

  async function loadQuizzes() {
    try {
      const data = await apiCall('/quizzes', {}, false);
      setQuizzes(data.quizzes || []);
    } catch (error) {
      console.error('Error loading quizzes:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadCompletedQuizzes() {
    try {
      const data = await apiCall(`/quiz-results/${currentUser.id}`, {}, true);
      setCompletedQuizzes(data.completedQuizIds || []);
    } catch (error) {
      console.error('Error loading completed quizzes:', error);
    }
  }

  async function handleSubmitQuiz() {
    if (!currentUser) {
      alert('برای شرکت در سنجش باید وارد شوید');
      onNavigate('login');
      return;
    }

    const totalQuestions = selectedQuiz.questions.length;
    if (Object.keys(answers).length !== totalQuestions) {
      alert('لطفاً به تمام سوالات پاسخ دهید');
      return;
    }

    // چک کردن اینکه اگر سنجش است و قبلاً شرکت کرده
    if (selectedQuiz.quiz_type === 'assessment' && completedQuizzes.includes(selectedQuiz.id)) {
      alert('شما قبلاً در این سنجش شرکت کرده‌اید');
      return;
    }

    setSubmitting(true);
    try {
      const answerArray = selectedQuiz.questions.map((_: any, index: number) => answers[index]);
      const data = await apiCall(`/quizzes/${selectedQuiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: answerArray })
      });

      setResult(data.result);
      
      // اگر سنجش بود، به لیست سنجش‌های تکمیل شده اضافه کن
      if (selectedQuiz.quiz_type === 'assessment') {
        setCompletedQuizzes([...completedQuizzes, selectedQuiz.id]);
      }
    } catch (error: any) {
      console.error('Error submitting quiz:', error);
      alert(error.message || 'خطا در ثبت پاسخ‌ها');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSelectAnswer(questionIndex: number, optionIndex: number) {
    setAnswers({ ...answers, [questionIndex]: optionIndex });
  }

  function handleBackToList() {
    setSelectedQuiz(null);
    setAnswers({});
    setResult(null);
  }

  function handleSelectQuiz(quiz: any) {
    // چک کردن اینکه آیا قبلاً در سنجش شرکت کرده یا نه
    if (quiz.quiz_type === 'assessment' && completedQuizzes.includes(quiz.id)) {
      if (!confirm('شما قبلاً در این سنجش شرکت کرده‌اید. آیا می‌خواهید نتایج قبلی را ببینید؟')) {
        return;
      }
      // نمایش نتایج قبلی اینجا می‌تواند پیاده شود
      alert('نمایش نتایج قبلی به زودی اضافه می‌شود');
      return;
    }
    
    setSelectedQuiz(quiz);
  }

  const assessments = quizzes.filter(q => q.quiz_type === 'assessment' || !q.quiz_type);
  const polls = quizzes.filter(q => q.quiz_type === 'poll');

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (result) {
    const percentage = (result.correctAnswers / result.totalQuestions) * 100;
    const isPassed = percentage >= 50;
    const isAssessment = selectedQuiz.quiz_type === 'assessment' || !selectedQuiz.quiz_type;

    return (
      <div className="min-h-screen bg-background py-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="bg-card border border-border rounded-3xl shadow-xl p-8 md:p-12 text-center">
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
              isAssessment 
                ? (isPassed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30')
                : 'bg-blue-100 dark:bg-blue-900/30'
            }`}>
              {isAssessment ? (
                isPassed ? (
                  <Trophy className="w-12 h-12 text-green-600 dark:text-green-400" />
                ) : (
                  <Target className="w-12 h-12 text-red-600 dark:text-red-400" />
                )
              ) : (
                <BarChart3 className="w-12 h-12 text-blue-600 dark:text-blue-400" />
              )}
            </div>

            <h1 className="mb-4">
              {isAssessment 
                ? (isPassed ? 'تبریک! شما قبول شدید' : 'متأسفانه قبول نشدید')
                : 'نظرسنجی با موفقیت ثبت شد'}
            </h1>
            <p className="text-muted-foreground mb-8 text-lg">
              نتیجه {isAssessment ? 'سنجش' : 'نظرسنجی'} "{selectedQuiz.title}"
            </p>

            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="p-6 bg-secondary rounded-2xl">
                <div className="text-3xl mb-2 text-primary">{result.correctAnswers}</div>
                <p className="text-sm text-muted-foreground">پاسخ صحیح</p>
              </div>
              <div className="p-6 bg-secondary rounded-2xl">
                <div className="text-3xl mb-2 text-destructive">{result.wrongAnswers}</div>
                <p className="text-sm text-muted-foreground">پاسخ غلط</p>
              </div>
              <div className="p-6 bg-secondary rounded-2xl">
                <div className="text-3xl mb-2 text-foreground">{Math.round(percentage)}%</div>
                <p className="text-sm text-muted-foreground">درصد</p>
              </div>
            </div>

            {!isAssessment && (
              <p className="text-muted-foreground mb-6">
                از شرکت شما در این نظرسنجی سپاسگزاریم. نتایج برای بهبود کیفیت آموزشی استفاده خواهد شد.
              </p>
            )}

            <button
              onClick={handleBackToList}
              className="px-8 py-4 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all shadow-md"
            >
              بازگشت به لیست
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (selectedQuiz) {
    const isCompleted = completedQuizzes.includes(selectedQuiz.id);
    const isAssessment = selectedQuiz.quiz_type === 'assessment' || !selectedQuiz.quiz_type;
    
    return (
      <div className="min-h-screen bg-background py-10">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-card border border-border rounded-3xl shadow-xl p-8 md:p-12">
            <button
              onClick={handleBackToList}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <ArrowRight className="w-5 h-5" />
              <span>بازگشت</span>
            </button>

            {isAssessment && isCompleted && (
              <div className="mb-6 p-4 bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-xl">
                <p className="text-amber-800 dark:text-amber-200">
                  ⚠️ شما قبلاً در این سنجش شرکت کرده‌اید و نمی‌توانید مجدداً شرکت کنید.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 mb-4">
              <h1 className="flex-1">{selectedQuiz.title}</h1>
              <span className={`px-4 py-2 rounded-xl text-sm ${
                isAssessment 
                  ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                  : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
              }`}>
                {isAssessment ? 'سنجش' : 'نظرسنجی'}
              </span>
            </div>
            
            <p className="text-muted-foreground mb-8">{selectedQuiz.description}</p>

            <div className="space-y-8">
              {selectedQuiz.questions.map((question: any, qIndex: number) => (
                <div key={qIndex} className="p-6 bg-secondary rounded-2xl">
                  <h3 className="mb-5">
                    سوال {qIndex + 1}: {question.question}
                  </h3>
                  <div className="space-y-3">
                    {question.options.map((option: string, oIndex: number) => (
                      <label
                        key={oIndex}
                        className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                          answers[qIndex] === oIndex
                            ? 'bg-primary/10 border-2 border-primary'
                            : 'bg-card border-2 border-border hover:border-primary/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${qIndex}`}
                          checked={answers[qIndex] === oIndex}
                          onChange={() => handleSelectAnswer(qIndex, oIndex)}
                          disabled={isAssessment && isCompleted}
                          className="w-5 h-5 text-primary focus:ring-primary"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <button
                onClick={handleSubmitQuiz}
                disabled={submitting || Object.keys(answers).length !== selectedQuiz.questions.length || (isAssessment && isCompleted)}
                className="px-10 py-4 bg-gradient-to-r from-primary to-green-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'در حال ارسال...' : 'ثبت پاسخ‌ها'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuizzes = activeTab === 'assessment' ? assessments : polls;

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="container mx-auto px-4">
        <header className="bg-gradient-to-br from-primary via-green-500 to-emerald-600 rounded-3xl shadow-xl p-8 md:p-12 text-white mb-8">
          <h1 className="mb-3 text-white flex items-center gap-3">
            <ClipboardList className="w-10 h-10" />
            سنجش‌ها و نظرسنجی‌های آموزشگاه شکوفی
          </h1>
          <p className="text-white/90 text-lg">
            آزمون‌های آنلاین و نظرسنجی‌ها برای ارزیابی و بهبود کیفیت
          </p>
        </header>

        {/* Tabs */}
        <div className="bg-card border border-border rounded-2xl shadow-sm mb-8 overflow-hidden">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('assessment')}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 transition-all border-b-2 ${
                activeTab === 'assessment' 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-transparent hover:bg-secondary'
              }`}
            >
              <Trophy className="w-5 h-5" />
              <span>سنجش‌ها ({assessments.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('poll')}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 transition-all border-b-2 ${
                activeTab === 'poll' 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-transparent hover:bg-secondary'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span>نظرسنجی‌ها ({polls.length})</span>
            </button>
          </nav>
        </div>

        {currentQuizzes.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl shadow-sm p-16 text-center">
            <ClipboardList className="w-20 h-20 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="mb-2">
              {activeTab === 'assessment' ? 'سنجشی وجود ندارد' : 'نظرسنجی وجود ندارد'}
            </h3>
            <p className="text-muted-foreground">
              به زودی {activeTab === 'assessment' ? 'سنجش‌های' : 'نظرسنجی‌های'} جدید اضافه خواهد شد
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentQuizzes.map((quiz) => {
              const isCompleted = completedQuizzes.includes(quiz.id);
              const isAssessment = quiz.quiz_type === 'assessment' || !quiz.quiz_type;
              
              return (
                <article
                  key={quiz.id}
                  className={`bg-card border border-border rounded-2xl shadow-sm p-6 hover:shadow-lg transition-all ${
                    isCompleted && isAssessment ? 'opacity-70' : 'cursor-pointer'
                  }`}
                  onClick={() => handleSelectQuiz(quiz)}
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${
                    isAssessment 
                      ? 'from-primary/20 to-primary/10' 
                      : 'from-blue-500/20 to-blue-500/10'
                  } rounded-xl flex items-center justify-center mb-4`}>
                    {isAssessment ? (
                      <ClipboardList className="w-7 h-7 text-primary" />
                    ) : (
                      <BarChart3 className="w-7 h-7 text-blue-600" />
                    )}
                  </div>
                  
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="flex-1">{quiz.title}</h3>
                    {isCompleted && isAssessment && (
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mr-2" />
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{quiz.description}</p>
                  
                  <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                    <span className={`px-3 py-1.5 rounded-lg ${
                      isAssessment 
                        ? 'bg-secondary' 
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    }`}>
                      {quiz.questions?.length || 0} سوال
                    </span>
                    <div className="flex items-center gap-2">
                      {isCompleted && isAssessment && (
                        <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
                          تکمیل شده
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        {new Date(quiz.createdAt).toLocaleDateString('fa-IR')}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
