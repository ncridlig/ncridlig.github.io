import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import enCommon from "./locales/en/common.json";
import enHome from "./locales/en/home.json";
import enBlog from "./locales/en/blog.json";
import frCommon from "./locales/fr/common.json";
import frHome from "./locales/fr/home.json";
import frBlog from "./locales/fr/blog.json";

// Keep <html lang> in step with the displayed language; registered before init
// so that the initial detection is covered too.
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        common: enCommon,
        home: enHome,
        blog: enBlog,
      },
      fr: {
        common: frCommon,
        home: frHome,
        blog: frBlog,
      },
    },
    fallbackLng: "en",
    // Reduces regional codes ("fr-FR", "en-US") to the languages we ship.
    supportedLngs: ["en", "fr"],
    defaultNS: "common",
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["querystring", "localStorage", "navigator"],
      caches: ["localStorage"],
    },
  });

export default i18n;
