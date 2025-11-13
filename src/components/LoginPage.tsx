import { useState } from "react";
import { LogIn, GraduationCap } from "lucide-react";
import { createClient } from "../utils/supabase/client";
import { apiCall } from "../utils/api";

interface LoginPageProps {
  onLogin: (user: any) => void;
  onNavigate: (page: string) => void;
}

export function LoginPage({
  onLogin,
  onNavigate,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [setupLoading, setSetupLoading] = useState(false);

  const supabase = createClient();

  async function handleSetupAdmins() {
    setSetupLoading(true);
    setError("");
    try {
      await apiCall("/setup-admins", { method: "POST" }, false);
      alert("");
    } catch (err: any) {
      console.error("Setup error:", err);
      setError("");
    } finally {
      setSetupLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (signInError) throw signInError;

      localStorage.setItem(
        "access_token",
        signInData.session.access_token,
      );

      const userData = await apiCall("/me", {}, true);
      onLogin(userData.user);
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || "ایمیل یا رمز عبور اشتباه است");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-green-500/5 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-card border border-border rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-green-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
              <GraduationCap className="w-10 h-10" />
            </div>
            <h1 className="mb-2">
              ورود به پنل زبان اموزان آموزشگاه شکوفی
            </h1>
            <p className="text-muted-foreground">
              لطفاً اطلاعات خود را وارد کنید
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block mb-2">
                ایمیل
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3.5 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="shokofi@gmail.com"
                dir="ltr"
              />
            </div>

            <div>
              <label htmlFor="password" className="block mb-2">
                رمز عبور یا کد ملی
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3.5 bg-input-background rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="رمز عبور یا کد ملی خود را وارد کنید"
                dir="ltr"
              />
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary to-green-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "در حال ورود..." : "ورود به سیستم"}
            </button>
          </form>

          {error &&
            error.includes("in hesab vojod nadarad") && (
              <div className="mt-6">
                <button
                  onClick={handleSetupAdmins}
                  disabled={setupLoading}
                  className=""
                ></button>
                <p className=""></p>
              </div>
            )}

          <div className="mt-6 text-center">
            <button
              onClick={() => onNavigate("home")}
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              بازگشت به صفحه اصلی
            </button>
          </div>
        </div>

        {/* Demo Info */}
        <div className="">
          <div className="">
            <div className="">
              <p className="" dir="ltr"></p>
              <p className="" dir="ltr"></p>
            </div>
            <div className="">
              <p className="" dir="ltr"></p>
              <p className="" dir="ltr"></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}