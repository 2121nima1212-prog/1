import { useState } from "react";
import {
  Menu,
  X,
  User,
  LogOut,
  Moon,
  Sun,
  GraduationCap,
} from "lucide-react";

interface HeaderProps {
  currentUser: any;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({
  currentUser,
  onNavigate,
  onLogout,
  isDark,
  onToggleTheme,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-card/95">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div
            className="cursor-pointer flex items-center gap-3"
            onClick={() => onNavigate("home")}
          >
            <div className="w-11 h-11 bg-gradient-to-br from-primary to-green-600 rounded-xl flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl leading-none mb-0.3">
                آموزشگاه شکوفی
              </span>
              <span className="text-xs text-muted-foreground leading-none">
                سیستم جامع آموزشی
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => onNavigate("home")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              صفحه اصلی
            </button>
            <button
              onClick={() => onNavigate("articles")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              مقالات
            </button>
            <button
              onClick={() => onNavigate("tutorials")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              آموزش‌ها
            </button>
            <button
              onClick={() => onNavigate("vlogs")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              ولاگ‌ها
            </button>
            <button
              onClick={() => onNavigate("quizzes")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              سنجش‌ها
            </button>
            <button
              onClick={() => onNavigate("dictionary")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              دیکشنری
            </button>
            <button
              onClick={() => onNavigate("contact")}
              className="px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              تماس با ما
            </button>
          </nav>

          {/* User Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 hover:bg-secondary rounded-lg transition-colors"
              title={isDark ? "حالت روشن" : "حالت تاریک"}
            >
              {isDark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onNavigate(
                      currentUser.role === "admin"
                        ? "admin"
                        : "dashboard",
                    )
                  }
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                >
                  <User className="w-4 h-4" />
                  <span>
                    {currentUser.name || currentUser.email}
                  </span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-2.5 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                  title="خروج"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate("login")}
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
              >
                واردشدن
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="lg:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  onNavigate("home");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                صفحه اصلی
              </button>
              <button
                onClick={() => {
                  onNavigate("articles");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                مقالات
              </button>
              <button
                onClick={() => {
                  onNavigate("tutorials");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                آموزش‌ها
              </button>
              <button
                onClick={() => {
                  onNavigate("vlogs");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                ولاگ‌ها
              </button>
              <button
                onClick={() => {
                  onNavigate("quizzes");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                سنجش‌ها
              </button>
              <button
                onClick={() => {
                  onNavigate("dictionary");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                دیکشنری
              </button>
              <button
                onClick={() => {
                  onNavigate("contact");
                  setIsMenuOpen(false);
                }}
                className="text-right py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                تماس با ما
              </button>

              <div className="border-t border-border my-2"></div>

              <button
                onClick={() => {
                  onToggleTheme();
                }}
                className="flex items-center gap-2 py-2.5 px-3 rounded-lg hover:bg-secondary transition-colors"
              >
                {isDark ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
                <span>
                  {isDark ? "حالت روشن" : "حالت تاریک"}
                </span>
              </button>

              {currentUser ? (
                <>
                  <button
                    onClick={() => {
                      onNavigate(
                        currentUser.role === "admin"
                          ? "admin"
                          : "dashboard",
                      );
                      setIsMenuOpen(false);
                    }}
                    className="text-right py-2.5 px-4 bg-primary text-primary-foreground rounded-lg mt-2"
                  >
                    {currentUser.name || currentUser.email}
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-right py-2.5 px-3 text-destructive rounded-lg hover:bg-destructive/10"
                  >
                    خروج
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    onNavigate("login");
                    setIsMenuOpen(false);
                  }}
                  className="py-2.5 px-4 bg-primary text-primary-foreground rounded-lg mt-2"
                >
                  وارد شدن
                </button>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}