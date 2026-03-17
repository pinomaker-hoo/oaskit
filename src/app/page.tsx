"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { useI18n } from "@/lib/i18n";
import AuthForm from "@/components/AuthForm";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  const { user, loading, fetchUser } = useAuthStore();
  const { t } = useI18n();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ok-bg-primary text-ok-text-tertiary">
        {t("common.loading")}
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthForm />;
}
