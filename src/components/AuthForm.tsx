"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/auth";
import { useI18n } from "@/lib/i18n";
import ThemeToggle from "./ThemeToggle";

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, signup } = useAuthStore();
  const { t } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await signup(username, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ok-bg-primary">
      <div className="w-full max-w-sm p-8 bg-ok-bg-elevated rounded-2xl border border-ok-border shadow-(--ok-shadow)">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="Oaskit" className="w-8 h-8" />
            <h1 className="text-2xl font-bold text-ok-text-primary">{t("auth.title")}</h1>
          </div>
          <ThemeToggle />
        </div>
        <p className="text-ok-text-secondary text-sm mb-8">
          {isLogin ? t("auth.login.subtitle") : t("auth.signup.subtitle")}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-ok-text-secondary mb-1">{t("auth.username")}</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-sm focus:outline-none focus:border-ok-border-focus"
              placeholder="username"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-ok-text-secondary mb-1">{t("auth.password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-sm focus:outline-none focus:border-ok-border-focus"
              placeholder="••••••"
              required
            />
          </div>

          {error && <p className="text-ok-danger text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-ok-accent hover:bg-ok-accent-hover disabled:opacity-50 text-ok-accent-text text-sm font-medium rounded-lg transition"
          >
            {loading ? t("auth.processing") : isLogin ? t("auth.login") : t("auth.signup")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ok-text-tertiary">
          {isLogin ? t("auth.no.account") : t("auth.has.account")}{" "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-ok-accent hover:text-ok-accent-hover"
          >
            {isLogin ? t("auth.signup") : t("auth.login")}
          </button>
        </p>
      </div>
    </div>
  );
}
