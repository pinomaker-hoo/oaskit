"use client";

import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { locale, toggleLocale } = useI18n();

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={toggleLocale}
        className="px-2 py-1 text-xs text-ok-text-tertiary hover:text-ok-text-primary bg-ok-bg-tertiary rounded transition"
        title={locale === "ko" ? "Switch to English" : "한국어로 전환"}
      >
        {locale === "ko" ? "EN" : "KO"}
      </button>
      <button
        onClick={toggleTheme}
        className="px-2 py-1 text-xs text-ok-text-tertiary hover:text-ok-text-primary bg-ok-bg-tertiary rounded transition"
        title={theme === "dark" ? "Light mode" : "Dark mode"}
      >
        {theme === "dark" ? "☀️" : "🌙"}
      </button>
    </div>
  );
}
