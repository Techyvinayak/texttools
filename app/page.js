
"use client";

import { useMemo, useState } from "react";
import {
  Zap,
  Moon,
  Sun,
  Trash2,
  Clipboard,
  Copy,
  Download,
  WandSparkles,
  ChartNoAxesColumnIncreasing,
  Check,
  FileText,
  AlignLeft,
  Type,
  Clock3,
  List,
  Bold,
  Italic,
  Heading,
  Settings2,
  RotateCcw,
  ShieldCheck, // ADD THIS
} from "lucide-react";

import {
  formatContent,
  copyRichText,
} from "@/lib/formatter";

export default function Home() {
  const [text, setText] = useState("");
  const [activeTool, setActiveTool] = useState("counter");
  const [activeResult, setActiveResult] = useState("results");
  const [dark, setDark] = useState(true);
  const [copied, setCopied] = useState(false);
  const [formatOptions, setFormatOptions] = useState({
    removeDashes: true,
    cleanSpacing: true,
  });

  const stats = useMemo(() => {
    const trimmed = text.trim();

    const words = trimmed
      ? trimmed.split(/\s+/).length
      : 0;

    const sentences = trimmed
      ? (trimmed.match(/[.!?]+(?=\s|$)/g) || []).length
      : 0;

    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter(Boolean).length
      : 0;

    return {
      words,
      characters: text.length,
      withoutSpaces: text.replace(/\s/g, "").length,
      sentences,
      paragraphs,
      readingTime: Math.ceil(words / 200),
      lines: text ? text.split("\n").length : 0,
    };
  }, [text]);

  const formatted = useMemo(
    () => formatContent(text, formatOptions),
    [text, formatOptions]
  );

  const [showSettings, setShowSettings] = useState(false);

  function toggleOption(key) {
    setFormatOptions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  async function handleCopy(rich = true) {
    if (!formatted.plainText) return;

    try {
      if (rich) {
        await copyRichText(
          formatted.html,
          formatted.plainText
        );
      } else {
        await navigator.clipboard.writeText(
          formatted.plainText
        );
      }

      setCopied(rich ? "rich" : "plain");

      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert("Unable to copy. Please check clipboard permissions.");
    }
  }

  async function handlePaste() {
    try {
      const value = await navigator.clipboard.readText();
      setText(value);
      setActiveResult("results");
    } catch {
      alert("Clipboard access denied. Use Ctrl + V instead.");
    }
  }

  function handleClear() {
    setText("");
    setActiveResult("results");
  }

  function handleDownload() {
    if (!formatted.plainText) return;

    const blob = new Blob(
      [formatted.plainText],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "texttools-cleaned.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  function handleFormat() {
    setActiveTool("formatter");
    setActiveResult("formatted");
  }

  const isDark = dark;

  const card = isDark
    ? "border-[#304039] bg-[#192521] text-white"
    : "border-gray-200 bg-white text-gray-900";

  const muted = isDark
    ? "text-gray-400"
    : "text-gray-500";

  const inputStyle = isDark
    ? "border-[#304039] bg-[#14201b] text-white placeholder:text-gray-500"
    : "border-gray-200 bg-white text-gray-800 placeholder:text-gray-400";

  return (
    <main
      className={`min-h-screen transition-colors ${
        isDark
          ? "bg-[#111B18] text-white"
          : "bg-[#FBFDFC] text-[#101820]"
      }`}
    >
      {/* Header */}
      <header className={`mx-auto flex h-[76px] max-w-[1500px] items-center justify-between border-b px-6 lg:px-10 ${
        isDark ? "border-[#304039]" : "border-gray-200"
      }`}>
        <div className="flex items-center gap-3">
          <Zap
            size={30}
            className="fill-green-600 text-green-600"
          />
          <span className="text-2xl font-extrabold">
            TextTools
          </span>
        </div>

        <div className="flex items-center gap-5">
          <span className="rounded-full bg-green-100 px-4 py-2 text-xs font-bold text-green-700">
            100% Free
          </span>

          <button
            onClick={() => setDark(!dark)}
            className="rounded-xl p-2 transition hover:bg-gray-100/10"
            aria-label="Toggle dark mode"
          >
            {dark ? <Sun size={21} /> : <Moon size={21} />}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="px-5 pb-9 pt-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          All-in-One{" "}
          <span className="text-green-600">
            Text Toolkit
          </span>
        </h1>

        <p className={`mx-auto mt-4 max-w-2xl text-sm leading-7 sm:text-lg ${muted}`}>
          Word Count, Text Formatting, and Clean Writing
          <span className="hidden sm:inline">
            {" "}— Fast, Free, and Private.
          </span>
        </p>
      </section>

      {/* Tool Navigation */}
      <nav className="mx-auto mb-9 flex max-w-[850px] flex-wrap justify-center gap-3 px-5">
        {[
          {
            id: "counter",
            label: "Word Counter",
            icon: Type,
          },
          {
            id: "formatter",
            label: "Text Formatter",
            icon: WandSparkles,
          },
          {
            id: "all",
            label: "All Tools",
            icon: List,
          },
        ].map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTool(tab.id);

                if (tab.id === "formatter") {
                  setActiveResult("formatted");
                } else {
                  setActiveResult("results");
                }
              }}
              className={`flex min-h-[58px] flex-1 items-center justify-center gap-3 rounded-2xl border px-5 text-sm font-bold transition sm:text-base ${
                activeTool === tab.id
                  ? "border-green-600 bg-green-600 text-white shadow-lg shadow-green-600/15"
                  : isDark
                    ? "border-[#304039] bg-[#192521] text-gray-200 hover:border-green-500"
                    : "border-gray-200 bg-white text-gray-700 hover:border-green-500 hover:text-green-600"
              }`}
            >
              <Icon size={21} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Workspace */}
      <section className="mx-auto grid max-w-[1500px] grid-cols-1 gap-5 px-5 lg:grid-cols-2 lg:px-10">

        {/* Editor */}
        <div className={`flex min-w-0 flex-col rounded-2xl border p-5 shadow-sm sm:p-7 ${card}`}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              Enter Your Text
            </h2>

            <div className="flex gap-4">
              <button
                onClick={handleClear}
                className={`flex items-center gap-2 text-sm font-semibold ${muted} hover:text-red-500`}
              >
                <Trash2 size={17} />
                Clear
              </button>

              <button
                onClick={handlePaste}
                className={`flex items-center gap-2 text-sm font-semibold ${muted} hover:text-green-600`}
              >
                <Clipboard size={17} />
                Paste
              </button>
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your text here..."
            maxLength={100000}
            className={`min-h-[340px] w-full resize-y rounded-xl border p-5 text-base leading-7 outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10 ${inputStyle}`}
          />

          <div className={`mt-3 flex flex-wrap justify-between gap-2 text-xs ${muted}`}>
            <span>
              {stats.characters.toLocaleString()} / 100,000 characters
            </span>
            <span>
              {stats.words.toLocaleString()} words
            </span>
          </div>
        </div>

        {/* Results */}
        <div className={`flex min-w-0 flex-col rounded-2xl border p-5 shadow-sm sm:p-7 ${card}`}>
          <div className={`mb-5 flex gap-5 border-b ${
            isDark ? "border-[#304039]" : "border-gray-200"
          }`}>
            {[
              ["results", "Results"],
              ["statistics", "Statistics"],
              ["formatted", "Formatted Text"],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActiveResult(id)}
                className={`relative pb-4 text-sm font-bold transition ${
                  activeResult === id
                    ? "text-green-600 after:absolute after:bottom-[-1px] after:left-0 after:h-[3px] after:w-full after:bg-green-600"
                    : `${muted} hover:text-green-600`
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Results */}
          {activeResult === "results" && (
            <div className="flex flex-1 flex-col gap-3">
              <div className={`rounded-xl p-5 ${
                isDark ? "bg-[#213b2c]" : "bg-green-50"
              }`}>
                <h3 className="mb-5 flex items-center gap-2 font-bold">
                  <ChartNoAxesColumnIncreasing
                    size={20}
                    className="text-green-600"
                  />
                  Quick Summary
                </h3>

                <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                  {[
                    ["Words", stats.words],
                    ["Characters", stats.characters],
                    ["Sentences", stats.sentences],
                    ["Reading Time", `~${stats.readingTime} min`],
                  ].map(([label, value]) => (
                    <div key={label} className="text-center">
                      <p className={`mb-2 text-xs ${muted}`}>
                        {label}
                      </p>
                      <strong className="text-xl font-extrabold">
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setActiveResult("statistics")}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition hover:border-green-500 ${
                  isDark ? "border-[#304039]" : "border-gray-200"
                }`}
              >
                <ChartNoAxesColumnIncreasing
                  size={22}
                  className="shrink-0 text-green-600"
                />
                <strong className="text-sm">
                  Detailed Word Statistics
                </strong>
                <span className="ml-auto text-xl">›</span>
              </button>

              <button
                onClick={handleFormat}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition hover:border-green-500 ${
                  isDark ? "border-[#304039]" : "border-gray-200"
                }`}
              >
                <WandSparkles
                  size={22}
                  className="shrink-0 text-green-600"
                />
                <strong className="text-sm">
                  AI Text Formatter
                </strong>
                <span className="ml-auto rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                  Ready to clean
                </span>
                <span className="text-xl">›</span>
              </button>
            </div>
          )}

          {/* Statistics */}
          {activeResult === "statistics" && (
            <div className="flex-1">
              <h3 className="mb-4 flex items-center gap-2 font-bold">
                <ChartNoAxesColumnIncreasing
                  size={20}
                  className="text-green-600"
                />
                Detailed Statistics
              </h3>

              {[
                ["Words", stats.words],
                ["Characters", stats.characters],
                ["Characters without spaces", stats.withoutSpaces],
                ["Sentences", stats.sentences],
                ["Paragraphs", stats.paragraphs],
                ["Lines", stats.lines],
                ["Reading time", `~${stats.readingTime} min`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className={`flex justify-between border-b py-3 text-sm ${
                    isDark ? "border-[#304039]" : "border-gray-100"
                  }`}
                >
                  <span className={muted}>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          )}

          {/* Formatted Preview */}
          {activeResult === "formatted" && (
            <div className="flex min-h-[270px] flex-1 flex-col">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-bold">Cleaned Text</h3>

                <span className="rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                  Live Preview
                </span>
              </div>

              {text.trim() ? (
                <div
                  className={`prose prose-sm max-h-[340px] max-w-none flex-1 overflow-auto rounded-xl border p-5 leading-7 ${
                    isDark
                      ? "prose-invert border-[#304039] bg-[#14201b]"
                      : "border-gray-200 bg-gray-50 prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900"
                  }`}
                  dangerouslySetInnerHTML={{
                    __html: formatted.html,
                  }}
                />
              ) : (
                <div className={`flex flex-1 items-center justify-center rounded-xl border border-dashed p-8 text-sm ${muted}`}>
                  Paste some text to see the formatted preview.
                </div>
              )}
            </div>
          )}

          {/* Formatter settings */}
          {activeTool === "formatter" && (
            <div className="mt-4">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`flex items-center gap-2 text-sm font-semibold ${muted} hover:text-green-600`}
              >
                <Settings2 size={17} />
                Formatter Settings
                <span>{showSettings ? "−" : "+"}</span>
              </button>

              {showSettings && (
                <div className={`mt-3 space-y-3 rounded-xl border p-4 ${
                  isDark ? "border-[#304039]" : "border-gray-200"
                }`}>
                  <label className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={formatOptions.removeDashes}
                      onChange={() => toggleOption("removeDashes")}
                      className="accent-green-600"
                    />
                    Remove em dashes and en dashes
                  </label>

                  <label className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={formatOptions.cleanSpacing}
                      onChange={() => toggleOption("cleanSpacing")}
                      className="accent-green-600"
                    />
                    Clean unnecessary spaces and line breaks
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="mt-auto grid grid-cols-2 gap-3 pt-7 sm:grid-cols-3">
            <button
              onClick={handleFormat}
              className="col-span-2 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 text-sm font-bold text-white transition hover:bg-green-700 sm:col-span-1"
            >
              <WandSparkles size={18} />
              Format Text
            </button>

            <button
              onClick={() => handleCopy(true)}
              disabled={!text.trim()}
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 text-sm font-semibold transition hover:border-green-500 hover:text-green-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied === "rich" ? <Check size={17} /> : <Copy size={17} />}
              {copied === "rich" ? "Copied!" : "Copy Rich Text"}
            </button>

            <button
              onClick={handleDownload}
              disabled={!text.trim()}
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 text-sm font-semibold transition hover:border-green-500 hover:text-green-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={17} />
              Download
            </button>
          </div>

          <button
            onClick={() => handleCopy(false)}
            disabled={!text.trim()}
            className={`mt-3 self-end text-xs font-semibold transition hover:text-green-600 disabled:opacity-40 ${muted}`}
          >
            {copied === "plain" ? "Copied plain text!" : "Copy as plain text"}
          </button>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto mt-12 grid max-w-[1300px] grid-cols-1 gap-6 px-5 pb-8 sm:grid-cols-3 lg:px-10">
        {[
          {
            icon: Zap,
            title: "Super Fast",
            description: "Instant results in your browser.",
          },
          {
            icon: ShieldCheck,
            title: "100% Private",
            description: "Your text stays on your device.",
          },
          {
            icon: WandSparkles,
            title: "Clean & Simple",
            description: "No sign-up, no clutter, just tools.",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`flex items-center justify-center gap-4 border-b p-4 sm:border-b-0 sm:border-r last:border-0 ${
                isDark ? "border-[#304039]" : "border-gray-200"
              }`}
            >
              <Icon size={34} className="shrink-0 text-green-600" />

              <div>
                <h3 className="font-bold">{item.title}</h3>
                <p className={`mt-1 text-xs ${muted}`}>
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
