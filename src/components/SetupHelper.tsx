import { useState, useEffect } from "react";
import {
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { apiCall } from "../utils/api";

export function SetupHelper() {
  const [status, setStatus] = useState<
    "checking" | "ready" | "needs_setup" | "error"
  >("checking");
  const [adminAccounts, setAdminAccounts] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [setupLoading, setSetupLoading] = useState(false);

  useEffect(() => {
    checkHealth();
  }, []);

  async function checkHealth() {
    try {
      const data = await apiCall("/health", {}, false);
      if (data.adminAccounts && data.adminAccounts.length > 0) {
        setAdminAccounts(data.adminAccounts);
        setStatus("ready");
      } else {
        setStatus("needs_setup");
      }
    } catch (err: any) {
      console.error("Health check error:", err);
      setStatus("needs_setup");
      setError(err.message);
    }
  }

  async function setupAdmins() {
    setSetupLoading(true);
    setError("");
    try {
      await apiCall("/setup-admins", { method: "POST" }, false);
      await checkHealth();
      setStatus("ready");
    } catch (err: any) {
      console.error("Setup error:", err);
      setError(err.message || "خطا در راه‌اندازی");
      setStatus("error");
    } finally {
      setSetupLoading(false);
    }
  }

  if (status === "checking") {
    return (
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm z-50 border border-border">
        <div className="flex items-center gap-3">
          <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full"></div>
          <span className="text-sm">در حال بررسی سایت</span>
        </div>
      </div>
    );
  }

  if (status === "") {
    return (
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm z-50 border border-green-200">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-sm mb-2">
              <strong>سایت آماده است</strong>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              {adminAccounts.map((account) => (
                <div key={account.id}>✓ {account.email}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === "needs_setup" || status === "error") {
    return (
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm z-50 border border-yellow-200">
        <div className="flex items-start gap-3 mb-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-sm mb-1">
              <strong>نیاز به راه‌اندازی</strong>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              حساب‌های ادمین باید ایجاد شوند
            </p>
            {error && (
              <div className="text-xs text-destructive mb-2 p-2 bg-destructive/10 rounded">
                {error}
              </div>
            )}
            <button
              onClick={setupAdmins}
              disabled={setupLoading}
              className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 text-sm w-full justify-center"
            >
              {setupLoading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>در حال راه‌اندازی...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>راه‌اندازی سایت</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}