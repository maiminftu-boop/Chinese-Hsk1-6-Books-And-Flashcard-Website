"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getStudyLanguage,
  isChinesePath,
  STUDY_COOKIE,
} from "@/lib/data/study-languages";

const ONE_YEAR = 60 * 60 * 24 * 365;

const StudyLanguageContext = createContext({
  language: null,
  setStudy: () => {},
});

function readCookie() {
  const entry = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${STUDY_COOKIE}=`));
  return entry ? entry.slice(STUDY_COOKIE.length + 1) : null;
}

// The language being studied. The header, footer and dashboard all read it, so
// that they only ever show one language's pages.
export function StudyLanguageProvider({ children }) {
  const pathname = usePathname();
  const [study, setStudyState] = useState(null);

  useEffect(() => {
    setStudyState((current) => current || readCookie());
  }, []);

  const setStudy = useCallback((id) => {
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available in every browser.
    document.cookie = `${STUDY_COOKIE}=${id}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    setStudyState(id);
  }, []);

  const id = isChinesePath(pathname || "") ? "zh" : study;
  const value = useMemo(
    () => ({ language: getStudyLanguage(id), setStudy }),
    [id, setStudy],
  );
  return (
    <StudyLanguageContext.Provider value={value}>
      {children}
    </StudyLanguageContext.Provider>
  );
}

export const useStudyLanguage = () => useContext(StudyLanguageContext);
