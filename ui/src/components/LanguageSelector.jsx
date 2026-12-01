import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { changePreference, getPreference } from "../i18n";
import { DEFAULT_LANGUAGE, LANGUAGES, isSupportedLanguage } from "../languages";
import languageIcon from "../img/fa-language.svg";

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const [initial] = useState(getPreference);
  const [storageError, setStorageError] = useState(initial.error);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const containerRef = useRef(null);

  const currentLanguageCode = isSupportedLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : DEFAULT_LANGUAGE;

  // Close when clicking elsewhere on the page.
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [open]);

  const choose = (value) => {
    const result = changePreference(value);
    setStorageError(result.error);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onListKeyDown = (event) => {
    const items = [...event.currentTarget.querySelectorAll("[role=option]")];
    const index = items.indexOf(document.activeElement);
    if (event.key === "ArrowDown") items[(index + 1) % items.length].focus();
    else if (event.key === "ArrowUp") items[(index - 1 + items.length) % items.length].focus();
    else if (event.key === "Escape" || event.key === "Tab") {
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    } else return;
    event.preventDefault();
  };

  return (
    <div className="language-selector" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="language-button"
        aria-label={t("language.label")}
        title={t("language.label")}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {/* Masked so the icon takes the text colour of the nav bar. */}
        <span
          className="language-icon"
          style={{ maskImage: `url("${languageIcon}")`, WebkitMaskImage: `url("${languageIcon}")` }}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          className="language-list"
          role="listbox"
          aria-label={t("language.label")}
          onKeyDown={onListKeyDown}
        >
          {LANGUAGES.map((language) => (
            <li
              key={language.code}
              role="option"
              tabIndex={-1}
              ref={(node) => language.code === currentLanguageCode && node?.focus()}
              className="language-option"
              aria-selected={language.code === currentLanguageCode}
              onClick={() => choose(language.code)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  choose(language.code);
                }
              }}
            >
              <span>{language.label}</span>
            </li>
          ))}
        </ul>
      )}
      {storageError && (
        <span role="alert" className="language-storage-error">
          {t("language.storageError")}
        </span>
      )}
    </div>
  );
}
