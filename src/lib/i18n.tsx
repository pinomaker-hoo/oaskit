"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Locale = "ko" | "en";

const translations = {
  ko: {
    // Auth
    "auth.title": "Oaskit",
    "auth.login.subtitle": "로그인하여 시작하세요",
    "auth.signup.subtitle": "새 계정을 만드세요",
    "auth.username": "사용자명",
    "auth.password": "비밀번호",
    "auth.login": "로그인",
    "auth.signup": "회원가입",
    "auth.processing": "처리 중...",
    "auth.no.account": "계정이 없으신가요?",
    "auth.has.account": "이미 계정이 있으신가요?",
    "auth.error": "오류가 발생했습니다.",

    // Dashboard
    "dashboard.logout": "로그아웃",
    "dashboard.new.project": "+ 새 프로젝트",
    "dashboard.project.name": "프로젝트 이름",
    "dashboard.project.desc": "설명 (선택)",
    "dashboard.create": "생성",
    "dashboard.cancel": "취소",
    "dashboard.loading": "로딩 중...",
    "dashboard.no.projects": "프로젝트가 없습니다.",
    "dashboard.delete": "삭제",
    "dashboard.delete.confirm": "정말 삭제하시겠습니까?",
    "dashboard.delete.fail": "삭제 실패",
    "dashboard.error": "오류 발생",
    "dashboard.select.project": "프로젝트를 선택하거나 새로 만드세요",
    "dashboard.members.count": "명",

    // Project Detail
    "project.edit": "수정",
    "project.save": "저장",
    "project.cancel": "취소",
    "project.description": "설명",
    "project.created": "생성",
    "project.owner": "소유자",
    "project.edit.fail": "수정 실패",
    "project.members": "멤버",
    "project.add.member": "멤버 추가",
    "project.add.fail": "멤버 추가 실패",
    "project.role.change.fail": "역할 변경 실패",
    "project.remove.confirm": "을(를) 멤버에서 제거하시겠습니까?",
    "project.remove.fail": "멤버 제거 실패",
    "project.remove": "제거",
    "project.add": "추가",

    // Common
    "common.loading": "로딩 중...",
  },
  en: {
    // Auth
    "auth.title": "Oaskit",
    "auth.login.subtitle": "Sign in to get started",
    "auth.signup.subtitle": "Create a new account",
    "auth.username": "Username",
    "auth.password": "Password",
    "auth.login": "Sign In",
    "auth.signup": "Sign Up",
    "auth.processing": "Processing...",
    "auth.no.account": "Don't have an account?",
    "auth.has.account": "Already have an account?",
    "auth.error": "An error occurred.",

    // Dashboard
    "dashboard.logout": "Logout",
    "dashboard.new.project": "+ New Project",
    "dashboard.project.name": "Project name",
    "dashboard.project.desc": "Description (optional)",
    "dashboard.create": "Create",
    "dashboard.cancel": "Cancel",
    "dashboard.loading": "Loading...",
    "dashboard.no.projects": "No projects yet.",
    "dashboard.delete": "Delete",
    "dashboard.delete.confirm": "Are you sure you want to delete?",
    "dashboard.delete.fail": "Delete failed",
    "dashboard.error": "Error occurred",
    "dashboard.select.project": "Select a project or create a new one",
    "dashboard.members.count": "",

    // Project Detail
    "project.edit": "Edit",
    "project.save": "Save",
    "project.cancel": "Cancel",
    "project.description": "Description",
    "project.created": "Created",
    "project.owner": "Owner",
    "project.edit.fail": "Edit failed",
    "project.members": "Members",
    "project.add.member": "Add member",
    "project.add.fail": "Failed to add member",
    "project.role.change.fail": "Failed to change role",
    "project.remove.confirm": "Remove from members?",
    "project.remove.fail": "Failed to remove member",
    "project.remove": "Remove",
    "project.add": "Add",

    // Common
    "common.loading": "Loading...",
  },
} as const;

type TranslationKey = keyof (typeof translations)["ko"];

interface I18nContextType {
  locale: Locale;
  t: (key: TranslationKey) => string;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextType>({
  locale: "ko",
  t: (key) => key,
  toggleLocale: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ko");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("oaskit-locale") as Locale | null;
    if (stored) {
      setLocale(stored);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("oaskit-locale", locale);
  }, [locale, mounted]);

  const t = (key: TranslationKey): string => {
    return translations[locale][key] || key;
  };

  const toggleLocale = () => setLocale((l) => (l === "ko" ? "en" : "ko"));

  if (!mounted) return null;

  return (
    <I18nContext.Provider value={{ locale, t, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
