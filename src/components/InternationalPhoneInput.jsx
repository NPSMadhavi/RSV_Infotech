import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  AsYouType,
} from "libphonenumber-js";
import { t as T, LANG } from "../i18n";

/**
 * Returns regional indicator flag emoji for a 2-letter ISO country code.
 */
function getCountryFlag(countryCode) {
  if (!countryCode || countryCode.length !== 2) return "🌐";
  return countryCode
    .toUpperCase()
    .replace(/./g, (char) =>
      String.fromCodePoint(127397 + char.charCodeAt(0))
    );
}

/**
 * Pre-generate full international country list with localized names, calling codes, and flags.
 */
const RAW_COUNTRIES = getCountries();

// Priority countries pinned to the top of the list for quick access
const PRIORITY_CODES = ["SG", "IN", "MY", "US", "GB", "AU", "CN", "AE"];

export default function InternationalPhoneInput({
  id = "phone",
  name = "phone",
  value = "",
  onChange,
  onBlur,
  error = false,
  modal = false,
  disabled = false,
  defaultCountry = "SG",
  inputRef,
}) {
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const triggerButtonRef = useRef(null);

  // Localized country name resolver
  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([LANG, "en"], { type: "region" });
    } catch {
      return { of: (code) => code };
    }
  }, []);

  // Complete list of all 245+ countries and territories
  const countryList = useMemo(() => {
    const list = RAW_COUNTRIES.map((code) => {
      let callingCode = "";
      try {
        callingCode = `+${getCountryCallingCode(code)}`;
      } catch {
        callingCode = "";
      }
      const name = regionNames.of(code) || code;
      const flag = getCountryFlag(code);
      return {
        code,
        callingCode,
        name,
        flag,
        searchText: `${name} ${code} ${callingCode}`.toLowerCase(),
      };
    }).filter((c) => Boolean(c.callingCode));

    // Sort priority countries first, then remaining alphabetically by localized name
    const priority = [];
    const others = [];

    for (const c of list) {
      if (PRIORITY_CODES.includes(c.code)) {
        priority.push(c);
      } else {
        others.push(c);
      }
    }

    priority.sort(
      (a, b) => PRIORITY_CODES.indexOf(a.code) - PRIORITY_CODES.indexOf(b.code)
    );
    others.sort((a, b) => a.name.localeCompare(b.name));

    return [...priority, ...others];
  }, [regionNames]);

  // Filtered countries based on search query
  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^\+/, "");
    if (!q) return countryList;
    return countryList.filter(
      (c) =>
        c.searchText.includes(q) ||
        c.callingCode.replace("+", "").includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countryList, searchQuery]);

  const activeCountry = useMemo(() => {
    return (
      countryList.find((c) => c.code === selectedCountry) || {
        code: "SG",
        callingCode: "+65",
        name: "Singapore",
        flag: "🇸🇬",
      }
    );
  }, [countryList, selectedCountry]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerButtonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [isOpen]);

  // Validate and format phone number on change
  const handleInputChange = (e) => {
    const inputVal = e.target.value;
    // Allow digits, spaces, hyphens, brackets, leading +
    const cleanDigits = inputVal.replace(/[^\d\s\-()]/g, "");

    // Validate using libphonenumber-js
    const parsed = parsePhoneNumberFromString(cleanDigits, selectedCountry);
    const isValid = !cleanDigits.trim() ? true : Boolean(parsed && parsed.isValid());
    const e164 = parsed && parsed.isValid() ? parsed.format("E.164") : "";

    onChange?.({
      raw: cleanDigits,
      e164: cleanDigits.trim() ? e164 : "",
      isValid,
      country: selectedCountry,
      callingCode: activeCountry.callingCode,
    });
  };

  const handleCountrySelect = (c) => {
    setSelectedCountry(c.code);
    setIsOpen(false);
    triggerButtonRef.current?.focus();

    // Revalidate current input with newly selected country
    if (value && value.trim()) {
      const parsed = parsePhoneNumberFromString(value, c.code);
      const isValid = Boolean(parsed && parsed.isValid());
      const e164 = parsed && parsed.isValid() ? parsed.format("E.164") : "";
      onChange?.({
        raw: value,
        e164: isValid ? e164 : "",
        isValid,
        country: c.code,
        callingCode: c.callingCode,
      });
    } else {
      onChange?.({
        raw: "",
        e164: "",
        isValid: true,
        country: c.code,
        callingCode: c.callingCode,
      });
    }
  };

  // Dynamic placeholder based on selected country
  const placeholder = useMemo(() => {
    if (selectedCountry === "IN") {
      return T("Enter your 10-digit number");
    }
    if (selectedCountry === "SG") {
      return "e.g. 8123 4567";
    }
    if (selectedCountry === "US") {
      return "e.g. (201) 555-0123";
    }
    return T("Enter your phone number");
  }, [selectedCountry]);

  const heightCls = modal ? "h-[50px]" : "h-[52px]";

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Phone Input Control Container */}
      <div
        className={`flex w-full items-center rounded-xl bg-[#f8fafc] border transition-all duration-200 ${
          error
            ? "border-[#b42318] focus-within:border-[#b42318] focus-within:ring-2 focus-within:ring-[#b42318]/15"
            : "border-ink/15 hover:border-ink/30 focus-within:border-[#0c2648] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0c2648]/10"
        } ${heightCls}`}
      >
        {/* Country Selector Trigger Button */}
        <button
          ref={triggerButtonRef}
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={`Select country code, current is ${activeCountry.name} ${activeCountry.callingCode}`}
          className="flex h-full flex-none items-center gap-1.5 rounded-l-xl border-r border-ink/10 pl-3.5 pr-2.5 text-[14px] font-medium text-ink transition hover:bg-ink/[0.04] focus:outline-none focus-visible:bg-ink/[0.06]"
        >
          <span className="font-semibold text-ink-2 text-[14px]">
            {activeCountry.callingCode}
          </span>
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className={`h-4 w-4 text-[#8a95a8] transition-transform duration-200 ${
              isOpen ? "rotate-180 text-ink" : ""
            }`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* National Number Input */}
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="tel"
          autoComplete="tel-national"
          value={value}
          disabled={disabled}
          onChange={handleInputChange}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={error}
          aria-describedby={`${id}-error`}
          className="h-full flex-1 rounded-r-xl bg-transparent px-3.5 text-[15px] text-ink placeholder-[#8a95a8] outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Searchable Country Selector Dropdown Popover */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Country list"
          className="absolute left-0 top-[calc(100%+6px)] z-[300] flex w-[min(340px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_20px_45px_-10px_rgba(12,38,72,0.35),0_0_0_1px_rgba(12,38,72,0.06)] animate-[rise-in_.2s_ease-out]"
        >
          {/* Search Header */}
          <div className="border-b border-ink/10 p-2.5 bg-[#f8fafc]">
            <div className="relative flex items-center">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#8a95a8]"
              >
                <path
                  fillRule="evenodd"
                  d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                  clipRule="evenodd"
                />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={T("Search country or code...")}
                className="w-full rounded-xl border border-ink/10 bg-white py-2 pl-9 pr-3 text-[13.5px] text-ink placeholder-[#8a95a8] outline-none focus:border-[#0c2648] focus:ring-1 focus:ring-[#0c2648]"
              />
            </div>
          </div>

          {/* Country Items List */}
          <div className="custom-scrollbar max-h-[240px] overflow-y-auto overscroll-contain py-1.5">
            {filteredCountries.length === 0 ? (
              <div className="px-4 py-6 text-center text-[13px] text-[#6b778a]">
                {T("No countries found")}
              </div>
            ) : (
              filteredCountries.map((c, idx) => {
                const isSelected = c.code === selectedCountry;
                const isPriorityDivider =
                  !searchQuery && idx === PRIORITY_CODES.length - 1;

                return (
                  <React.Fragment key={c.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleCountrySelect(c)}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13.5px] transition hover:bg-ink/[0.04] focus:bg-ink/[0.06] focus:outline-none ${
                        isSelected
                          ? "bg-[#1b58a8]/10 font-semibold text-[#1b58a8]"
                          : "text-ink"
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden pr-2">
                        <span className="truncate">{c.name}</span>
                      </div>
                      <span className="flex-none font-mono text-[13px] text-ink-2">
                        {c.callingCode}
                      </span>
                    </button>
                    {isPriorityDivider && (
                      <div className="my-1 border-t border-ink/10" />
                    )}
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
