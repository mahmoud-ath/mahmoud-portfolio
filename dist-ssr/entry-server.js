import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import React, { createContext, useState, useEffect, useContext, useMemo, useCallback, useRef, lazy, Suspense } from "react";
import { renderToString } from "react-dom/server";
import { useLocation, useNavigate, Routes, Route, Navigate, useParams, Outlet, StaticRouter } from "react-router";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Moon, Sun, Palette, FileText, Menu, X, Home, Briefcase, Code2, BookOpen, Mail, Github, Linkedin, Instagram, ChevronDown, MapPin, Clock, CheckCircle2, GraduationCap, Library, Building2, ExternalLink, ChevronLeft, ChevronRight, Award, Smartphone, Hexagon, Cloud, Search, Globe, Zap, ArrowRight, ArrowUpRight, Terminal, Cpu, ArrowUp, ArrowLeft, Check, Copy, Tag, Download, Heart, Share2, Grid3X3, List, Star, GitFork, AlertCircle, TrendingUp, Layers, BarChart3, ZoomIn, Target, Image } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { motion as motion$1 } from "motion/react";
import { FaWhatsapp } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
const DarkModeContext = createContext(void 0);
const DarkModeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [darkModeStyle, setDarkModeStyle] = useState("original");
  const applyTheme = (dark, style) => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      root.classList.toggle("theme-original", style === "original");
      root.classList.toggle("theme-github", style === "github");
    } else {
      root.classList.remove("dark", "theme-original", "theme-github");
    }
  };
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme-mode");
    const savedStyle = localStorage.getItem("dark-mode-style");
    const shouldBeDark = savedTheme ? savedTheme === "dark" : true;
    const style = savedStyle || "original";
    setIsDarkMode(shouldBeDark);
    setDarkModeStyle(style);
    applyTheme(shouldBeDark, style);
  }, []);
  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const newValue = !prev;
      localStorage.setItem("theme-mode", newValue ? "dark" : "light");
      applyTheme(newValue, darkModeStyle);
      return newValue;
    });
  };
  const cycleDarkStyle = () => {
    setDarkModeStyle((prev) => {
      const next = prev === "github" ? "original" : "github";
      localStorage.setItem("dark-mode-style", next);
      if (isDarkMode) applyTheme(true, next);
      return next;
    });
  };
  return /* @__PURE__ */ jsx(DarkModeContext.Provider, { value: { isDarkMode, darkModeStyle, toggleDarkMode, cycleDarkStyle }, children });
};
const useDarkMode = () => {
  const context = useContext(DarkModeContext);
  if (context === void 0) {
    throw new Error("useDarkMode must be used within a DarkModeProvider");
  }
  return context;
};
const ACCENT$2 = "#3fb950";
const NAV_ITEMS = [
  { id: "home", icon: /* @__PURE__ */ jsx(Home, { size: 15 }), label: "Home", href: "#home" },
  { id: "projects", icon: /* @__PURE__ */ jsx(Briefcase, { size: 15 }), label: "Projects", href: "#projects" },
  { id: "services", icon: /* @__PURE__ */ jsx(Code2, { size: 15 }), label: "Services", href: "#services" },
  { id: "blog", icon: /* @__PURE__ */ jsx(BookOpen, { size: 15 }), label: "Blog", href: "#blog" },
  { id: "contact", icon: /* @__PURE__ */ jsx(FileText, { size: 15 }), label: "Contact", href: "#contact" }
];
const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollActive, setScrollActive] = useState("home");
  const { isDarkMode, darkModeStyle, toggleDarkMode, cycleDarkStyle } = useDarkMode();
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const activeSection = useMemo(() => {
    if (pathname.startsWith("/projects")) return "projects";
    if (pathname.startsWith("/blog")) return "blog";
    if (pathname !== "/") return "home";
    return scrollActive;
  }, [pathname, scrollActive]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => {
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 120 && r.bottom >= 120) {
          setScrollActive(id);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const handleNavClick = useCallback((e, id) => {
    const onHome = pathname === "/";
    if (id === "home") {
      e.preventDefault();
      if (onHome) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        navigate("/");
      }
      return;
    }
    if (id === "projects" || id === "blog") {
      e.preventDefault();
      if (onHome) {
        if (activeSection === id) {
          navigate(`/${id}`);
        } else {
          scrollToSection(id);
        }
      } else {
        navigate(`/${id}`);
      }
      return;
    }
    e.preventDefault();
    if (onHome) {
      scrollToSection(id);
    } else {
      navigate("/");
      setTimeout(() => scrollToSection(id), 150);
    }
  }, [pathname, activeSection, navigate]);
  const headerHeight = scrolled ? "h-14" : "h-16";
  const bgOpacity = scrolled ? "bg-white/90 dark:bg-slate-950/90" : "bg-transparent";
  const blurAmount = scrolled ? "backdrop-blur-md" : "";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      motion.header,
      {
        initial: { y: -80 },
        animate: { y: 0 },
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        className: `fixed top-0 left-0 right-0 z-50 ${bgOpacity} ${blurAmount} transition-all duration-500 ${headerHeight}`,
        children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-6 md:px-10 h-full flex items-center justify-between", children: [
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#home",
              onClick: (e) => {
                e.preventDefault();
                if (pathname !== "/") navigate("/");
                else window.scrollTo({ top: 0, behavior: "smooth" });
              },
              className: "relative flex items-center gap-2 group",
              "aria-label": "Home",
              children: /* @__PURE__ */ jsxs("svg", { width: "36", height: "36", viewBox: "0 0 36 36", fill: "none", "aria-hidden": "true", children: [
                /* @__PURE__ */ jsx(
                  motion.path,
                  {
                    d: "M 4,2 L 2,2 L 2,6",
                    stroke: ACCENT$2,
                    strokeWidth: "1",
                    strokeLinecap: "square",
                    initial: { pathLength: 0 },
                    animate: { pathLength: 1 },
                    transition: { duration: 0.6 }
                  }
                ),
                /* @__PURE__ */ jsx(
                  motion.path,
                  {
                    d: "M 32,2 L 34,2 L 34,6",
                    stroke: ACCENT$2,
                    strokeWidth: "1",
                    strokeLinecap: "square",
                    initial: { pathLength: 0 },
                    animate: { pathLength: 1 },
                    transition: { duration: 0.6, delay: 0.05 }
                  }
                ),
                /* @__PURE__ */ jsx(
                  motion.path,
                  {
                    d: "M 4,34 L 2,34 L 2,30",
                    stroke: ACCENT$2,
                    strokeWidth: "1",
                    strokeLinecap: "square",
                    initial: { pathLength: 0 },
                    animate: { pathLength: 1 },
                    transition: { duration: 0.6, delay: 0.1 }
                  }
                ),
                /* @__PURE__ */ jsx(
                  motion.path,
                  {
                    d: "M 32,34 L 34,34 L 34,30",
                    stroke: ACCENT$2,
                    strokeWidth: "1",
                    strokeLinecap: "square",
                    initial: { pathLength: 0 },
                    animate: { pathLength: 1 },
                    transition: { duration: 0.6, delay: 0.15 }
                  }
                ),
                /* @__PURE__ */ jsx(
                  "text",
                  {
                    x: "18",
                    y: "24",
                    textAnchor: "middle",
                    fontSize: "16",
                    fontWeight: "700",
                    fill: "currentColor",
                    className: "text-slate-900 dark:text-white",
                    children: "M"
                  }
                )
              ] })
            }
          ),
          /* @__PURE__ */ jsx("nav", { className: "hidden md:flex items-center gap-8 lg:gap-12", children: NAV_ITEMS.map((item2) => {
            const isActive = activeSection === item2.id;
            const isHovered = hoveredItem === item2.id;
            return /* @__PURE__ */ jsxs(
              motion.a,
              {
                href: item2.href,
                onClick: (e) => handleNavClick(e, item2.id),
                onMouseEnter: () => setHoveredItem(item2.id),
                onMouseLeave: () => setHoveredItem(null),
                className: "relative flex items-center gap-2 py-1",
                animate: {
                  color: isActive ? isDarkMode ? "#ffffff" : "#0f172a" : isDarkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"
                },
                whileHover: { color: isDarkMode ? "#ffffff" : "#0f172a" },
                transition: { duration: 0.25 },
                children: [
                  /* @__PURE__ */ jsx(
                    motion.span,
                    {
                      animate: {
                        scale: isActive || isHovered ? 1 : 0.85,
                        opacity: isActive || isHovered ? 1 : 0.5
                      },
                      transition: { duration: 0.25 },
                      children: item2.icon
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "text-sm font-semibold tracking-wide", children: item2.label }),
                  isActive && /* @__PURE__ */ jsx(
                    motion.span,
                    {
                      layoutId: "dot",
                      className: "absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full",
                      style: { backgroundColor: ACCENT$2 },
                      transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                    }
                  )
                ]
              },
              item2.id
            );
          }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 md:gap-4", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center bg-slate-100 dark:bg-slate-800 rounded-full p-0.5 border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: toggleDarkMode,
                  className: `p-2 rounded-full transition-all duration-300 ${isDarkMode ? "text-slate-400" : "bg-themeRed text-white shadow-sm"}`,
                  title: isDarkMode ? "Switch to light mode" : "Switch to dark mode",
                  children: isDarkMode ? /* @__PURE__ */ jsx(Moon, { size: 16 }) : /* @__PURE__ */ jsx(Sun, { size: 16 })
                }
              ),
              isDarkMode && /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: cycleDarkStyle,
                  className: `p-2 rounded-full transition-all duration-300 ${darkModeStyle === "original" ? "bg-themeRed text-white shadow-sm" : "text-slate-400"}`,
                  title: darkModeStyle === "github" ? "Switch to original dark" : "Switch to GitHub dark",
                  children: /* @__PURE__ */ jsx(Palette, { size: 16 })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs(
              motion.a,
              {
                href: "/CV/Resume.pdf",
                target: "_blank",
                rel: "noopener noreferrer",
                whileHover: { scale: 1.05 },
                whileTap: { scale: 0.95 },
                className: "hidden md:flex px-4 md:px-6 py-2 border-2 border-slate-900 dark:border-white text-slate-900 dark:text-white rounded-full font-bold hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-slate-900 transition-all duration-300 text-xs md:text-sm items-center gap-2",
                children: [
                  /* @__PURE__ */ jsx(FileText, { size: 16 }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:block", children: "Resume" }),
                  /* @__PURE__ */ jsx("span", { className: "sm:hidden", children: "CV" })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setIsOpen(true),
                "aria-label": "Open menu",
                className: "p-2 text-slate-900 dark:text-white lg:hidden",
                children: /* @__PURE__ */ jsx(Menu, { size: 24 })
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isOpen && /* @__PURE__ */ jsxs(
      motion.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.3 },
        className: "fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center",
        children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setIsOpen(false),
              "aria-label": "Close menu",
              className: "absolute top-6 right-6 p-2 text-white/40 hover:text-white transition-colors",
              children: /* @__PURE__ */ jsx(X, { size: 28 })
            }
          ),
          /* @__PURE__ */ jsxs("nav", { className: "flex flex-col items-center gap-8", children: [
            NAV_ITEMS.map((item2, i) => /* @__PURE__ */ jsxs(
              motion.a,
              {
                href: `#${item2.id}`,
                initial: { opacity: 0, y: 16 },
                animate: { opacity: 1, y: 0 },
                transition: { delay: i * 0.06, duration: 0.4 },
                onClick: (e) => {
                  setIsOpen(false);
                  handleNavClick(e, item2.id);
                },
                className: "flex items-center gap-4 text-3xl md:text-4xl font-light tracking-wide text-white/50 hover:text-white transition-colors duration-300",
                children: [
                  item2.icon && /* @__PURE__ */ jsx("span", { className: "text-white/20", children: item2.icon }),
                  item2.label
                ]
              },
              item2.id
            )),
            /* @__PURE__ */ jsxs(
              motion.a,
              {
                href: "/CV/Resume.pdf",
                target: "_blank",
                rel: "noopener noreferrer",
                initial: { opacity: 0, y: 16 },
                animate: { opacity: 1, y: 0 },
                transition: { delay: 0.3, duration: 0.4 },
                whileHover: { scale: 1.05 },
                whileTap: { scale: 0.95 },
                className: "px-8 py-3.5 border-2 border-gray-300 text-gray-900 font-light tracking-wide hover:border-themeRed hover:text-themeRed hover:bg-themeRed/5 transition-all duration-300 flex items-center gap-2 dark:text-white",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "text-3xl md:text-4xl", children: "Resume" }),
                  /* @__PURE__ */ jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: /* @__PURE__ */ jsx("path", { d: "M5 12h14M13 6l6 6-6 6" }) })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx(
            motion.p,
            {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              transition: { delay: 0.5 },
              className: "absolute bottom-8 text-[10px] font-mono text-white/10 tracking-wider",
              children: "2026"
            }
          )
        ]
      }
    ) })
  ] });
};
const TrueFocus = ({
  sentence = "True Focus",
  separator = " ",
  manualMode = false,
  blurAmount = 5,
  borderColor = "green",
  glowColor = "rgba(0, 255, 0, 0.6)",
  animationDuration = 0.5,
  pauseBetweenAnimations = 1
}) => {
  const words = sentence.split(separator);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastActiveIndex, setLastActiveIndex] = useState(null);
  const containerRef = useRef(null);
  const wordRefs = useRef([]);
  const [focusRect, setFocusRect] = useState({ x: 0, y: 0, width: 0, height: 0 });
  useEffect(() => {
    if (!manualMode) {
      const interval = setInterval(
        () => {
          setCurrentIndex((prev) => (prev + 1) % words.length);
        },
        (animationDuration + pauseBetweenAnimations) * 1e3
      );
      return () => clearInterval(interval);
    }
  }, [manualMode, animationDuration, pauseBetweenAnimations, words.length]);
  useEffect(() => {
    if (currentIndex === null || currentIndex === -1) return;
    if (!wordRefs.current[currentIndex] || !containerRef.current) return;
    const parentRect = containerRef.current.getBoundingClientRect();
    const activeRect = wordRefs.current[currentIndex].getBoundingClientRect();
    setFocusRect({
      x: activeRect.left - parentRect.left,
      y: activeRect.top - parentRect.top,
      width: activeRect.width,
      height: activeRect.height
    });
  }, [currentIndex, words.length]);
  const handleMouseEnter = (index) => {
    if (manualMode) {
      setLastActiveIndex(index);
      setCurrentIndex(index);
    }
  };
  const handleMouseLeave = () => {
    if (manualMode) {
      setCurrentIndex(lastActiveIndex);
    }
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "relative flex gap-4 justify-center items-center flex-wrap",
      ref: containerRef,
      style: { outline: "none", userSelect: "none" },
      children: [
        words.map((word, index) => {
          const isActive = index === currentIndex;
          return /* @__PURE__ */ jsx(
            "span",
            {
              ref: (el) => {
                wordRefs.current[index] = el;
              },
              className: "relative text-[3rem] font-black cursor-pointer",
              style: {
                filter: manualMode ? isActive ? `blur(0px)` : `blur(${blurAmount}px)` : isActive ? `blur(0px)` : `blur(${blurAmount}px)`,
                transition: `filter ${animationDuration}s ease`,
                outline: "none",
                userSelect: "none"
              },
              onMouseEnter: () => handleMouseEnter(index),
              onMouseLeave: handleMouseLeave,
              children: word
            },
            index
          );
        }),
        /* @__PURE__ */ jsxs(
          motion$1.div,
          {
            className: "absolute top-0 left-0 pointer-events-none box-border border-0",
            animate: {
              x: focusRect.x,
              y: focusRect.y,
              width: focusRect.width,
              height: focusRect.height,
              opacity: currentIndex >= 0 ? 1 : 0
            },
            transition: {
              duration: animationDuration
            },
            style: {
              "--border-color": borderColor,
              "--glow-color": glowColor
            },
            children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "absolute w-4 h-4 border-[3px] rounded-[3px] top-[-10px] left-[-10px] border-r-0 border-b-0",
                  style: {
                    borderColor: "var(--border-color)",
                    filter: "drop-shadow(0 0 4px var(--border-color))"
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "absolute w-4 h-4 border-[3px] rounded-[3px] top-[-10px] right-[-10px] border-l-0 border-b-0",
                  style: {
                    borderColor: "var(--border-color)",
                    filter: "drop-shadow(0 0 4px var(--border-color))"
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "absolute w-4 h-4 border-[3px] rounded-[3px] bottom-[-10px] left-[-10px] border-r-0 border-t-0",
                  style: {
                    borderColor: "var(--border-color)",
                    filter: "drop-shadow(0 0 4px var(--border-color))"
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "absolute w-4 h-4 border-[3px] rounded-[3px] bottom-[-10px] right-[-10px] border-l-0 border-t-0",
                  style: {
                    borderColor: "var(--border-color)",
                    filter: "drop-shadow(0 0 4px var(--border-color))"
                  }
                }
              )
            ]
          }
        )
      ]
    }
  );
};
const ACCENT$1 = "rgba(63,185,80,";
const ACCENT_HEX = "#3fb950";
const EASE$1 = [0.22, 1, 0.36, 1];
const PORTRAITS = [
  "/General/mahmoud-profile.webp",
  "/General/me2.webp",
  "/General/ME 3.webp"
];
function WireframeRing({ isDark }) {
  const sub = isDark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.04)";
  const dim = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)";
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: "absolute z-0 pointer-events-none",
      viewBox: "0 0 400 400",
      style: {
        width: "clamp(300px, 42vw, 460px)",
        height: "clamp(300px, 42vw, 460px)",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)"
      },
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsx(
          motion.circle,
          {
            cx: "200",
            cy: "200",
            r: "185",
            fill: "none",
            stroke: `${ACCENT$1}0.05)`,
            strokeWidth: "0.5",
            strokeDasharray: "4 12",
            animate: { rotate: 360 },
            transition: { duration: 50, repeat: Infinity, ease: "linear" },
            style: { transformOrigin: "center" }
          }
        ),
        /* @__PURE__ */ jsx(
          motion.circle,
          {
            cx: "200",
            cy: "200",
            r: "165",
            fill: "none",
            stroke: sub,
            strokeWidth: "0.3",
            strokeDasharray: "2 8",
            animate: { rotate: -360 },
            transition: { duration: 65, repeat: Infinity, ease: "linear" },
            style: { transformOrigin: "center" }
          }
        ),
        /* @__PURE__ */ jsx("line", { x1: "195", y1: "200", x2: "205", y2: "200", stroke: dim, strokeWidth: "0.5" }),
        /* @__PURE__ */ jsx("line", { x1: "200", y1: "195", x2: "200", y2: "205", stroke: dim, strokeWidth: "0.5" })
      ]
    }
  );
}
function ScanLine() {
  return /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-[2] pointer-events-none overflow-hidden rounded-sm", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
    motion.div,
    {
      className: "absolute left-0 right-0 h-[1px]",
      style: { background: `linear-gradient(90deg, transparent, ${ACCENT$1}0.12), transparent)` },
      initial: { top: "-2%" },
      animate: { top: "102%" },
      transition: { duration: 3, repeat: Infinity, repeatDelay: 16, ease: "linear" }
    }
  ) });
}
function GrainOverlay() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    c.width = 256;
    c.height = 256;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5e3; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }, []);
  return /* @__PURE__ */ jsx(
    "canvas",
    {
      ref: canvasRef,
      className: "absolute inset-0 w-full h-full pointer-events-none z-[1] opacity-[0.15] mix-blend-overlay",
      style: { imageRendering: "pixelated" },
      "aria-hidden": "true"
    }
  );
}
const CORNERS = [
  "M 6,2 L 2,2 L 2,6",
  "M 94,2 L 98,2 L 98,6",
  "M 6,98 L 2,98 L 2,94",
  "M 94,98 L 98,98 L 98,94"
];
function CadCorners({ active, isDark }) {
  const dim = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
  return /* @__PURE__ */ jsx("svg", { className: "absolute inset-0 w-full h-full z-[3] pointer-events-none", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true", children: CORNERS.map((d, i) => /* @__PURE__ */ jsx(
    motion.path,
    {
      d,
      fill: "none",
      strokeWidth: "1",
      strokeLinecap: "square",
      animate: { stroke: active ? `${ACCENT$1}0.6)` : dim },
      transition: { duration: 0.4, ease: EASE$1 }
    },
    i
  )) });
}
function Hero() {
  const { isDarkMode } = useDarkMode();
  const [imageHovered, setImageHovered] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  useEffect(() => {
    if (imageHovered) return;
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % PORTRAITS.length);
    }, 4e3);
    return () => clearInterval(timer);
  }, [imageHovered]);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 70, damping: 24 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 70, damping: 24 });
  const handleMouse = useCallback((e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    tiltX.set(dy * 1.2);
    tiltY.set(dx * 1.2);
  }, [tiltX, tiltY]);
  return /* @__PURE__ */ jsxs(
    "section",
    {
      id: "home",
      className: "relative min-h-screen flex items-center overflow-hidden bg-white dark:bg-slate-950 select-none",
      onMouseMove: handleMouse,
      "aria-label": "Home",
      children: [
        /* @__PURE__ */ jsx("h1", { className: "sr-only", children: "Mahmoud EL GHARIB — AI & Data Science Portfolio" }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-white dark:bg-slate-950 z-0" }),
        /* @__PURE__ */ jsxs("svg", { className: "absolute inset-0 w-full h-full z-[1] pointer-events-none", preserveAspectRatio: "none", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("pattern", { id: "arch-grid", width: "48", height: "48", patternUnits: "userSpaceOnUse", children: /* @__PURE__ */ jsx("circle", { cx: "24", cy: "24", r: "0.5", fill: "rgba(255,255,255,0.03)" }) }) }),
          /* @__PURE__ */ jsx("rect", { width: "100%", height: "100%", fill: "url(#arch-grid)" })
        ] }),
        /* @__PURE__ */ jsx(GrainOverlay, {}),
        /* @__PURE__ */ jsxs("div", { className: "absolute top-8 right-10 z-20 hidden md:flex items-center gap-3 pointer-events-none", children: [
          /* @__PURE__ */ jsx("div", { className: "w-6 h-px bg-white/[0.06]" }),
          /* @__PURE__ */ jsx("span", { className: "text-[9px] font-mono text-white/[0.08]", children: "01" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "relative z-10 w-full max-w-6xl mx-auto px-6 md:px-12 lg:px-16 flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16 lg:gap-24 pt-24 md:pt-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex-1 flex flex-col items-start justify-center max-w-xl", children: [
            /* @__PURE__ */ jsx(
              motion.p,
              {
                initial: { opacity: 0, y: -6 },
                animate: { opacity: 1, y: 0 },
                transition: { duration: 0.6, ease: EASE$1 },
                className: "text-sm md:text-base uppercase tracking-[0.3em] text-slate-500 dark:text-white/50 mb-6",
                children: "hello I'm"
              }
            ),
            /* @__PURE__ */ jsx(
              motion.p,
              {
                initial: { opacity: 0, y: -6 },
                animate: { opacity: 1, y: 0 },
                transition: { duration: 0.6, ease: EASE$1 },
                className: "text-sm md:text-base uppercase tracking-[0.3em] text-slate-500 dark:text-white/50 mb-6",
                children: "Mahmoud EL GHARIB"
              }
            ),
            /* @__PURE__ */ jsx(
              motion.div,
              {
                initial: { opacity: 0, y: 16 },
                animate: { opacity: 1, y: 0 },
                transition: { duration: 0.7, ease: EASE$1 },
                className: "w-full",
                children: /* @__PURE__ */ jsx(
                  TrueFocus,
                  {
                    sentence: "Build. Solve. Improve.",
                    separator: " ",
                    blurAmount: 5,
                    borderColor: ACCENT_HEX,
                    glowColor: `${ACCENT$1}0.15)`,
                    animationDuration: 0.6,
                    pauseBetweenAnimations: 2.5
                  }
                )
              }
            ),
            /* @__PURE__ */ jsxs(
              motion.p,
              {
                initial: { opacity: 0, y: 12 },
                animate: { opacity: 1, y: 0 },
                transition: { delay: 0.45, duration: 0.7, ease: EASE$1 },
                className: "mt-5 text-[clamp(0.85rem,1.8vw,1.1rem)] text-zinc-600 dark:text-zinc-500 font-light leading-relaxed text-left",
                children: [
                  "Building intelligent software through",
                  " ",
                  /* @__PURE__ */ jsx("span", { className: "text-slate-800 dark:text-white/80", children: "AI" }),
                  " and modern engineering."
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              motion.div,
              {
                initial: { opacity: 0, y: 12 },
                animate: { opacity: 1, y: 0 },
                transition: { delay: 0.7, duration: 0.7, ease: EASE$1 },
                className: "mt-8",
                children: /* @__PURE__ */ jsxs(
                  "a",
                  {
                    href: "#projects",
                    className: "group relative inline-flex items-center gap-3 px-0 py-3 text-sm font-medium tracking-wide text-slate-500 dark:text-white/60 hover:text-slate-800 dark:hover:text-white transition-colors duration-300",
                    children: [
                      /* @__PURE__ */ jsx("span", { className: "absolute bottom-0 left-0 right-0 h-px bg-slate-300 dark:bg-white/10 group-hover:bg-themeRed/50 transition-colors duration-300" }),
                      /* @__PURE__ */ jsx("span", { className: "absolute bottom-0 left-0 w-0 h-px bg-themeRed group-hover:w-full transition-all duration-500 ease-out" }),
                      "View Projects",
                      /* @__PURE__ */ jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", className: "group-hover:translate-x-1 transition-transform duration-300", children: /* @__PURE__ */ jsx("path", { d: "M5 12h14M13 6l6 6-6 6" }) })
                    ]
                  }
                )
              }
            )
          ] }),
          /* @__PURE__ */ jsxs(
            motion.div,
            {
              initial: { opacity: 0, scale: 0.97 },
              animate: { opacity: 1, scale: 1 },
              transition: { delay: 0.85, duration: 0.9, ease: EASE$1 },
              className: "flex-shrink-0 relative",
              style: { rotateX: smoothTiltX, rotateY: smoothTiltY, transformPerspective: 800 },
              children: [
                /* @__PURE__ */ jsx(WireframeRing, { isDark: isDarkMode }),
                /* @__PURE__ */ jsxs("div", { className: "relative", style: { width: "clamp(220px, 26vw, 320px)" }, children: [
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      className: "relative overflow-hidden rounded-sm",
                      onMouseEnter: () => setImageHovered(true),
                      onMouseLeave: () => setImageHovered(false),
                      children: [
                        /* @__PURE__ */ jsx("div", { className: "relative", style: { aspectRatio: "3/4" }, children: /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsx(
                          motion.img,
                          {
                            src: PORTRAITS[currentImage],
                            alt: "Portrait of Mahmoud EL GHARIB",
                            className: "absolute inset-0 w-full h-full object-cover",
                            draggable: false,
                            fetchPriority: "high",
                            loading: "eager",
                            width: "960",
                            height: "1280",
                            initial: { opacity: 0, scale: 1.05 },
                            animate: { opacity: 1, scale: 1 },
                            exit: { opacity: 0, scale: 0.95 },
                            transition: { duration: 0.7, ease: EASE$1 }
                          },
                          currentImage
                        ) }) }),
                        /* @__PURE__ */ jsx(ScanLine, {}),
                        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 pointer-events-none" }),
                        /* @__PURE__ */ jsx(
                          motion.div,
                          {
                            className: "absolute inset-0 pointer-events-none",
                            animate: {
                              boxShadow: imageHovered ? `inset 0 0 0 1px ${ACCENT$1}0.3)` : isDarkMode ? "inset 0 0 0 1px rgba(255,255,255,0.05)" : "inset 0 0 0 1px rgba(0,0,0,0.06)"
                            },
                            transition: { duration: 0.4, ease: EASE$1 }
                          }
                        )
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx("div", { className: "flex justify-center gap-2 mt-3", children: PORTRAITS.map((_, i) => /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: () => setCurrentImage(i),
                      className: "rounded-full transition-all duration-500 flex items-center justify-center",
                      style: {
                        width: 24,
                        height: 24,
                        backgroundColor: "transparent"
                      },
                      "aria-label": `Photo ${i + 1}`,
                      children: /* @__PURE__ */ jsx(
                        "span",
                        {
                          className: "rounded-full",
                          style: {
                            width: i === currentImage ? 18 : 5,
                            height: 5,
                            backgroundColor: i === currentImage ? ACCENT_HEX : isDarkMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)",
                            transition: "all 0.5s"
                          }
                        }
                      )
                    },
                    i
                  )) }),
                  /* @__PURE__ */ jsx(CadCorners, { active: imageHovered, isDark: isDarkMode })
                ] })
              ]
            }
          )
        ] })
      ]
    }
  );
}
const SOCIAL_LINKS_DATA = {
  github: "https://github.com/mahmoud-ath",
  instagram: "https://instagram.com/mahmoudelgharib1",
  linkedin: "https://linkedin.com/in/mahmoud-el-gharib",
  email: "elgharib.mahmoud2@gmail.com",
  wattsaps: "https://wa.me/+212777440052"
};
const SOCIAL_LINKS = [
  { icon: Mail, label: "Email", href: `mailto:${SOCIAL_LINKS_DATA.email}`, color: "text-themeRed" },
  { icon: Github, label: "GitHub", href: SOCIAL_LINKS_DATA.github, color: "text-gray-300" },
  { icon: Linkedin, label: "LinkedIn", href: SOCIAL_LINKS_DATA.linkedin, color: "text-gray-300" },
  { icon: Instagram, label: "Instagram", href: SOCIAL_LINKS_DATA.instagram, color: "text-gray-300" },
  { icon: FaWhatsapp, label: "Wattsaps", href: SOCIAL_LINKS_DATA.wattsaps, color: "text-green-400" }
];
const throttle = (func, limit) => {
  let lastCall = 0;
  return () => {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      func();
    }
  };
};
const useCurrentSection = () => {
  const [isDarkBackground, setIsDarkBackground] = useState(false);
  useEffect(() => {
    const checkBackground = () => {
      const sections = document.querySelectorAll("section[id]");
      let darkFound = false;
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3) {
          const element = section;
          if (element.id === "contact") {
            darkFound = true;
            return;
          }
          const bgColor = window.getComputedStyle(element).backgroundColor;
          if (bgColor && bgColor !== "rgba(0, 0, 0, 0)") {
            const rgbMatch = bgColor.match(/\d+/g);
            if (rgbMatch && rgbMatch.length >= 3) {
              const [r, g, b] = rgbMatch.map(Number);
              const brightness = (r * 299 + g * 587 + b * 114) / 1e3;
              if (brightness < 120) {
                darkFound = true;
              }
            }
          }
        }
      });
      setIsDarkBackground(darkFound);
    };
    checkBackground();
    const throttledCheck = throttle(checkBackground, 50);
    window.addEventListener("scroll", throttledCheck, { passive: true });
    window.addEventListener("resize", checkBackground);
    return () => {
      window.removeEventListener("scroll", throttledCheck);
      window.removeEventListener("resize", checkBackground);
    };
  }, []);
  return isDarkBackground;
};
const SideElements = () => {
  const isDarkBackground = useCurrentSection();
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: `fixed left-6 bottom-0 hidden md:flex flex-col items-center gap-6 z-30 transition-colors duration-300 ${isDarkBackground ? "text-white" : "text-themeDark"}`, children: [
      /* @__PURE__ */ jsx("a", { href: SOCIAL_LINKS_DATA.github, target: "_blank", rel: "noreferrer", "aria-label": "GitHub", className: "p-2 hover:-translate-y-1 transition-transform duration-300 hover:text-themeRed", children: /* @__PURE__ */ jsx(Github, { size: 20 }) }),
      /* @__PURE__ */ jsx("a", { href: SOCIAL_LINKS_DATA.instagram, target: "_blank", rel: "noreferrer", "aria-label": "Instagram", className: "p-2 hover:-translate-y-1 transition-transform duration-300 hover:text-themeRed", children: /* @__PURE__ */ jsx(Instagram, { size: 20 }) }),
      /* @__PURE__ */ jsx("a", { href: SOCIAL_LINKS_DATA.linkedin, target: "_blank", rel: "noreferrer", "aria-label": "LinkedIn", className: "p-2 hover:-translate-y-1 transition-transform duration-300 hover:text-themeRed", children: /* @__PURE__ */ jsx(Linkedin, { size: 20 }) }),
      /* @__PURE__ */ jsx("a", { href: SOCIAL_LINKS_DATA.wattsaps, target: "_blank", rel: "noreferrer", "aria-label": "WhatsApp", className: "p-2 hover:-translate-y-1 transition-transform duration-300 hover:text-green-400", children: /* @__PURE__ */ jsx(FaWhatsapp, { size: 20 }) }),
      /* @__PURE__ */ jsx("div", { className: `w-[1px] h-24 mt-2 transition-colors duration-300 ${isDarkBackground ? "bg-white" : "bg-themeDark"}` })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: `fixed right-6 bottom-0 hidden md:flex flex-col items-center gap-6 z-30 transition-colors duration-300 ${isDarkBackground ? "text-white" : "text-themeDark"}`, children: [
      /* @__PURE__ */ jsx("a", { href: `mailto:${SOCIAL_LINKS_DATA.email}`, className: "writing-vertical-rl hover:-translate-y-1 transition-transform duration-300 text-sm tracking-widest hover:text-themeRed", style: { writingMode: "vertical-rl" }, children: SOCIAL_LINKS_DATA.email }),
      /* @__PURE__ */ jsx("div", { className: `w-[1px] h-24 mt-2 transition-colors duration-300 ${isDarkBackground ? "bg-white" : "bg-themeDark"}` })
    ] })
  ] });
};
const SectionHeader = ({ title }) => {
  return /* @__PURE__ */ jsxs(
    motion.div,
    {
      initial: { opacity: 0, x: -50 },
      whileInView: { opacity: 1, x: 0 },
      viewport: { once: true },
      transition: { duration: 0.6 },
      className: "flex items-center gap-4 mb-12 w-full",
      children: [
        /* @__PURE__ */ jsx("h2", { className: "text-2xl md:text-4xl font-bold font-heading text-slate-900 dark:text-white whitespace-nowrap", children: title }),
        /* @__PURE__ */ jsx("div", { className: "h-[1px] bg-slate-900/30 dark:bg-white/30 w-full max-w-xs md:max-w-md" })
      ]
    }
  );
};
const experienceData = [
  {
    id: "exp-1",
    company: "Cloud Marketing Hub",
    role: "Internship - Centralized System for Managing and Analyzing Data",
    date: "April 2025 - June 2025",
    location: "Tangier, Morocco",
    description: "Designed and developed a centralized data management system, reducing average task time by 65% and improving cross-team coordination. Automated analysis and reporting of over 500,000 monthly marketing emails, cutting manual data handling by 80%. Implemented secure role-based access control (RBAC) and two-factor authentication (2FA) via Telegram, strengthening data governance for 400+ employees.",
    skills: ["Python", "Django", "PostgreSQL", "REST API", "Redis", "Next.js"]
  }
];
const educationData = [
  {
    id: "edu-1",
    degree: "Master",
    field: "Artificial Intelligence and Data Sciences (AI2SD)",
    institution: "Faculty of Science and Technology Tangier",
    location: "Tangier, Morocco",
    date: "2025 – 2027",
    status: "in-progress",
    description: "Pursuing advanced studies in Artificial Intelligence and Data Science, focusing on cutting-edge machine learning techniques, deep learning architectures, and big data analytics for real-world applications.",
    focusAreas: ["Machine Learning", "Deep Learning", "Data Mining", "NLP", "Computer Vision", "Big Data", "Statistical Modeling"]
  },
  {
    id: "edu-2",
    degree: "Bachelor",
    field: "Data Analytics (AD)",
    institution: "Faculty of Science and Technology Tangier",
    location: "Tangier, Morocco",
    date: "2024 – 2025",
    status: "completed",
    description: "Specialized training in data analytics methodologies, statistical analysis, and business intelligence tools to extract meaningful insights from complex datasets.",
    focusAreas: ["Data Analysis", "Statistics", "Visualization", "Databases", "Python", "BI Tools", "Predictive Modeling"]
  },
  {
    id: "edu-3",
    degree: "DEUST",
    field: "Mathematics, Computer Science, Physics, Chemistry (MIPC)",
    institution: "Faculty of Science and Technology Tangier",
    location: "Tangier, Morocco",
    date: "2021 – 2024",
    status: "completed",
    description: "Foundational degree covering core scientific disciplines with emphasis on mathematical reasoning, programming fundamentals, and scientific research methodologies.",
    focusAreas: ["Advanced Math", "Algorithms", "Physics", "Chemistry", "Programming", "Scientific Computing", "Research Methods"]
  },
  {
    id: "edu-4",
    degree: "High School Diploma",
    field: "Physical and Chemical Sciences",
    institution: "Dhar Ben Ayad High School",
    location: "Chefchaouen, Morocco",
    date: "2021",
    status: "completed",
    description: "High school education with specialization in physical and chemical sciences, building strong foundations in scientific reasoning and analytical thinking.",
    focusAreas: ["Physics", "Chemistry", "Mathematics", "Science Research", "Analytical Skills", "Lab Work", "Problem Solving"]
  }
];
const certificationsData = [
  {
    id: "cert-1",
    name: "AI Career Essentials Programme",
    issuer: "ALX Africa",
    date: "2025",
    status: "active",
    image: "Experience/certifications/alx.webp",
    description: "Comprehensive program covering essential AI concepts, practical applications, and career development in the field of artificial intelligence. Developed hands-on skills in AI tools and methodologies.",
    skills: ["AI Fundamentals", "Machine Learning Basics", "Data Analysis", "AI Ethics", "Career Development"],
    credentialUrl: [
      "Experience/certifications/alx-certificats.webp"
    ]
  }
];
const API_BASE_URL = "/api";
async function readApiError(response, fallback) {
  const payload = await response.json().catch(() => null);
  if (payload && typeof payload === "object") {
    const message = payload.error ?? payload.message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
}
async function requestJson(input, init = {}, fallbackError = "Request failed") {
  const response = await fetch(input, init);
  if (!response.ok) {
    throw new Error(await readApiError(response, `${fallbackError} (${response.status})`));
  }
  return await response.json();
}
const JOURNEY_FALLBACK = {
  experience: experienceData,
  education: educationData,
  certifications: certificationsData
};
const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december"
];
function dateScore(value) {
  if (!value) return 0;
  const text = String(value).toLowerCase();
  let best = 0;
  for (const match of text.matchAll(/(\d{4})/g)) {
    const year = Number(match[1]);
    if (year < 1900 || year > 2100) continue;
    let month = 0;
    const before = text.slice(Math.max(0, (match.index ?? 0) - 12), match.index ?? 0);
    for (let i = 0; i < MONTH_NAMES.length; i += 1) {
      if (before.includes(MONTH_NAMES[i])) month = i + 1;
    }
    if (!month) {
      const after = text.slice((match.index ?? 0) + 4, (match.index ?? 0) + 10);
      const numeric = after.match(/(\d{1,2})/);
      if (numeric) {
        const parsed = Number(numeric[1]);
        if (parsed >= 1 && parsed <= 12) month = parsed;
      }
    }
    best = Math.max(best, year * 100 + month);
  }
  return best;
}
function pickLatestJourneyId(items) {
  if (!Array.isArray(items) || items.length === 0) return "";
  let bestId = items[0].id;
  let bestScore = dateScore(items[0].date);
  for (const item2 of items.slice(1)) {
    const score = dateScore(item2.date);
    if (score > bestScore) {
      bestScore = score;
      bestId = item2.id;
    }
  }
  return bestId;
}
function normalizeJourney(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return JOURNEY_FALLBACK;
  return {
    experience: Array.isArray(data.experience) ? data.experience : [],
    education: Array.isArray(data.education) ? data.education : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : []
  };
}
async function loadJourneyFromAPI() {
  try {
    const response = await fetch(`${API_BASE_URL}/journey`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (data && typeof data === "object") return normalizeJourney(data);
  } catch (error) {
    console.error("Error loading journey from API:", error);
  }
  try {
    const response = await fetch("/data/journey.json");
    if (response.ok) {
      const data = await response.json();
      if (data && typeof data === "object") return normalizeJourney(data);
    }
  } catch (fallbackError) {
    console.error("Static journey JSON fallback failed:", fallbackError);
  }
  return JOURNEY_FALLBACK;
}
async function getJourney() {
  return loadJourneyFromAPI();
}
async function createJourneyItem(type, item2) {
  const response = await fetch(`${API_BASE_URL}/journey/${type}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item2)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  return await response.json();
}
async function updateJourneyItem(type, id, updates) {
  const response = await fetch(
    `${API_BASE_URL}/journey/${type}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates)
    }
  );
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  return await response.json();
}
async function deleteJourneyItem(type, id) {
  const response = await fetch(
    `${API_BASE_URL}/journey/${type}/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
}
async function replaceJourneyType(type, items) {
  const response = await fetch(`${API_BASE_URL}/journey/${type}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(items)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  const result = await response.json();
  return Array.isArray(result?.data) ? result.data : items;
}
async function uploadCertificationImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("slug", file.name);
  const response = await fetch(`${API_BASE_URL}/upload/certification`, {
    method: "POST",
    body: formData
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  const result = await response.json();
  return result.filePath;
}
const SKILLS_BY_CATEGORY_WITH_PROFICIENCY = {
  "Programming Languages": [
    { name: "Python", proficiency: "Advanced" },
    { name: "JavaScript", proficiency: "Intermediate" },
    { name: "TypeScript", proficiency: "Intermediate" },
    { name: "C++", proficiency: "Intermediate" },
    { name: "C", proficiency: "Advanced" }
  ],
  "Frontend": [
    { name: "React", proficiency: "Advanced" },
    { name: "Next.js", proficiency: "Advanced" },
    { name: "Tailwind CSS", proficiency: "Advanced" },
    { name: "Framer Motion", proficiency: "Intermediate" }
  ],
  "Backend": [
    // { name: 'Node.js', proficiency: 'Advanced' },
    { name: "Django", proficiency: "Advanced" },
    { name: "FastAPI", proficiency: "Intermediate" }
    // { name: 'Express.js', proficiency: 'Advanced' }
  ],
  "Databases": [
    { name: "PostgreSQL", proficiency: "Advanced" },
    // { name: 'MongoDB', proficiency: 'Intermediate' },
    { name: "Redis", proficiency: "Intermediate" },
    { name: "mysql", proficiency: "Intermediate" }
  ],
  "Data & AI": [
    { name: "Machine Learning", proficiency: "Advanced" },
    // { name: 'TensorFlow', proficiency: 'Intermediate' },
    { name: "Pandas", proficiency: "Advanced" },
    { name: "NumPy", proficiency: "Advanced" },
    { name: "Scikit-learn", proficiency: "Advanced" }
  ],
  "DevOps & Tools": [
    { name: "Docker", proficiency: "Intermediate" },
    { name: "Git", proficiency: "Advanced" },
    { name: "GitHub", proficiency: "Advanced" },
    // { name: 'AWS', proficiency: 'Intermediate' },
    { name: "Linux", proficiency: "Advanced" },
    { name: "VS Code", proficiency: "Advanced" }
  ],
  "Graphic Design": [
    { name: "Adobe Photoshop", proficiency: "Intermediate" },
    { name: "Adobe Illustrator", proficiency: "Intermediate" },
    { name: "Figma", proficiency: "Intermediate" },
    { name: "canva", proficiency: "expert" }
  ],
  "video Editing": [
    { name: "Adobe Premiere Pro", proficiency: "Intermediate" },
    { name: "adobe after effect", proficiency: "Beginner" },
    { name: "DaVinci Resolve", proficiency: "Beginner" }
  ]
};
const FALLBACK_SKILLS = Object.entries(
  SKILLS_BY_CATEGORY_WITH_PROFICIENCY
).flatMap(
  ([category, skills], categoryIndex) => skills.map((skill, skillIndex) => ({
    id: `${categoryIndex + 1}-${skillIndex + 1}`,
    category,
    name: skill.name,
    proficiency: skill.proficiency
  }))
);
async function loadProjectsFromAPI() {
  try {
    const response = await fetch(`${API_BASE_URL}/projects`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error loading projects from API:", error);
    try {
      const response = await fetch("/data/projects.json");
      if (response.ok) {
        return await response.json();
      }
    } catch (fallbackError) {
      console.error("Fallback also failed:", fallbackError);
    }
    return [];
  }
}
async function getAllProjects() {
  return loadProjectsFromAPI();
}
async function createProject(projectData) {
  try {
    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(projectData)
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating project:", error);
    throw new Error("Failed to create project");
  }
}
async function updateProject(id, updates) {
  try {
    const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updates)
    });
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Project with id ${id} not found`);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating project:", error);
    throw error;
  }
}
async function deleteProject(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: "DELETE"
    });
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Project with id ${id} not found`);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error("Error deleting project:", error);
    throw error;
  }
}
async function getProjectImageFolders() {
  const response = await fetch(`${API_BASE_URL}/project-images`);
  if (!response.ok) {
    throw new Error(`Failed to list project folders (${response.status})`);
  }
  const result = await response.json();
  return Array.isArray(result?.folders) ? result.folders : [];
}
async function getProjectFolderImages(folder) {
  const response = await fetch(`${API_BASE_URL}/project-images?folder=${encodeURIComponent(folder)}`);
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `Failed to list images (${response.status})`);
  }
  const result = await response.json();
  return Array.isArray(result?.images) ? result.images : [];
}
async function getAllBlogs() {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Error loading blogs from API:", error);
    try {
      const response = await fetch("/data/blogs.json");
      if (response.ok) return await response.json();
    } catch {
    }
    return [];
  }
}
async function createBlog(blogData) {
  const response = await fetch(`${API_BASE_URL}/blogs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(blogData)
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to create blog");
  }
  return response.json();
}
async function updateBlog(id, blogData) {
  const response = await fetch(`${API_BASE_URL}/blogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(blogData)
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to update blog");
  }
  return response.json();
}
async function deleteBlog(id) {
  const response = await fetch(`${API_BASE_URL}/blogs/${id}`, {
    method: "DELETE"
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to delete blog");
  }
}
async function loadSkillsFromAPI() {
  try {
    const response = await fetch(`${API_BASE_URL}/skills`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (Array.isArray(data)) return data;
  } catch (error) {
    console.error("Error loading skills from API:", error);
  }
  try {
    const response = await fetch("/data/skills.json");
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) return data;
    }
  } catch (fallbackError) {
    console.error("Static skills JSON fallback failed:", fallbackError);
  }
  return FALLBACK_SKILLS;
}
async function getAllSkills() {
  return loadSkillsFromAPI();
}
async function createSkill(skillData) {
  const response = await fetch(`${API_BASE_URL}/skills`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(skillData)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  return await response.json();
}
async function updateSkill(id, updates) {
  const response = await fetch(`${API_BASE_URL}/skills/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  return await response.json();
}
async function deleteSkill(id) {
  const response = await fetch(`${API_BASE_URL}/skills/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
}
async function replaceSkills(skills) {
  const response = await fetch(`${API_BASE_URL}/skills`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(skills)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  const result = await response.json();
  return result?.data ?? skills;
}
async function uploadSkillIcon(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE_URL}/upload/skill-icon`, {
    method: "POST",
    body: formData
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || `HTTP error! status: ${response.status}`);
  }
  const result = await response.json();
  return result.filePath;
}
const EMPTY_APP_DATA = {
  projects: [],
  blogs: [],
  skills: FALLBACK_SKILLS,
  journey: JOURNEY_FALLBACK
};
const AppDataContext = createContext(void 0);
function hasJourneyItems(journey) {
  if (!journey) return false;
  return journey.experience.length + journey.education.length + journey.certifications.length > 0;
}
const pickList = (next, previous) => next.length > 0 ? next : previous;
const AppDataProvider = ({ initialData, children }) => {
  const [data, setData] = useState(() => initialData ?? EMPTY_APP_DATA);
  const [loading, setLoading] = useState(!initialData);
  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([getAllProjects(), getAllBlogs(), getAllSkills(), getJourney()]).then(([projects, blogs, skills, journey]) => {
      if (cancelled) return;
      setData((prev) => ({
        projects: projects.status === "fulfilled" ? pickList(projects.value, prev.projects) : prev.projects,
        blogs: blogs.status === "fulfilled" ? pickList(blogs.value, prev.blogs) : prev.blogs,
        skills: skills.status === "fulfilled" ? pickList(skills.value, prev.skills) : prev.skills,
        journey: journey.status === "fulfilled" && hasJourneyItems(journey.value) ? journey.value : prev.journey
      }));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const value = useMemo(() => ({ data, loading }), [data, loading]);
  return /* @__PURE__ */ jsx(AppDataContext.Provider, { value, children });
};
function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return context;
}
const PROFICIENCY_LEVELS = ["Advanced", "Intermediate", "Beginner"];
const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Databases",
  "Data & AI",
  "Data Engineering",
  "DevOps & Tools",
  "BI & Visualization",
  "Graphic Design",
  "video Editing"
];
const MERGED_CATEGORIES = {
  "Programming Languages & Frameworks": ["Programming Languages", "Frontend", "Backend"],
  // 'Frameworks & Technologies': ['Frontend', 'Backend'],
  Databases: ["Databases"],
  "AI Engineering": ["Data & AI"],
  "Data Engineering": ["Data Engineering"],
  "Cloud & DevOps": ["DevOps & Tools"],
  "BI & Visualization": ["BI & Visualization"],
  "Creative Skills": ["Graphic Design", "video Editing"]
};
function groupSkills(items) {
  const remaining = [...items];
  const result = [];
  const collect = (sourceKeys) => {
    const skills = [];
    for (const key of sourceKeys) {
      for (let i = 0; i < remaining.length; i += 1) {
        if (remaining[i].category === key) {
          skills.push({
            name: remaining[i].name,
            proficiency: remaining[i].proficiency,
            icon: remaining[i].icon
          });
          remaining.splice(i, 1);
          i -= 1;
        }
      }
    }
    return skills;
  };
  for (const [mergedName, sourceKeys] of Object.entries(MERGED_CATEGORIES)) {
    const skills = collect(sourceKeys);
    if (skills.length > 0) result.push({ name: mergedName, skills });
  }
  for (const item2 of remaining) {
    const existing = result.find((group) => group.name === item2.category);
    const entry = { name: item2.name, proficiency: item2.proficiency, icon: item2.icon };
    if (existing) {
      existing.skills.push(entry);
    } else {
      result.push({ name: item2.category, skills: [entry] });
    }
  }
  return result;
}
const getColoredIcon = (iconName) => {
  const icons = {
    // Programming Languages
    "python": "https://api.iconify.design/devicon/python.svg",
    "javascript": "https://api.iconify.design/devicon/javascript.svg",
    "typescript": "https://api.iconify.design/devicon/typescript.svg",
    "java": "https://api.iconify.design/devicon/java.svg",
    "c++": "https://api.iconify.design/devicon/cplusplus.svg",
    "c#": "https://api.iconify.design/devicon/csharp.svg",
    "c": "https://api.iconify.design/devicon/c.svg",
    // Frontend
    "react": "https://api.iconify.design/devicon/react.svg",
    "next.js": "https://api.iconify.design/simple-icons/nextdotjs.svg",
    "vue": "https://api.iconify.design/devicon/vuejs.svg",
    "angular": "https://api.iconify.design/devicon/angular.svg",
    "html": "https://api.iconify.design/devicon/html5.svg",
    "css": "https://api.iconify.design/devicon/css3.svg",
    "sass": "https://api.iconify.design/devicon/sass.svg",
    "tailwind css": "https://api.iconify.design/devicon/tailwindcss.svg",
    "framer motion": "https://api.iconify.design/tabler/brand-framer-motion.svg",
    // Backend
    "node.js": "https://api.iconify.design/devicon/nodejs.svg",
    "express": "https://api.iconify.design/simple-icons/express.svg",
    "django": "/Skills/logos/django.svg",
    "flask": "https://api.iconify.design/simple-icons/flask.svg",
    "spring": "https://api.iconify.design/devicon/spring.svg",
    "FastAPI": "https://api.iconify.design/devicon/fastapi.svg",
    // Databases
    "postgresql": "https://api.iconify.design/devicon/postgresql.svg",
    "mongodb": "https://api.iconify.design/devicon/mongodb.svg",
    "mysql": "https://api.iconify.design/devicon/mysql.svg",
    "redis": "https://api.iconify.design/devicon/redis.svg",
    "sqlite": "https://api.iconify.design/devicon/sqlite.svg",
    "duckdb": "https://api.iconify.design/devicon/duckdb.svg",
    // DevOps & Tools
    "docker": "https://api.iconify.design/devicon/docker.svg",
    "kubernetes": "https://api.iconify.design/devicon/kubernetes.svg",
    "git": "https://api.iconify.design/devicon/git.svg",
    "github": "https://api.iconify.design/devicon/github.svg",
    "aws": "https://api.iconify.design/devicon/amazonwebservices.svg",
    "azure": "https://api.iconify.design/simple-icons/microsoftazure.svg",
    "gcp": "https://api.iconify.design/simple-icons/googlecloud.svg",
    "jenkins": "https://api.iconify.design/devicon/jenkins.svg",
    "vs code": "https://api.iconify.design/devicon/vscode.svg",
    "linux": "https://api.iconify.design/devicon/linux.svg",
    "terraform": "https://api.iconify.design/devicon/terraform.svg",
    // AI/ML
    "tensorflow": "https://api.iconify.design/devicon/tensorflow.svg",
    "pytorch": "https://api.iconify.design/simple-icons/pytorch.svg",
    "pandas": "https://api.iconify.design/devicon/pandas.svg",
    "numpy": "https://api.iconify.design/devicon/numpy.svg",
    "scikit-learn": "https://api.iconify.design/devicon/scikitlearn.svg",
    "opencv": "https://api.iconify.design/devicon/opencv.svg",
    "NLP": "/Skills/logos/nlp.svg",
    "RAG": "/Skills/logos/rag.svg",
    "langchain/langraph": "/Skills/logos/langgraph-langchain.svg",
    // Data Engineering
    "apache spark": "https://api.iconify.design/devicon/apachespark.svg",
    "apache kafka": "https://api.iconify.design/devicon/apachekafka.svg",
    "apache airflow": "https://api.iconify.design/devicon/apacheairflow.svg",
    "apache hop": "https://api.iconify.design/devicon/apache.svg",
    "etl / elt": "/Skills/logos/etl.svg",
    "dataops": "/Skills/logos/data.svg",
    // Data Science
    "jupyter": "https://api.iconify.design/simple-icons/jupyter.svg",
    "tableau": "https://api.iconify.design/simple-icons/tableau.svg",
    "powerbi": "https://api.iconify.design/simple-icons/powerbi.svg",
    // Mobile
    "react native": "https://api.iconify.design/simple-icons/react.svg",
    "flutter": "https://api.iconify.design/simple-icons/flutter.svg",
    "android": "https://api.iconify.design/devicon/android.svg",
    "ios": "https://api.iconify.design/simple-icons/ios.svg",
    //Graphic Design
    "adobe photoshop": "https://api.iconify.design/devicon/photoshop.svg",
    "adobe illustrator": "https://api.iconify.design/devicon/illustrator.svg",
    "figma": "https://api.iconify.design/devicon/figma.svg",
    "canva": "https://api.iconify.design/devicon/canva.svg",
    //video Editing
    "adobe premiere pro": "https://api.iconify.design/devicon/premierepro.svg",
    "adobe after effect": "https://api.iconify.design/devicon/aftereffects.svg",
    "davinci resolve": "https://api.iconify.design/simple-icons/davinciresolve.svg",
    //not found as iconify icons
    "machine learning": "/Skills/logos/brain.svg",
    "data science": "/Skills/logos/data-science.svg",
    "deep learning": "/Skills/logos/deep-learning.svg",
    "natural language processing": "/Skills/logos/nlp.svg",
    "computer vision": "/Skills/logos/vision.svg",
    // BI & Visualization
    "power bi": "https://api.iconify.design/logos/microsoft-power-bi.svg",
    "dax": "https://api.iconify.design/logos/microsoft-power-bi.svg",
    "plotly": "https://api.iconify.design/simple-icons/plotly.svg",
    "streamlit": "https://api.iconify.design/simple-icons/streamlit.svg"
  };
  return icons[iconName] || icons[iconName.toLowerCase()] || "";
};
const ICONIFY_COLLECTIONS = [
  "devicon",
  "simple-icons",
  "logos",
  "skill-icons",
  "tabler",
  "mdi"
];
const buildIconifyUrl = (collection, iconName) => {
  const collectionName = collection.trim();
  const icon = iconName.trim();
  if (!collectionName || !icon) return "";
  return `https://api.iconify.design/${collectionName}/${icon}.svg`;
};
const getAutoIcon = (name) => getColoredIcon(name);
const resolveSkillIcon = (icon, name) => {
  const explicit = (icon ?? "").trim();
  if (explicit) return explicit;
  return getColoredIcon(name);
};
const ProficiencyDots = ({ level }) => {
  const count = level === "Advanced" ? 3 : level === "Intermediate" ? 2 : 1;
  return /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1", children: [0, 1, 2].map((i) => /* @__PURE__ */ jsx(
    "div",
    {
      className: `w-2 h-2 rounded-full transition-all duration-300 ${i < count ? level === "Advanced" ? "bg-green-500 dark:bg-green-400" : level === "Intermediate" ? "bg-blue-500 dark:bg-blue-400" : "bg-amber-500 dark:bg-amber-400" : "bg-slate-300 dark:bg-slate-600"}`
    },
    i
  )) });
};
const Skills = () => {
  const { data } = useAppData();
  const skills = data.skills;
  const mergedCategories = useMemo(() => groupSkills(skills), [skills]);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };
  const skillVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } }
  };
  const toggleCategory = (category) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };
  return /* @__PURE__ */ jsx("section", { id: "skills", className: "py-24 px-6 md:px-24 bg-white dark:bg-slate-950", children: /* @__PURE__ */ jsxs("div", { className: "container max-w-6xl mx-auto relative z-10", children: [
    /* @__PURE__ */ jsx(SectionHeader, { title: "Skills" }),
    /* @__PURE__ */ jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        className: "mt-1",
        children: [
          /* @__PURE__ */ jsx(
            motion.div,
            {
              initial: { opacity: 0 },
              whileInView: { opacity: 1 },
              viewport: { once: true },
              transition: { delay: 0.6 },
              className: "hidden lg:block",
              children: /* @__PURE__ */ jsx(
                motion.div,
                {
                  variants: containerVariants,
                  initial: "hidden",
                  whileInView: "visible",
                  viewport: { once: true },
                  className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6",
                  children: mergedCategories.map(({ name: category, skills: skills2 }) => /* @__PURE__ */ jsxs(
                    motion.div,
                    {
                      variants: itemVariants,
                      className: "space-y-4",
                      children: [
                        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                          /* @__PURE__ */ jsx("h3", { className: "text-base font-semibold text-slate-900 dark:text-white", children: category }),
                          /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full", children: skills2.length })
                        ] }),
                        /* @__PURE__ */ jsx("div", { className: "space-y-2", children: skills2.map((skill) => {
                          const iconUrl = resolveSkillIcon(skill.icon, skill.name);
                          return /* @__PURE__ */ jsxs(
                            motion.div,
                            {
                              variants: skillVariants,
                              whileHover: { y: -2, scale: 1.02 },
                              transition: { duration: 0.2 },
                              className: "flex items-center justify-between py-2.5 px-3 rounded-lg transition-all duration-300 \n                            bg-white/50 dark:bg-slate-800/50 \n                            border border-slate-200/40 dark:border-slate-700/40\n                            hover:bg-white/70 dark:hover:bg-slate-800/70\n                            hover:border-slate-300/60 dark:hover:border-slate-600/60\n                            hover:shadow-md hover:shadow-slate-200/30 dark:hover:shadow-slate-900/20\n                            group",
                              children: [
                                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 flex-1 min-w-0", children: [
                                  iconUrl && /* @__PURE__ */ jsx(
                                    motion.img,
                                    {
                                      src: iconUrl,
                                      alt: skill.name,
                                      className: "w-4 h-4 object-contain flex-shrink-0",
                                      loading: "lazy",
                                      whileHover: { scale: 1.2, rotate: 8 },
                                      transition: { duration: 0.2 }
                                    }
                                  ),
                                  /* @__PURE__ */ jsx("span", { className: "text-sm text-slate-700 dark:text-slate-300 truncate group-hover:text-slate-900 dark:group-hover:text-white transition-colors duration-200", children: skill.name })
                                ] }),
                                /* @__PURE__ */ jsx(ProficiencyDots, { level: skill.proficiency })
                              ]
                            },
                            `${category}-${skill.name}`
                          );
                        }) })
                      ]
                    },
                    category
                  ))
                }
              )
            }
          ),
          /* @__PURE__ */ jsx(
            motion.div,
            {
              initial: { opacity: 0 },
              whileInView: { opacity: 1 },
              viewport: { once: true },
              transition: { delay: 0.6 },
              className: "lg:hidden space-y-3",
              children: mergedCategories.map(({ name: category, skills: skills2 }) => {
                const isExpanded = expandedCategory === category;
                return /* @__PURE__ */ jsxs(
                  motion.div,
                  {
                    className: "border-2 border-slate-200 dark:border-slate-700/60 rounded-xl overflow-hidden transition-all duration-300 hover:border-slate-300 dark:hover:border-slate-600",
                    children: [
                      /* @__PURE__ */ jsxs(
                        motion.button,
                        {
                          onClick: () => toggleCategory(category),
                          whileHover: { backgroundColor: "rgba(0,0,0,0.02)" },
                          className: "w-full px-4 py-4 flex items-center justify-between bg-gradient-to-r from-white to-slate-50 dark:from-slate-800/80 dark:to-slate-800/50 transition-all duration-300 group",
                          children: [
                            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                              /* @__PURE__ */ jsx("h4", { className: "text-base font-semibold text-slate-900 dark:text-white text-left transition-colors duration-300", children: category }),
                              /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-200/60 dark:bg-slate-700/60 px-2 py-0.5 rounded-full", children: skills2.length })
                            ] }),
                            /* @__PURE__ */ jsx(
                              motion.div,
                              {
                                animate: { rotate: isExpanded ? 180 : 0 },
                                transition: { duration: 0.3, ease: "easeInOut" },
                                className: "flex-shrink-0 ml-3",
                                children: /* @__PURE__ */ jsx(
                                  ChevronDown,
                                  {
                                    size: 20,
                                    className: "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-300 transition-colors duration-300"
                                  }
                                )
                              }
                            )
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsx(AnimatePresence, { children: isExpanded && /* @__PURE__ */ jsx(
                        motion.div,
                        {
                          initial: { opacity: 0, height: 0 },
                          animate: { opacity: 1, height: "auto" },
                          exit: { opacity: 0, height: 0 },
                          transition: { duration: 0.3, ease: "easeInOut" },
                          className: "overflow-hidden",
                          children: /* @__PURE__ */ jsx("div", { className: "px-4 py-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-700/60 space-y-2 transition-colors duration-300", children: skills2.map((skill) => {
                            const iconUrl = resolveSkillIcon(skill.icon, skill.name);
                            return /* @__PURE__ */ jsxs(
                              motion.div,
                              {
                                initial: { opacity: 0, x: -10 },
                                animate: { opacity: 1, x: 0 },
                                transition: { duration: 0.2 },
                                className: "flex items-center justify-between py-2.5 px-3 rounded-lg transition-all duration-300 \n                                  bg-white/70 dark:bg-slate-700/50\n                                  border border-slate-100 dark:border-slate-600/40\n                                  hover:bg-white dark:hover:bg-slate-700\n                                  hover:shadow-sm hover:shadow-slate-200/50 dark:hover:shadow-slate-900/30",
                                children: [
                                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 flex-1 min-w-0", children: [
                                    iconUrl && /* @__PURE__ */ jsx(
                                      motion.img,
                                      {
                                        src: iconUrl,
                                        alt: skill.name,
                                        className: "w-4 h-4 object-contain flex-shrink-0",
                                        loading: "lazy"
                                      }
                                    ),
                                    /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-slate-700 dark:text-slate-300 truncate transition-colors duration-200", children: skill.name })
                                  ] }),
                                  /* @__PURE__ */ jsx(ProficiencyDots, { level: skill.proficiency })
                                ]
                              },
                              `${category}-${skill.name}`
                            );
                          }) })
                        }
                      ) })
                    ]
                  },
                  category
                );
              })
            }
          )
        ]
      }
    )
  ] }) });
};
const WorkExperience = ({ data, activeId, onItemChange }) => {
  const activeExperience = data.find((exp) => exp.id === activeId) || data[0];
  return /* @__PURE__ */ jsx("div", { className: "bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-sm border border-white/80 dark:border-slate-700/80 transition-colors duration-300", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col lg:flex-row gap-6 lg:gap-8", children: [
    /* @__PURE__ */ jsxs("div", { className: "lg:w-1/3", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-slate-900 dark:text-white mb-4 pb-3 border-b border-slate-200/60 dark:border-slate-700/60 transition-colors duration-300", children: "Work History" }),
      /* @__PURE__ */ jsx("div", { className: "space-y-2 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar", children: data.map((exp, idx) => /* @__PURE__ */ jsxs(
        motion.button,
        {
          initial: { opacity: 0, x: -20 },
          animate: { opacity: 1, x: 0 },
          transition: { delay: idx * 0.1 },
          onClick: () => onItemChange(exp.id),
          className: `w-full text-left p-4 rounded-2xl transition-all duration-300 ${activeId === exp.id ? "bg-themeRed/10 border-2 border-themeRed shadow-md dark:bg-themeRed/20 dark:border-themeRed/60" : "bg-white/50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm dark:hover:shadow-slate-700/20"}`,
          children: [
            /* @__PURE__ */ jsx("p", { className: `font-semibold text-sm transition-colors duration-300 ${activeId === exp.id ? "text-green-700 dark:text-green-400" : "text-slate-900 dark:text-white"}`, children: exp.company }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1 transition-colors duration-300", children: exp.role }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 dark:text-slate-500 mt-2 transition-colors duration-300", children: exp.date })
          ]
        },
        exp.id
      )) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "lg:w-2/3", children: /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsxs(
      motion.div,
      {
        initial: { opacity: 0, x: 20 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -20 },
        transition: { duration: 0.3 },
        className: "bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-5 md:p-6 border border-white/80 dark:border-slate-700/80 h-full transition-colors duration-300",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h4", { className: "text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-300", children: activeExperience.role }),
              /* @__PURE__ */ jsxs("p", { className: "text-green-700 dark:text-green-400 font-semibold transition-colors duration-300", children: [
                "@",
                activeExperience.company
              ] })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "px-4 py-1.5 bg-gray-100 dark:bg-slate-700/50 rounded-full text-sm text-gray-600 dark:text-slate-300 font-medium whitespace-nowrap transition-colors duration-300", children: activeExperience.date })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 mb-5 transition-colors duration-300", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsx("span", { children: activeExperience.location })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-slate-300 leading-relaxed mb-6 text-sm md:text-base transition-colors duration-300", children: activeExperience.description }),
          activeExperience.skills && activeExperience.skills.length > 0 && /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h5", { className: "font-semibold text-gray-900 dark:text-white mb-3 text-sm transition-colors duration-300", children: "Technologies & Tools" }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: activeExperience.skills.map((skill, index) => /* @__PURE__ */ jsx(
              motion.span,
              {
                initial: { opacity: 0, scale: 0.8 },
                animate: { opacity: 1, scale: 1 },
                transition: { delay: index * 0.05 },
                className: "px-3 py-1.5 bg-themeRed/10 dark:bg-themeRed/20 text-themeRed dark:text-themeRed/90 rounded-full text-xs md:text-sm font-medium border border-themeRed/20 dark:border-themeRed/30 transition-colors duration-300",
                children: skill
              },
              index
            )) })
          ] })
        ]
      },
      activeExperience.id
    ) }) })
  ] }) });
};
const getDegreeShortName = (degree) => {
  const degreeMap = {
    "Master": "MSc",
    "Bachelor": "BSc",
    "DEUST": "DEUST",
    "High School Diploma": "HS"
  };
  for (const [key, value] of Object.entries(degreeMap)) {
    if (degree.includes(key)) return value;
  }
  return degree.split(" ")[0];
};
const getEducationIcon = (degree) => {
  if (degree.includes("Master")) return /* @__PURE__ */ jsx(GraduationCap, { className: "w-6 h-6" });
  if (degree.includes("Bachelor")) return /* @__PURE__ */ jsx(BookOpen, { className: "w-6 h-6" });
  if (degree.includes("DEUST")) return /* @__PURE__ */ jsx(Library, { className: "w-6 h-6" });
  return /* @__PURE__ */ jsx(Building2, { className: "w-6 h-6" });
};
const getStatusColor = (status) => {
  switch (status) {
    case "completed":
      return { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" };
    case "in-progress":
      return { bg: "bg-themeRed/10", text: "text-green-700 dark:text-green-400", border: "border-themeRed/30" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-600", border: "border-gray-200" };
  }
};
const Education = ({ data, activeId, onItemChange }) => {
  const activeEducation = data.find((edu) => edu.id === activeId) || data[0];
  return /* @__PURE__ */ jsx("div", { className: "bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-8 shadow-sm border border-white/80 dark:border-slate-700/80 transition-colors duration-300", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 sm:gap-6 lg:flex-row lg:gap-8", children: [
    /* @__PURE__ */ jsxs("div", { className: "lg:w-1/3", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 pb-2 sm:pb-3 border-b border-gray-200/60 dark:border-slate-700/60 transition-colors duration-300", children: "Academic Timeline" }),
      /* @__PURE__ */ jsx("div", { className: "space-y-2 max-h-[250px] sm:max-h-[300px] lg:max-h-[350px] overflow-y-auto pr-1 sm:pr-2 custom-scrollbar", children: data.map((edu, idx) => {
        const statusColors = getStatusColor(edu.status);
        return /* @__PURE__ */ jsxs(
          motion.button,
          {
            initial: { opacity: 0, x: -20 },
            animate: { opacity: 1, x: 0 },
            transition: { delay: idx * 0.1 },
            onClick: () => onItemChange(edu.id),
            className: `w-full text-left p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-300 ${activeId === edu.id ? "bg-themeRed/10 dark:bg-themeRed/20 border-2 border-themeRed dark:border-themeRed/60 shadow-md" : "bg-white/50 dark:bg-slate-800/50 border border-gray-200/50 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600 hover:shadow-sm dark:hover:shadow-slate-700/20"}`,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-2", children: [
                /* @__PURE__ */ jsx("div", { className: "text-gray-700 dark:text-slate-300 transition-colors duration-300 shrink-0", children: getEducationIcon(edu.degree) }),
                /* @__PURE__ */ jsx("span", { className: `text-xs px-2 py-0.5 rounded-full font-medium border transition-colors duration-300 shrink-0 ${statusColors.bg} ${statusColors.text} ${statusColors.border}`, children: getDegreeShortName(edu.degree) })
              ] }),
              /* @__PURE__ */ jsx("p", { className: `font-semibold text-sm transition-colors duration-300 line-clamp-2 ${activeId === edu.id ? "text-themeRed dark:text-themeRed" : "text-gray-900 dark:text-white"}`, children: edu.institution }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-1 transition-colors duration-300", children: edu.field }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mt-2 gap-2", children: [
                /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-400 dark:text-slate-500 transition-colors duration-300 truncate", children: edu.date }),
                edu.status === "in-progress" && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 text-xs text-themeRed font-medium transition-colors duration-300 shrink-0", children: [
                  /* @__PURE__ */ jsx(Clock, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Current" })
                ] })
              ] })
            ]
          },
          edu.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "lg:w-2/3", children: /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsxs(
      motion.div,
      {
        initial: { opacity: 0, x: 20 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -20 },
        transition: { duration: 0.3 },
        className: "bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 border border-white/80 dark:border-slate-700/80 h-full transition-colors duration-300",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 mb-4 sm:mb-5", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 sm:gap-3 mb-2", children: [
                /* @__PURE__ */ jsx("div", { className: "text-themeRed transition-colors duration-300 shrink-0", children: getEducationIcon(activeEducation.degree) }),
                /* @__PURE__ */ jsx("h4", { className: "text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300 line-clamp-2", children: activeEducation.degree })
              ] }),
              /* @__PURE__ */ jsxs("p", { className: "text-themeRed font-semibold text-sm sm:text-base transition-colors duration-300 line-clamp-1", children: [
                "@",
                activeEducation.institution
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3", children: [
              /* @__PURE__ */ jsx("span", { className: "px-3 sm:px-4 py-1 sm:py-1.5 bg-gray-100 dark:bg-slate-700/50 rounded-full text-xs sm:text-sm text-gray-600 dark:text-slate-300 font-medium whitespace-nowrap transition-colors duration-300 w-fit", children: activeEducation.date }),
              (() => {
                const statusColors = getStatusColor(activeEducation.status);
                return /* @__PURE__ */ jsx("span", { className: `px-2 sm:px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 transition-colors duration-300 w-fit ${statusColors.bg} ${statusColors.text} ${statusColors.border}`, children: activeEducation.status === "completed" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(CheckCircle2, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Completed" }),
                  /* @__PURE__ */ jsx("span", { className: "sm:hidden", children: "Done" })
                ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(Clock, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "In Progress" }),
                  /* @__PURE__ */ jsx("span", { className: "sm:hidden", children: "Current" })
                ] }) });
              })()
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs sm:text-sm text-gray-500 dark:text-slate-400 mb-4 sm:mb-5 transition-colors duration-300", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "w-3 sm:w-4 h-3 sm:h-4 shrink-0" }),
            /* @__PURE__ */ jsx("span", { className: "truncate", children: activeEducation.location })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mb-4 sm:mb-5", children: [
            /* @__PURE__ */ jsx("h5", { className: "font-semibold text-gray-900 dark:text-white mb-2 text-xs sm:text-sm transition-colors duration-300", children: "Field of Study" }),
            /* @__PURE__ */ jsx("p", { className: "text-gray-700 dark:text-slate-300 font-medium text-sm sm:text-base transition-colors duration-300", children: activeEducation.field })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-slate-300 leading-relaxed mb-4 sm:mb-6 text-sm sm:text-base transition-colors duration-300", children: activeEducation.description }),
          activeEducation.focusAreas && activeEducation.focusAreas.length > 0 && /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h5", { className: "font-semibold text-gray-900 dark:text-white mb-2 sm:mb-3 text-xs sm:text-sm transition-colors duration-300", children: "Key Focus Areas" }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5 sm:gap-2", children: activeEducation.focusAreas.map((area, index) => /* @__PURE__ */ jsx(
              motion.span,
              {
                initial: { opacity: 0, scale: 0.8 },
                animate: { opacity: 1, scale: 1 },
                transition: { delay: index * 0.05 },
                className: "px-2 sm:px-3 py-1 sm:py-1.5 bg-themeRed/10 dark:bg-themeRed/20 text-themeRed dark:text-themeRed/90 rounded-full text-xs sm:text-sm font-medium border border-themeRed/20 dark:border-themeRed/30 transition-colors duration-300",
                children: area
              },
              index
            )) })
          ] })
        ]
      },
      activeEducation.id
    ) }) })
  ] }) });
};
const getCertificationIcon = (issuer) => {
  const iconMap = {
    "ALX Africa": /* @__PURE__ */ jsx(Globe, { className: "w-6 h-6" }),
    "Coursera": /* @__PURE__ */ jsx(BookOpen, { className: "w-6 h-6" }),
    "Google": /* @__PURE__ */ jsx(Search, { className: "w-6 h-6" }),
    "Microsoft": /* @__PURE__ */ jsx(Code2, { className: "w-6 h-6" }),
    "AWS": /* @__PURE__ */ jsx(Cloud, { className: "w-6 h-6" }),
    "IBM": /* @__PURE__ */ jsx(Hexagon, { className: "w-6 h-6" }),
    "Meta": /* @__PURE__ */ jsx(Smartphone, { className: "w-6 h-6" }),
    "Udemy": /* @__PURE__ */ jsx(GraduationCap, { className: "w-6 h-6" }),
    "LinkedIn": /* @__PURE__ */ jsx(Briefcase, { className: "w-6 h-6" })
  };
  for (const [key, value] of Object.entries(iconMap)) {
    if (issuer.includes(key)) return value;
  }
  return /* @__PURE__ */ jsx(Award, { className: "w-6 h-6" });
};
const getStatusBadge = (status) => {
  const badges = {
    active: {
      colors: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700",
      icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "w-3 h-3" }),
      label: "Active"
    },
    expired: {
      colors: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700",
      icon: /* @__PURE__ */ jsx(Clock, { className: "w-3 h-3" }),
      label: "Expired"
    },
    "in-progress": {
      colors: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700",
      icon: /* @__PURE__ */ jsx(Clock, { className: "w-3 h-3" }),
      label: "In Progress"
    }
  };
  return badges[status] || badges.active;
};
const Certifications = ({ data, activeId, onItemChange }) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const activeCertification = data.find((cert) => cert.id === activeId) || data[0];
  const credentialImages = activeCertification.credentialUrl ? Array.isArray(activeCertification.credentialUrl) ? activeCertification.credentialUrl : [activeCertification.credentialUrl] : [];
  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % credentialImages.length);
  };
  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + credentialImages.length) % credentialImages.length);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { className: "bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-8 shadow-sm border border-white/80 dark:border-slate-700/80 transition-colors duration-300", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "lg:w-1/3", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 pb-2 sm:pb-3 border-b border-gray-200/60 dark:border-slate-700/60 transition-colors duration-300", children: "Certifications" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2 max-h-[250px] sm:max-h-[300px] lg:max-h-[350px] overflow-y-auto pr-1 sm:pr-2 custom-scrollbar", children: data.map((cert, idx) => {
          const statusBadge = getStatusBadge(cert.status);
          return /* @__PURE__ */ jsx(
            motion.button,
            {
              initial: { opacity: 0, x: -20 },
              animate: { opacity: 1, x: 0 },
              transition: { delay: idx * 0.1 },
              onClick: () => onItemChange(cert.id),
              className: `w-full text-left p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-300 ${activeId === cert.id ? "bg-themeRed/10 dark:bg-themeRed/20 border-2 border-themeRed dark:border-themeRed/60 shadow-md" : "bg-white/50 dark:bg-slate-800/50 border border-gray-200/50 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600 hover:shadow-sm dark:hover:shadow-slate-700/20"}`,
              children: /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2 sm:gap-3", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-2", children: [
                    /* @__PURE__ */ jsx("div", { className: "text-gray-700 dark:text-slate-300 flex-shrink-0 transition-colors duration-300", children: getCertificationIcon(cert.issuer) }),
                    /* @__PURE__ */ jsx("span", { className: `text-xs px-2 py-0.5 rounded-full font-medium border transition-colors duration-300 ${statusBadge.colors} flex items-center gap-1 flex-shrink-0`, children: statusBadge.icon })
                  ] }),
                  /* @__PURE__ */ jsx("p", { className: `font-semibold text-sm transition-colors duration-300 line-clamp-2 ${activeId === cert.id ? "text-green-700 dark:text-green-400" : "text-gray-900 dark:text-white"}`, children: cert.name }),
                  /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-1 transition-colors duration-300", children: [
                    "@",
                    cert.issuer
                  ] }),
                  /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-400 dark:text-slate-500 mt-2 transition-colors duration-300", children: cert.date })
                ] }),
                cert.image && /* @__PURE__ */ jsx(
                  motion.div,
                  {
                    whileHover: { scale: 1.05 },
                    className: "flex-shrink-0 w-10 sm:w-12 h-10 sm:h-12 rounded-lg overflow-hidden shadow-md border border-gray-200/50 dark:border-slate-600/50 transition-colors duration-300",
                    children: /* @__PURE__ */ jsx(
                      "img",
                      {
                        src: cert.image,
                        alt: cert.name,
                        loading: "lazy",
                        className: "w-full h-full object-cover",
                        onError: (e) => {
                          e.target.style.display = "none";
                        }
                      }
                    )
                  }
                )
              ] })
            },
            cert.id
          );
        }) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "lg:w-2/3", children: /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, x: 20 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -20 },
          transition: { duration: 0.3 },
          className: "bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 border border-white/80 dark:border-slate-700/80 h-full transition-colors duration-300",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-5", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 sm:gap-3 mb-2", children: [
                  /* @__PURE__ */ jsx("div", { className: "text-themeRed transition-colors duration-300 shrink-0", children: getCertificationIcon(activeCertification.issuer) }),
                  /* @__PURE__ */ jsx("h4", { className: "text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300 line-clamp-2", children: activeCertification.name })
                ] }),
                /* @__PURE__ */ jsxs("p", { className: "text-themeRed font-semibold text-sm sm:text-base transition-colors duration-300", children: [
                  "@",
                  activeCertification.issuer
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start sm:items-end gap-2 w-full sm:w-auto", children: [
                /* @__PURE__ */ jsx("span", { className: "px-3 sm:px-4 py-1 sm:py-1.5 bg-gray-100 dark:bg-slate-700/50 rounded-full text-xs sm:text-sm text-gray-600 dark:text-slate-300 font-medium whitespace-nowrap transition-colors duration-300", children: activeCertification.date }),
                (() => {
                  const statusBadge = getStatusBadge(activeCertification.status);
                  return /* @__PURE__ */ jsxs("span", { className: `px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-300 ${statusBadge.colors} flex items-center gap-1`, children: [
                    statusBadge.icon,
                    statusBadge.label
                  ] });
                })()
              ] })
            ] }),
            activeCertification.credentialId && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs sm:text-sm text-gray-500 dark:text-slate-400 mb-4 sm:mb-5 transition-colors duration-300", children: [
              /* @__PURE__ */ jsx(Briefcase, { className: "w-3 sm:w-4 h-3 sm:h-4 shrink-0" }),
              /* @__PURE__ */ jsxs("span", { className: "truncate", children: [
                "Credential ID: ",
                activeCertification.credentialId
              ] })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-slate-300 leading-relaxed mb-4 sm:mb-6 text-sm md:text-base transition-colors duration-300", children: activeCertification.description }),
            credentialImages.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mb-4 sm:mb-6", children: [
              /* @__PURE__ */ jsx("h5", { className: "font-semibold text-gray-900 dark:text-white mb-2 sm:mb-3 text-xs sm:text-sm transition-colors duration-300", children: "Credentials" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3", children: credentialImages.map((image, index) => /* @__PURE__ */ jsxs(
                motion.button,
                {
                  whileHover: { scale: 1.05 },
                  onClick: () => {
                    setCurrentImageIndex(index);
                    setIsGalleryOpen(true);
                  },
                  className: "relative h-20 sm:h-24 rounded-lg overflow-hidden shadow-md border border-gray-200/50 dark:border-slate-600/50 hover:border-themeRed/50 dark:hover:border-themeRed/60 transition-all group",
                  children: [
                    /* @__PURE__ */ jsx(
                      "img",
                      {
                        src: image,
                        alt: `${activeCertification.name} credential ${index + 1}`,
                        loading: "lazy",
                        className: "w-full h-full object-cover group-hover:brightness-75 transition-all",
                        onError: (e) => {
                          e.target.style.display = "none";
                        }
                      }
                    ),
                    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 dark:bg-black/40", children: /* @__PURE__ */ jsx(
                      motion.div,
                      {
                        initial: { scale: 0 },
                        whileHover: { scale: 1 },
                        className: "w-8 h-8 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center",
                        children: /* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4 text-themeRed" })
                      }
                    ) })
                  ]
                },
                index
              )) })
            ] }),
            activeCertification.skills && activeCertification.skills.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mb-4 sm:mb-6", children: [
              /* @__PURE__ */ jsx("h5", { className: "font-semibold text-gray-900 dark:text-white mb-2 sm:mb-3 text-xs sm:text-sm transition-colors duration-300", children: "Skills Gained" }),
              /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5 sm:gap-2", children: activeCertification.skills.map((skill, index) => /* @__PURE__ */ jsx(
                motion.span,
                {
                  initial: { opacity: 0, scale: 0.8 },
                  animate: { opacity: 1, scale: 1 },
                  transition: { delay: index * 0.05 },
                  className: "px-2 sm:px-3 py-1 sm:py-1.5 bg-themeRed/10 dark:bg-themeRed/20 text-themeRed dark:text-themeRed/90 rounded-full text-xs md:text-sm font-medium border border-themeRed/20 dark:border-themeRed/30 transition-colors duration-300",
                  children: skill
                },
                index
              )) })
            ] }),
            activeCertification.credentialId && /* @__PURE__ */ jsx("div", { className: "pt-3 sm:pt-4 border-t border-gray-200/50 dark:border-slate-700/50", children: /* @__PURE__ */ jsxs(
              "a",
              {
                href: `https://www.credly.com/badges/${activeCertification.credentialId}`,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-themeRed text-white rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium hover:bg-themeRed/90 transition-colors",
                children: [
                  /* @__PURE__ */ jsx("span", { children: "View on Credly" }),
                  /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 sm:w-4 h-3 sm:h-4" })
                ]
              }
            ) })
          ]
        },
        activeCertification.id
      ) }) })
    ] }) }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isGalleryOpen && /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        onClick: () => setIsGalleryOpen(false),
        className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4",
        children: /* @__PURE__ */ jsxs(
          motion.div,
          {
            initial: { scale: 0.9, opacity: 0 },
            animate: { scale: 1, opacity: 1 },
            exit: { scale: 0.9, opacity: 0 },
            onClick: (e) => e.stopPropagation(),
            className: "relative max-w-4xl w-full max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl",
            children: [
              /* @__PURE__ */ jsx(
                motion.button,
                {
                  whileHover: { scale: 1.1 },
                  whileTap: { scale: 0.95 },
                  onClick: () => setIsGalleryOpen(false),
                  className: "absolute top-4 right-4 z-10 w-10 h-10 bg-themeRed rounded-full flex items-center justify-center text-white hover:bg-themeRed/90 transition-colors",
                  children: /* @__PURE__ */ jsx(X, { className: "w-6 h-6" })
                }
              ),
              /* @__PURE__ */ jsx("div", { className: "relative w-full h-full flex items-center justify-center bg-gray-100", children: /* @__PURE__ */ jsx(
                motion.img,
                {
                  initial: { opacity: 0, scale: 0.95 },
                  animate: { opacity: 1, scale: 1 },
                  exit: { opacity: 0, scale: 0.95 },
                  transition: { duration: 0.3 },
                  src: credentialImages[currentImageIndex],
                  alt: `${activeCertification.name} credential`,
                  className: "max-w-full max-h-[85vh] object-contain"
                },
                currentImageIndex
              ) }),
              credentialImages.length > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(
                  motion.button,
                  {
                    whileHover: { scale: 1.1 },
                    whileTap: { scale: 0.95 },
                    onClick: handlePrevImage,
                    className: "absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-themeRed rounded-full flex items-center justify-center text-white hover:bg-themeRed/90 transition-colors",
                    children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-6 h-6" })
                  }
                ),
                /* @__PURE__ */ jsx(
                  motion.button,
                  {
                    whileHover: { scale: 1.1 },
                    whileTap: { scale: 0.95 },
                    onClick: handleNextImage,
                    className: "absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-themeRed rounded-full flex items-center justify-center text-white hover:bg-themeRed/90 transition-colors",
                    children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-6 h-6" })
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 text-white rounded-full text-sm font-medium", children: [
                  currentImageIndex + 1,
                  " / ",
                  credentialImages.length
                ] }),
                /* @__PURE__ */ jsx("div", { className: "absolute bottom-16 left-0 right-0 px-4 py-2 flex gap-2 justify-center overflow-x-auto", children: credentialImages.map((image, index) => /* @__PURE__ */ jsx(
                  motion.button,
                  {
                    whileHover: { scale: 1.05 },
                    onClick: () => setCurrentImageIndex(index),
                    className: `h-12 w-12 rounded-lg overflow-hidden border-2 transition-all ${index === currentImageIndex ? "border-themeRed shadow-lg" : "border-white/30 opacity-60 hover:opacity-100"}`,
                    children: /* @__PURE__ */ jsx(
                      "img",
                      {
                        src: image,
                        alt: `Thumbnail ${index + 1}`,
                        loading: "lazy",
                        className: "w-full h-full object-cover"
                      }
                    )
                  },
                  index
                )) })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "absolute top-4 left-4 max-w-sm", children: /* @__PURE__ */ jsx("p", { className: "text-sm font-semibold text-gray-900 bg-white/90 px-3 py-1.5 rounded-lg backdrop-blur-sm", children: activeCertification.name }) })
            ]
          }
        )
      }
    ) })
  ] });
};
const tabs = [
  { id: "experience", label: "Work Experience", icon: "Briefcase" },
  { id: "education", label: "Education", icon: "GraduationCap" },
  { id: "certifications", label: "Certifications", icon: "Award" }
];
const iconComponents = {
  Briefcase,
  GraduationCap,
  Award
};
const renderEmptyState = (message) => /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-slate-200/70 bg-white/70 p-10 text-center text-sm text-slate-500 shadow-sm backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-400", children: message });
const ExperienceTabs = () => {
  const { data } = useAppData();
  const journey = data.journey;
  const [activeTab, setActiveTab] = useState("experience");
  const [activeExperienceId, setActiveExperienceId] = useState(() => pickLatestJourneyId(journey.experience));
  const [activeEducationId, setActiveEducationId] = useState(() => pickLatestJourneyId(journey.education));
  const [activeCertificationId, setActiveCertificationId] = useState(() => pickLatestJourneyId(journey.certifications));
  const userPickedExperienceRef = useRef(false);
  const userPickedEducationRef = useRef(false);
  const userPickedCertificationRef = useRef(false);
  const handleExperienceChange = (id) => {
    userPickedExperienceRef.current = true;
    setActiveExperienceId(id);
  };
  const handleEducationChange = (id) => {
    userPickedEducationRef.current = true;
    setActiveEducationId(id);
  };
  const handleCertificationChange = (id) => {
    userPickedCertificationRef.current = true;
    setActiveCertificationId(id);
  };
  useEffect(() => {
    if (!userPickedExperienceRef.current) {
      setActiveExperienceId(pickLatestJourneyId(journey.experience));
    }
    if (!userPickedEducationRef.current) {
      setActiveEducationId(pickLatestJourneyId(journey.education));
    }
    if (!userPickedCertificationRef.current) {
      setActiveCertificationId(pickLatestJourneyId(journey.certifications));
    }
  }, [journey]);
  const renderTabContent = () => {
    switch (activeTab) {
      case "experience":
        if (journey.experience.length === 0) return renderEmptyState("No work experience has been added yet.");
        return /* @__PURE__ */ jsx(
          WorkExperience,
          {
            data: journey.experience,
            activeId: activeExperienceId,
            onItemChange: handleExperienceChange
          }
        );
      case "education":
        if (journey.education.length === 0) return renderEmptyState("No education entries have been added yet.");
        return /* @__PURE__ */ jsx(
          Education,
          {
            data: journey.education,
            activeId: activeEducationId,
            onItemChange: handleEducationChange
          }
        );
      case "certifications":
        if (journey.certifications.length === 0) return renderEmptyState("No certifications have been added yet.");
        return /* @__PURE__ */ jsx(
          Certifications,
          {
            data: journey.certifications,
            activeId: activeCertificationId,
            onItemChange: handleCertificationChange
          }
        );
      default:
        return null;
    }
  };
  return /* @__PURE__ */ jsx(
    "section",
    {
      id: "experience",
      className: "min-h-screen flex items-center justify-center py-20 px-4 md:px-8  dark:bg-slate-950",
      children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-6xl", children: [
        /* @__PURE__ */ jsx(SectionHeader, { title: "My Journey" }),
        /* @__PURE__ */ jsx("div", { className: "flex justify-center mb-8", children: /* @__PURE__ */ jsx("div", { className: "bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl p-1.5 shadow-sm border border-white/80 dark:border-slate-700/80 inline-flex", children: tabs.map((tab) => {
          const IconComponent = iconComponents[tab.icon];
          return /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setActiveTab(tab.id),
              className: `relative px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === tab.id ? "text-white" : "text-gray-600 hover:text-gray-900"}`,
              children: [
                activeTab === tab.id && /* @__PURE__ */ jsx(
                  motion.div,
                  {
                    layoutId: "activeTab",
                    className: "absolute inset-0 bg-green-700 rounded-xl",
                    transition: { type: "spring", stiffness: 400, damping: 30 }
                  }
                ),
                /* @__PURE__ */ jsxs("span", { className: `relative z-10 flex items-center gap-2 ${activeTab === tab.id ? "text-white" : ""}`, children: [
                  /* @__PURE__ */ jsx(IconComponent, { className: "w-4 h-4" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: tab.label })
                ] })
              ]
            },
            tab.id
          );
        }) }) }),
        /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -20 },
            transition: { duration: 0.3 },
            children: renderTabContent()
          },
          activeTab
        ) })
      ] })
    }
  );
};
const getProjectBySlug = (projects, slug) => {
  return projects.find((p) => p.slug === slug);
};
const formatDate$1 = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
};
const getProjectDuration = (createdAt, completedAt) => {
  if (!createdAt || !completedAt) return "In Progress";
  const start = new Date(createdAt);
  const end = new Date(completedAt);
  const months = Math.round((end.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24 * 30));
  if (months < 1) return "Duration";
  if (months === 1) return "1 month";
  return `${months} months`;
};
const getProjectStatus = (completedAt) => {
  return completedAt ? "Completed" : "In Progress";
};
const getFeaturedProjects = (projects) => {
  return projects.filter((p) => p.featured).sort((a, b) => b.impactScore - a.impactScore);
};
const getReadingTime = (text) => {
  const wordsPerMinute = 200;
  const wordCount = text.split(/\s+/).length;
  return Math.max(1, Math.round(wordCount / wordsPerMinute));
};
const getSimilarProjects = (project, allProjects, limit = 3) => {
  return allProjects.filter((p) => p.id !== project.id && p.category === project.category).sort((a, b) => b.impactScore - a.impactScore).slice(0, limit);
};
const stripMarkdown = (text) => {
  return text.replace(/#{1,6}\s+/g, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/_(.+?)_/g, "$1").replace(/`{1,3}[^`]*`{1,3}/g, "").replace(/\[(.+?)\]\(.+?\)/g, "$1").replace(/!\[.*?\]\(.+?\)/g, "").replace(/^[-*+]\s+/gm, "").replace(/^\d+\.\s+/gm, "").replace(/>\s+/gm, "").replace(/^---+/gm, "").replace(/\n{2,}/g, " ").replace(/\n/g, " ").replace(/\s{2,}/g, " ").trim();
};
const PROJECT_CATEGORIES = {
  "web-dev": {
    label: "Web Development",
    icon: "globe",
    description: "Full-stack and frontend web applications",
    color: "bg-blue-500"
  },
  "machine-learning": {
    label: "Artificial Intelligence",
    icon: "brain",
    description: "AI and machine learning projects",
    color: "bg-purple-500"
  },
  "data-analyst": {
    label: "Data Analytics",
    icon: "bar-chart-2",
    description: "Data analysis and visualization",
    color: "bg-green-500"
  }
};
const FALLBACK_CATEGORY_COLORS = [
  "bg-indigo-500",
  "bg-teal-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-violet-500"
];
const humanizeCategory = (key) => key.replace(/[-_]+/g, " ").trim().replace(/\b\w/g, (char) => char.toUpperCase());
const getCategoryMeta = (key) => {
  const preset = PROJECT_CATEGORIES[key];
  if (preset) return preset;
  const hash = Array.from(key).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    label: humanizeCategory(key) || key || "Uncategorized",
    icon: "folder",
    description: "",
    color: FALLBACK_CATEGORY_COLORS[hash % FALLBACK_CATEGORY_COLORS.length]
  };
};
const PROJECT_TYPES = {
  "case-study": { label: "Case Study", icon: "award" },
  "client": { label: "Client Work", icon: "briefcase" },
  "personal": { label: "Personal Project", icon: "user" },
  "Academic": { label: "Academic Project", icon: "book" },
  "Hackathon": { label: "Hackathon Project", icon: "trophy" }
};
const DIFFICULTY_LEVELS = {
  1: { label: "Beginner", color: "text-green-500" },
  2: { label: "Intermediate", color: "text-blue-500" },
  3: { label: "Advanced", color: "text-orange-500" },
  4: { label: "Expert", color: "text-red-500" },
  5: { label: "Master", color: "text-purple-500" }
};
const SORT_OPTIONS = {
  "date-newest": { label: "Newest First", value: "date-newest" },
  "date-oldest": { label: "Oldest First", value: "date-oldest" },
  "name-asc": { label: "Name (A-Z)", value: "name-asc" },
  "name-desc": { label: "Name (Z-A)", value: "name-desc" },
  "impact-high": { label: "Highest Impact", value: "impact-high" },
  "impact-low": { label: "Lowest Impact", value: "impact-low" }
};
const ProjectCard = ({
  project,
  onSelect
}) => {
  const category = getCategoryMeta(project.category);
  const scrollToTop = () => {
    const scrollStep = -window.scrollY / 15;
    const scrollInterval = setInterval(() => {
      if (window.scrollY !== 0) {
        window.scrollBy(0, scrollStep);
      } else {
        clearInterval(scrollInterval);
      }
    }, 15);
  };
  const handleCardClick = () => {
    onSelect(project.slug);
    scrollToTop();
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      onClick: handleCardClick,
      className: "group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-themeRed dark:hover:border-themeRed hover:shadow-2xl dark:hover:shadow-lg dark:hover:shadow-themeRed/20 transition-all duration-500 cursor-pointer h-full flex flex-col rounded-2xl overflow-hidden",
      children: [
        /* @__PURE__ */ jsxs("div", { className: "relative h-36 bg-gray-100 dark:bg-gray-700 overflow-hidden", children: [
          /* @__PURE__ */ jsx(
            "img",
            {
              src: project.image,
              alt: project.title,
              className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-500",
              loading: "lazy"
            }
          ),
          /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" }),
          /* @__PURE__ */ jsx("div", { className: "absolute top-4 left-4 flex  gap-2", children: project.featured && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 px-3 py-1.5 bg-white text-gray-800 rounded-lg text-xs font-bold border-2 border-gray-800 shadow-[4px_4px_0_0_rgba(0,0,0,1)] transition-all duration-300 hover:shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1", children: [
            /* @__PURE__ */ jsx(Zap, { className: "w-3 h-3" }),
            "Featured"
          ] }) }),
          /* @__PURE__ */ jsx("div", { className: "absolute bottom-4 left-4", children: /* @__PURE__ */ jsx("span", { className: `px-4 py-1.5 text-white text-xs font-semibold rounded-full  bg-slate-950 transition-all duration-300`, children: category.label }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 p-4 flex flex-col", children: [
          /* @__PURE__ */ jsx("h3", { className: "font-bold text-base text-gray-900 dark:text-gray-100 mb-1 line-clamp-2 group-hover:text-themeRed dark:group-hover:text-themeRed transition-colors duration-500", children: project.title }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400 mb-3 transition-colors duration-300 line-clamp-2", children: stripMarkdown(project.description) }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1.5 mt-auto", children: [
            project.tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsx(
              "span",
              {
                className: "px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-300",
                children: tag
              },
              tag
            )),
            project.tags.length > 3 && /* @__PURE__ */ jsxs("span", { className: "px-3 py-1 text-gray-600 dark:text-gray-400 text-xs font-medium transition-colors duration-300", children: [
              "+",
              project.tags.length - 3
            ] })
          ] })
        ] })
      ]
    }
  );
};
const ProjectGrid = ({ projects, onProjectSelect }) => {
  if (projects.length === 0) {
    return /* @__PURE__ */ jsx("div", { className: "col-span-full flex flex-col items-center justify-center py-20 px-4" });
  }
  return /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8", children: projects.map((project) => /* @__PURE__ */ jsx(
    ProjectCard,
    {
      project,
      onSelect: onProjectSelect
    },
    project.id
  )) });
};
const Projects = ({ onViewAllClick }) => {
  const navigate = useNavigate();
  const { data, loading } = useAppData();
  const projects = data.projects;
  const featuredProjects = getFeaturedProjects(projects).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 6);
  const handleViewAll = () => {
    if (onViewAllClick) {
      onViewAllClick();
    } else {
      navigate("/projects");
    }
  };
  const handleProjectSelect = (slug) => {
    navigate(`/projects/${slug}`);
  };
  const scrollToTop = () => {
    const scrollStep = -window.scrollY / 15;
    const scrollInterval = setInterval(() => {
      if (window.scrollY !== 0) {
        window.scrollBy(0, scrollStep);
      } else {
        clearInterval(scrollInterval);
      }
    }, 15);
  };
  return /* @__PURE__ */ jsx("section", { id: "projects", className: "py-24 px-6 md:px-24 bg-white dark:bg-slate-950", children: /* @__PURE__ */ jsxs("div", { className: "container max-w-6xl mx-auto", children: [
    /* @__PURE__ */ jsx(SectionHeader, { title: "Featured Projects" }),
    loading && /* @__PURE__ */ jsxs("div", { className: "text-center py-16", children: [
      /* @__PURE__ */ jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-themeRed mx-auto mb-4" }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Loading featured projects..." })
    ] }),
    !loading && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        motion.p,
        {
          initial: { opacity: 0, y: 10 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.1 },
          className: "text-center text-gray-600 text-lg max-w-2xl mx-auto mb-16",
          children: "Carefully crafted projects demonstrating web development, machine learning, and data science expertise"
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "mb-16", children: /* @__PURE__ */ jsx(
        ProjectGrid,
        {
          projects: featuredProjects,
          onProjectSelect: handleProjectSelect
        }
      ) }),
      /* @__PURE__ */ jsx(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.4 },
          className: "flex justify-center",
          onClick: scrollToTop,
          children: /* @__PURE__ */ jsxs(
            motion.button,
            {
              onClick: handleViewAll,
              whileHover: { scale: 1.05 },
              whileTap: { scale: 0.95 },
              className: "px-8 py-3.5 border border-gray-300 text-gray-900 font-semibold hover:border-themeRed hover:text-themeRed hover:bg-themeRed/5 transition-all duration-300 flex items-center gap-2 dark:text-white",
              children: [
                /* @__PURE__ */ jsxs("span", { children: [
                  "View All ",
                  projects.length,
                  " Projects"
                ] }),
                /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })
              ]
            }
          )
        }
      )
    ] })
  ] }) });
};
const ACCENT = "#3fb950";
const EASE = [0.22, 1, 0.36, 1];
const SERVICES = [
  {
    id: "01",
    title: "Intelligent Systems",
    desc: "Engineering AI-powered applications that transform complex data into practical, scalable solutions.",
    img: "/services/system.webp"
  },
  {
    id: "02",
    title: "Digital Architecture",
    desc: "Designing robust software architectures that balance performance, maintainability, and scalability.",
    img: "/services/Digital Architecture.webp"
  },
  {
    id: "03",
    title: "Interactive Interfaces",
    desc: "Creating modern user experiences with thoughtful interactions, motion, and responsive design systems.",
    img: "/services/interface.webp"
  },
  {
    id: "04",
    title: "Data Intelligence",
    desc: "Leveraging analytics and machine learning to uncover insights and support smarter decision-making.",
    img: "/services/data.webp"
  }
];
function ServiceRow({
  service,
  index,
  isOpen,
  onToggle
}) {
  return /* @__PURE__ */ jsx(
    motion.div,
    {
      initial: { opacity: 0, y: 12 },
      whileInView: { opacity: 1, y: 0 },
      viewport: { once: true },
      transition: { duration: 0.4, ease: EASE, delay: 0.2 + index * 0.08 },
      children: /* @__PURE__ */ jsx(
        "button",
        {
          onClick: onToggle,
          className: "group w-full text-left outline-none border-t border-slate-200 dark:border-white/[0.06] last:border-b last:border-slate-200 dark:last:border-white/[0.06]",
          children: /* @__PURE__ */ jsxs("div", { className: "relative py-3 md:py-3.5 flex items-start justify-between group-hover:translate-x-0.5 transition-transform duration-300", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0 pr-3", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2.5", children: [
                /* @__PURE__ */ jsx(
                  motion.span,
                  {
                    className: "w-1.5 h-1.5 rounded-full shrink-0",
                    style: { backgroundColor: ACCENT },
                    initial: { opacity: 0, scale: 0 },
                    animate: isOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 },
                    transition: { duration: 0.25, ease: EASE }
                  }
                ),
                /* @__PURE__ */ jsx(
                  "h3",
                  {
                    className: `text-base md:text-lg font-semibold font-heading transition-colors duration-300 ${isOpen ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-white/60 group-hover:text-slate-800 dark:group-hover:text-white/85"}`,
                    children: service.title
                  }
                )
              ] }),
              /* @__PURE__ */ jsx(AnimatePresence, { initial: false, children: isOpen && /* @__PURE__ */ jsx(
                motion.div,
                {
                  initial: { height: 0, opacity: 0 },
                  animate: { height: "auto", opacity: 1 },
                  exit: { height: 0, opacity: 0 },
                  transition: { duration: 0.3, ease: EASE },
                  className: "overflow-hidden",
                  children: /* @__PURE__ */ jsxs("div", { className: "pt-2 pl-4", children: [
                    /* @__PURE__ */ jsx("p", { className: "text-sm text-[#8A8A8A] leading-relaxed max-w-[420px]", children: service.desc }),
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        onClick: (e) => {
                          e.stopPropagation();
                          const el = document.getElementById("contact");
                          el?.scrollIntoView({ behavior: "smooth" });
                        },
                        onKeyDown: (e) => {
                          if (e.key === "Enter") {
                            e.stopPropagation();
                            document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                          }
                        },
                        role: "button",
                        tabIndex: 0,
                        className: "inline-flex items-center gap-1 mt-2.5 text-xs font-medium text-themeRed/80 hover:text-themeRed transition-colors duration-300 cursor-pointer",
                        children: "Hire Me →"
                      }
                    )
                  ] })
                }
              ) })
            ] }),
            /* @__PURE__ */ jsx(
              "span",
              {
                className: `text-[11px] font-mono shrink-0 mt-0.5 transition-colors duration-300 ${isOpen ? "text-[#8A8A8A]" : "text-slate-300 dark:text-white/15 group-hover:text-slate-500 dark:group-hover:text-white/30"}`,
                children: service.id
              }
            )
          ] })
        }
      )
    }
  );
}
function Services() {
  const [openIndex, setOpenIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const toggle = (i) => setOpenIndex(openIndex === i ? null : i);
  const active = openIndex !== null ? openIndex : 0;
  return /* @__PURE__ */ jsxs(
    "section",
    {
      id: "services",
      className: "relative py-24 pb-32 md:pb-40 px-6 md:px-24 overflow-hidden bg-white dark:bg-slate-950",
      children: [
        /* @__PURE__ */ jsxs("svg", { className: "absolute inset-0 w-full h-full z-0 pointer-events-none", preserveAspectRatio: "none", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("pattern", { id: "svc-grid", width: "48", height: "48", patternUnits: "userSpaceOnUse", children: /* @__PURE__ */ jsx("circle", { cx: "24", cy: "24", r: "0.5", fill: "rgba(255,255,255,0.025)" }) }) }),
          /* @__PURE__ */ jsx("rect", { width: "100%", height: "100%", fill: "url(#svc-grid)" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "relative z-10 max-w-6xl mx-auto", children: [
          /* @__PURE__ */ jsx(SectionHeader, { title: "Services" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-10 lg:gap-14", children: [
            /* @__PURE__ */ jsx(
              motion.div,
              {
                initial: { opacity: 0, scale: 0.98 },
                whileInView: { opacity: 1, scale: 1 },
                viewport: { once: true },
                transition: { duration: 0.7, ease: EASE, delay: 0.2 },
                className: "md:col-span-2 relative",
                children: /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: "relative overflow-hidden rounded-sm h-full cursor-zoom-in group",
                    onClick: () => setLightboxOpen(true),
                    children: [
                      /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: /* @__PURE__ */ jsx(
                        motion.img,
                        {
                          src: SERVICES[active].img,
                          alt: SERVICES[active].title,
                          className: "w-full h-full object-cover",
                          initial: { opacity: 0, scale: 1.05 },
                          animate: { opacity: 1, scale: 1 },
                          exit: { opacity: 0, scale: 0.95 },
                          transition: { duration: 0.5, ease: EASE }
                        },
                        active
                      ) }),
                      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/30 dark:from-slate-900/40 via-transparent to-transparent pointer-events-none" }),
                      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 pointer-events-none" })
                    ]
                  }
                )
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "md:col-span-3 flex flex-col justify-center", children: SERVICES.map((service, i) => /* @__PURE__ */ jsx(
              ServiceRow,
              {
                service,
                index: i,
                isOpen: openIndex === i,
                onToggle: () => toggle(i)
              },
              service.id
            )) })
          ] })
        ] }),
        lightboxOpen && /* @__PURE__ */ jsxs(
          "div",
          {
            className: "fixed inset-0 z-50 bg-black/90 flex items-center justify-center",
            onClick: () => setLightboxOpen(false),
            children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setLightboxOpen(false),
                  "aria-label": "Close lightbox",
                  className: "absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10",
                  children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
                }
              ),
              /* @__PURE__ */ jsx(
                "img",
                {
                  src: SERVICES[active].img,
                  alt: SERVICES[active].title,
                  loading: "lazy",
                  className: "max-w-[90vw] max-h-[90vh] object-contain",
                  onClick: (e) => e.stopPropagation()
                }
              )
            ]
          }
        )
      ]
    }
  );
}
const BlogListItem = ({ post, index }) => {
  const navigate = useNavigate();
  return /* @__PURE__ */ jsx(
    motion.a,
    {
      href: `/blog/${post.slug}`,
      onClick: (e) => {
        e.preventDefault();
        navigate(`/blog/${post.slug}`);
      },
      initial: { opacity: 0, y: 12 },
      whileInView: { opacity: 1, y: 0 },
      viewport: { once: true },
      transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 },
      className: "group block bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-themeRed dark:hover:border-themeRed transition-all duration-500 rounded-xl overflow-hidden",
      children: /* @__PURE__ */ jsxs("div", { className: "flex items-stretch gap-0", children: [
        /* @__PURE__ */ jsx("div", { className: "flex-shrink-0 w-24 md:w-28 bg-gray-100 dark:bg-gray-700 overflow-hidden", children: /* @__PURE__ */ jsx(
          "img",
          {
            src: post.image,
            alt: post.title,
            className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500",
            loading: "lazy"
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0 p-3 md:p-4 flex flex-col justify-center", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400 mb-1", children: [
            /* @__PURE__ */ jsx("span", { children: new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) }),
            /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx(Clock, { size: 10 }),
              post.readTime
            ] }),
            post.featured && /* @__PURE__ */ jsx("span", { className: "px-2 py-0.5 bg-themeRed/10 dark:bg-themeRed/20 text-themeRed text-[10px] font-semibold rounded", children: "Featured" })
          ] }),
          /* @__PURE__ */ jsx("h3", { className: "font-bold text-sm md:text-base text-gray-900 dark:text-gray-100 group-hover:text-themeRed dark:group-hover:text-themeRed transition-colors duration-500 line-clamp-1", children: post.title }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-1 transition-colors duration-300", children: post.excerpt }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mt-1.5", children: [
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: post.tags.slice(0, 2).map((tag) => /* @__PURE__ */ jsx(
              "span",
              {
                className: "px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[10px] rounded-md font-medium",
                children: tag
              },
              tag
            )) }),
            /* @__PURE__ */ jsx(
              ArrowUpRight,
              {
                size: 14,
                className: "text-gray-400 group-hover:text-themeRed group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0"
              }
            )
          ] })
        ] })
      ] })
    }
  );
};
function BlogGrid({ posts }) {
  return /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-3 md:gap-4", children: posts.map((post, i) => /* @__PURE__ */ jsx(BlogListItem, { post, index: i }, post.id)) });
}
function Blog({ onViewAllClick }) {
  const navigate = useNavigate();
  const { data } = useAppData();
  const featuredPosts = [...data.blogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);
  const handleViewAll = () => {
    if (onViewAllClick) {
      onViewAllClick();
    } else {
      navigate("/blog");
    }
  };
  const scrollToTop = () => {
    const scrollStep = -window.scrollY / 15;
    const scrollInterval = setInterval(() => {
      if (window.scrollY !== 0) {
        window.scrollBy(0, scrollStep);
      } else {
        clearInterval(scrollInterval);
      }
    }, 15);
  };
  return /* @__PURE__ */ jsx(
    "section",
    {
      id: "blog",
      className: "py-24 px-6 md:px-24 bg-white dark:bg-slate-950",
      children: /* @__PURE__ */ jsxs("div", { className: "container max-w-6xl mx-auto", children: [
        /* @__PURE__ */ jsx(SectionHeader, { title: "Latest Posts" }),
        /* @__PURE__ */ jsx(
          motion.p,
          {
            initial: { opacity: 0, y: 10 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true },
            transition: { delay: 0.1 },
            className: "text-center text-gray-600 dark:text-gray-400 text-base max-w-2xl mx-auto mb-16",
            children: "Thoughts on engineering, AI, and building software that matters."
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "mb-16", children: /* @__PURE__ */ jsx(BlogGrid, { posts: featuredPosts }) }),
        /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true },
            transition: { delay: 0.4 },
            className: "flex justify-center",
            children: /* @__PURE__ */ jsxs(
              motion.button,
              {
                onClick: () => {
                  handleViewAll();
                  scrollToTop();
                },
                whileHover: { scale: 1.05 },
                whileTap: { scale: 0.95 },
                className: "px-8 py-3.5 border border-gray-300 text-gray-900 font-semibold hover:border-themeRed hover:text-themeRed hover:bg-themeRed/5 transition-all duration-300 flex items-center gap-2 dark:text-white",
                children: [
                  /* @__PURE__ */ jsx("span", { children: "View All Posts" }),
                  /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })
                ]
              }
            )
          }
        )
      ] })
    }
  );
}
const FLOATING_DOTS = Array.from({ length: 12 }, (_, i) => {
  const rand = (seed) => {
    const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: rand(1) * 100,
    top: rand(2) * 100,
    duration: 4 + rand(3) * 2,
    delay: rand(4) * 2
  };
});
const Contact = () => {
  const [copied, setCopied] = useState(false);
  const email = "elgharib.mahmoud2@gmail.com";
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs("section", { id: "contact", className: "py-20 px-6 md:px-24 bg-slate-900 dark:bg-slate-950 text-slate-300 dark:text-slate-300 relative overflow-hidden", children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 opacity-5", children: /* @__PURE__ */ jsx(
      "div",
      {
        className: "w-full h-full",
        style: {
          backgroundImage: `linear-gradient(#4a5568 1px, transparent 1px),
                            linear-gradient(90deg, #4a5568 1px, transparent 1px)`,
          backgroundSize: "60px 60px"
        }
      }
    ) }),
    FLOATING_DOTS.map((dot, i) => /* @__PURE__ */ jsx(
      motion.div,
      {
        className: "absolute w-1 h-1 bg-themeRed/30 rounded-full",
        style: {
          left: `${dot.left}%`,
          top: `${dot.top}%`
        },
        animate: {
          y: [0, -20, 0],
          opacity: [0.3, 0.6, 0.3]
        },
        transition: {
          duration: dot.duration,
          repeat: Infinity,
          delay: dot.delay
        }
      },
      i
    )),
    /* @__PURE__ */ jsxs("div", { className: "container max-w-4xl mx-auto relative z-10", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, x: -20 },
          whileInView: { opacity: 1, x: 0 },
          viewport: { once: true },
          className: "flex items-center gap-3 mb-8 p-4 bg-slate-800/50 rounded-lg border border-slate-700",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsx("div", { className: "w-3 h-3 bg-red-400 rounded-full" }),
              /* @__PURE__ */ jsx("div", { className: "w-3 h-3 bg-yellow-400 rounded-full" }),
              /* @__PURE__ */ jsx("div", { className: "w-3 h-3 bg-green-400 rounded-full" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-cyan-300", children: [
              /* @__PURE__ */ jsx(Terminal, { size: 16 }),
              /* @__PURE__ */ jsx("span", { className: "font-mono text-sm", children: "contact@portfolio:~" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.1 },
          className: "mb-8",
          children: [
            /* @__PURE__ */ jsx("div", { className: "font-mono text-cyan-300 text-sm mb-2", children: "// connect_with_developer" }),
            /* @__PURE__ */ jsxs("h2", { className: "text-4xl md:text-6xl font-bold mb-4", children: [
              /* @__PURE__ */ jsx("span", { className: "text-white", children: "Let's" }),
              " ",
              /* @__PURE__ */ jsx("span", { className: "text-themeRed", children: "create" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xl text-gray-300", children: [
              /* @__PURE__ */ jsx(Cpu, { size: 20 }),
              /* @__PURE__ */ jsx("span", { className: "font-mono", children: "something extraordinary" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.2 },
          className: "mb-12",
          children: /* @__PURE__ */ jsxs("div", { className: "bg-slate-800/30 border border-slate-700 rounded-lg p-6 font-mono", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-300 mb-2", children: "$ message --about-project" }),
            /* @__PURE__ */ jsx("p", { className: "text-gray-300 leading-relaxed", children: "Whether you need a full-stack application, AI integration, or creative tech solutions - I transform complex problems into elegant code. Let's build something that matters." })
          ] })
        }
      ),
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.3 },
          className: "flex flex-col sm:flex-row gap-4 mb-16 justify-center",
          children: [
            /* @__PURE__ */ jsxs(
              motion.a,
              {
                href: `mailto:${email}`,
                className: "group flex items-center justify-center gap-3 px-8 py-4 bg-themeRed text-white font-mono font-bold rounded-lg border-2 border-themeRed hover:bg-transparent hover:text-themeRed transition-all duration-300",
                whileHover: { scale: 1.05 },
                whileTap: { scale: 0.95 },
                children: [
                  /* @__PURE__ */ jsx(Mail, { size: 20 }),
                  /* @__PURE__ */ jsx("span", { children: "send_message()" }),
                  /* @__PURE__ */ jsx(Zap, { size: 18, className: "opacity-0 group-hover:opacity-100 transition-opacity" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              motion.button,
              {
                onClick: copyEmail,
                className: "flex items-center justify-center gap-3 px-8 py-4 bg-transparent border-2 border-slate-600 text-gray-300 font-mono font-bold rounded-lg hover:border-themeRed hover:text-themeRed transition-all duration-300",
                whileHover: { scale: 1.05 },
                whileTap: { scale: 0.95 },
                children: [
                  /* @__PURE__ */ jsx(Code2, { size: 20 }),
                  /* @__PURE__ */ jsx("span", { children: copied ? "copied!" : "copy_email" })
                ]
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.4 },
          className: "mb-5",
          children: [
            /* @__PURE__ */ jsx("div", { className: "text-center mb-6", children: /* @__PURE__ */ jsx("div", { className: "font-mono text-gray-300 text-sm", children: "// digital_footprint" }) }),
            /* @__PURE__ */ jsx("div", { className: "flex justify-center gap-4", children: SOCIAL_LINKS.map((link, i) => {
              const Icon = link.icon;
              return /* @__PURE__ */ jsx(
                motion.a,
                {
                  href: link.href,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  className: `p-4 rounded-lg bg-slate-800/50 border border-slate-700 ${link.color} hover:border-themeRed hover:bg-themeRed/10 transition-all duration-300`,
                  whileHover: { scale: 1.1, y: -2 },
                  whileTap: { scale: 0.95 },
                  "aria-label": link.label,
                  children: /* @__PURE__ */ jsx(Icon, { size: 24 })
                },
                i
              );
            }) })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true },
          transition: { delay: 0.5 },
          className: "text-center border-t border-slate-700 pt-8 mt-12",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-4", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ jsxs(
                  motion.div,
                  {
                    className: "flex items-center gap-2",
                    animate: { opacity: [1, 0.7, 1] },
                    transition: { duration: 3, repeat: Infinity },
                    children: [
                      /* @__PURE__ */ jsx("div", { className: "w-2 h-2 bg-green-400 rounded-full" }),
                      /* @__PURE__ */ jsx("span", { className: "font-mono text-sm text-gray-300", children: "status: available" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx("div", { className: "hidden sm:block font-mono text-xs text-gray-500", children: "response_time: 24-48h" })
              ] }),
              /* @__PURE__ */ jsxs(
                motion.button,
                {
                  onClick: scrollToTop,
                  className: "flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg hover:bg-themeRed transition-all duration-300 group",
                  whileHover: { y: -2 },
                  whileTap: { scale: 0.95 },
                  "aria-label": "Return to top",
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "font-mono text-xs text-gray-300 group-hover:text-white", children: "back_to_top" }),
                    /* @__PURE__ */ jsx(
                      ArrowUp,
                      {
                        size: 16,
                        className: "text-gray-300 group-hover:text-white group-hover:-translate-y-0.5 transition-transform"
                      }
                    )
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-6 text-center font-mono text-xs text-gray-500", children: [
              "© ",
              (/* @__PURE__ */ new Date()).getFullYear(),
              " ",
              /* @__PURE__ */ jsx("span", { className: "text-gray-300", children: "El Gharib Mahmoud" }),
              ". All rights reserved."
            ] })
          ]
        }
      )
    ] })
  ] });
};
const SZ$1 = 40;
const CL = 12;
const SW = 1.5;
const INSET = 6;
const LABEL_MAP = {
  open: "OPEN",
  view: "VIEW",
  click: "CLICK",
  pdf: "PDF",
  git: "GIT",
  send: "SEND"
};
const CustomCursor = () => {
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 180, damping: 28, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 180, damping: 28, mass: 0.4 });
  const rawHover = useMotionValue(0);
  const hoverSmooth = useSpring(rawHover, { stiffness: 260, damping: 24 });
  const label = useMotionValue("");
  const dotScale = useTransform(hoverSmooth, [0, 0.35], [1, 0]);
  const labelO = useTransform(hoverSmooth, [0.5, 1], [0, 1]);
  const tlOff = useTransform(hoverSmooth, [0, 1], [0, INSET]);
  const trOff = useTransform(hoverSmooth, [0, 1], [0, -INSET]);
  const blOff = useTransform(hoverSmooth, [0, 1], [0, INSET]);
  const blUp = useTransform(hoverSmooth, [0, 1], [0, -INSET]);
  const brOff = useTransform(hoverSmooth, [0, 1], [0, -INSET]);
  useEffect(() => {
    const move = (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    const over = (e) => {
      const t = e.target.closest(
        "a, button, [data-cursor], .mk-hover-profile"
      );
      if (!t) return;
      rawHover.set(1);
      const dc = t.getAttribute("data-cursor")?.toLowerCase();
      if (dc && dc in LABEL_MAP) {
        label.set(LABEL_MAP[dc]);
        return;
      }
      const href = t.href || "";
      const txt = t.textContent?.toLowerCase().trim() || "";
      const cls = t.className.toLowerCase();
      if (href.includes(".pdf") || cls.includes("resume") || cls.includes("cv"))
        label.set("PDF");
      else if (href.includes("github"))
        label.set("GIT");
      else if (txt.includes("send") || txt.includes("contact") || txt.includes("message"))
        label.set("SEND");
      else if (txt.includes("open") || txt.includes("view") || txt.includes("project") || txt.includes("blog"))
        label.set("OPEN");
      else
        label.set("");
    };
    const out = (e) => {
      const t = e.target.closest(
        "a, button, [data-cursor], .mk-hover-profile"
      );
      if (!t) return;
      rawHover.set(0);
      label.set("");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
    };
  }, []);
  const GREEN = "#3fb950";
  return /* @__PURE__ */ jsx("div", { className: "fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999]", children: /* @__PURE__ */ jsxs(
    motion.div,
    {
      className: "absolute top-0 left-0",
      style: { x, y, translateX: "-50%", translateY: "-50%" },
      children: [
        /* @__PURE__ */ jsx(
          motion.div,
          {
            className: "absolute w-[3px] h-[3px] rounded-full",
            style: {
              backgroundColor: GREEN,
              top: "50%",
              left: "50%",
              translateX: "-50%",
              translateY: "-50%",
              scale: dotScale
            }
          }
        ),
        /* @__PURE__ */ jsxs(
          "svg",
          {
            width: SZ$1,
            height: SZ$1,
            viewBox: `0 0 ${SZ$1} ${SZ$1}`,
            className: "block",
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ jsx(
                motion.path,
                {
                  d: `M ${CL},0 L 0,0 L 0,${CL}`,
                  fill: "none",
                  stroke: GREEN,
                  strokeWidth: SW,
                  strokeLinecap: "square",
                  style: { translateX: tlOff, translateY: tlOff }
                }
              ),
              /* @__PURE__ */ jsx(
                motion.path,
                {
                  d: `M ${SZ$1 - CL},0 L ${SZ$1},0 L ${SZ$1},${CL}`,
                  fill: "none",
                  stroke: GREEN,
                  strokeWidth: SW,
                  strokeLinecap: "square",
                  style: { translateX: trOff, translateY: tlOff }
                }
              ),
              /* @__PURE__ */ jsx(
                motion.path,
                {
                  d: `M 0,${SZ$1 - CL} L 0,${SZ$1} L ${CL},${SZ$1}`,
                  fill: "none",
                  stroke: GREEN,
                  strokeWidth: SW,
                  strokeLinecap: "square",
                  style: { translateX: blOff, translateY: blUp }
                }
              ),
              /* @__PURE__ */ jsx(
                motion.path,
                {
                  d: `M ${SZ$1 - CL},${SZ$1} L ${SZ$1},${SZ$1} L ${SZ$1},${SZ$1 - CL}`,
                  fill: "none",
                  stroke: GREEN,
                  strokeWidth: SW,
                  strokeLinecap: "square",
                  style: { translateX: brOff, translateY: brOff }
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          motion.span,
          {
            className: "absolute top-1/2 left-1/2 text-[11px] font-mono tracking-[0.15em] font-semibold",
            style: {
              color: GREEN,
              translateX: "-50%",
              translateY: "-50%",
              opacity: labelO
            },
            children: label
          }
        )
      ]
    }
  ) });
};
const G = "#3fb950";
const SZ = 80;
const TIMING = [
  { phase: "grid", at: 0 },
  { phase: "corners", at: 350 },
  { phase: "lines", at: 750 },
  { phase: "m-outline", at: 1e3 },
  { phase: "m-fill", at: 1350 },
  { phase: "pulse", at: 1500 },
  { phase: "done", at: 2800 }
];
const PRELOADER_KEY = "portfolio_preloader_seen";
const hasSeenPreloader = () => {
  try {
    return localStorage.getItem(PRELOADER_KEY) === "true";
  } catch {
    return false;
  }
};
const markPreloaderSeen = () => {
  try {
    localStorage.setItem(PRELOADER_KEY, "true");
  } catch {
  }
};
const Preloader = () => {
  const [phase, setPhase] = useState("done");
  useEffect(() => {
    if (hasSeenPreloader()) return;
    setPhase("grid");
    const timers = TIMING.map(
      ({ phase: p, at }) => setTimeout(() => {
        setPhase(p);
        if (p === "done") markPreloaderSeen();
      }, at)
    );
    return () => timers.forEach(clearTimeout);
  }, []);
  const isAtLeast = (p) => {
    const idx = (ph) => TIMING.find((t) => t.phase === ph).at;
    return idx(phase) >= idx(p);
  };
  useEffect(() => {
    const onInteraction = () => {
      if (phase !== "done") {
        markPreloaderSeen();
        setPhase("done");
      }
    };
    window.addEventListener("pointerdown", onInteraction, { once: true });
    window.addEventListener("keydown", onInteraction, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onInteraction);
      window.removeEventListener("keydown", onInteraction);
    };
  }, [phase]);
  return /* @__PURE__ */ jsx(AnimatePresence, { children: phase !== "done" && /* @__PURE__ */ jsxs(
    motion.div,
    {
      exit: { opacity: 0, scale: 0.85 },
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
      className: "fixed inset-0 z-[10000] flex items-center justify-center bg-white dark:bg-slate-950",
      children: [
        /* @__PURE__ */ jsxs(
          "svg",
          {
            className: "absolute inset-0 w-full h-full",
            style: { opacity: 0.15 },
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("pattern", { id: "bp-grid", width: "24", height: "24", patternUnits: "userSpaceOnUse", children: [
                /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "0.5", fill: G }),
                /* @__PURE__ */ jsx("circle", { cx: "0", cy: "0", r: "0.5", fill: G, opacity: "0.3" })
              ] }) }),
              /* @__PURE__ */ jsx("rect", { width: "100%", height: "100%", fill: "url(#bp-grid)" })
            ]
          }
        ),
        /* @__PURE__ */ jsx(motion.div, { className: "relative", children: /* @__PURE__ */ jsxs("svg", { width: SZ * 1.6, height: SZ * 1.6, viewBox: `0 0 ${SZ} ${SZ}`, "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx(
            motion.line,
            {
              x1: 40,
              y1: 8,
              x2: 40,
              y2: 72,
              stroke: G,
              strokeWidth: 0.5,
              strokeDasharray: "3 3",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("lines") ? 1 : 0 },
              transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.line,
            {
              x1: 8,
              y1: 40,
              x2: 72,
              y2: 40,
              stroke: G,
              strokeWidth: 0.5,
              strokeDasharray: "3 3",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("lines") ? 1 : 0 },
              transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.path,
            {
              d: "M 24,6 L 6,6 L 6,24",
              fill: "none",
              stroke: G,
              strokeWidth: 2,
              strokeLinecap: "square",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("corners") ? 1 : 0 },
              transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.path,
            {
              d: "M 56,6 L 74,6 L 74,24",
              fill: "none",
              stroke: G,
              strokeWidth: 2,
              strokeLinecap: "square",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("corners") ? 1 : 0 },
              transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.08 }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.path,
            {
              d: "M 6,56 L 6,74 L 24,74",
              fill: "none",
              stroke: G,
              strokeWidth: 2,
              strokeLinecap: "square",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("corners") ? 1 : 0 },
              transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.16 }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.path,
            {
              d: "M 74,56 L 74,74 L 56,74",
              fill: "none",
              stroke: G,
              strokeWidth: 2,
              strokeLinecap: "square",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("corners") ? 1 : 0 },
              transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.24 }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.path,
            {
              d: "M 22,54 L 30,24 L 40,38 L 50,24 L 58,54",
              fill: "none",
              stroke: G,
              strokeWidth: 2.5,
              strokeLinecap: "round",
              strokeLinejoin: "round",
              initial: { pathLength: 0 },
              animate: { pathLength: isAtLeast("m-outline") ? 1 : 0 },
              transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.path,
            {
              d: "M 22,54 L 30,24 L 40,38 L 50,24 L 58,54 L 52,54 L 40,46 L 28,54 Z",
              fill: G,
              stroke: "none",
              initial: { opacity: 0 },
              animate: { opacity: isAtLeast("m-fill") ? 0.12 : 0 },
              transition: { duration: 0.4 }
            }
          ),
          phase === "pulse" && /* @__PURE__ */ jsx(
            motion.circle,
            {
              cx: 40,
              cy: 40,
              r: 34,
              fill: "none",
              stroke: G,
              strokeWidth: 0.5,
              initial: { scale: 0.95, opacity: 0.6 },
              animate: { scale: 1.05, opacity: 0 },
              transition: { duration: 0.5, ease: "easeOut" }
            }
          ),
          /* @__PURE__ */ jsx(
            motion.text,
            {
              x: 6,
              y: 78,
              fill: G,
              fontSize: 5,
              fontFamily: "monospace",
              opacity: "0.5",
              initial: { opacity: 0 },
              animate: { opacity: isAtLeast("corners") ? 0.5 : 0 },
              children: "X:0 Y:0"
            }
          ),
          /* @__PURE__ */ jsx(
            motion.text,
            {
              x: 62,
              y: 10,
              fill: G,
              fontSize: 5,
              fontFamily: "monospace",
              opacity: "0.5",
              initial: { opacity: 0 },
              animate: { opacity: isAtLeast("corners") ? 0.5 : 0 },
              children: "INIT"
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxs(
          motion.span,
          {
            className: "absolute bottom-8 text-[10px] font-mono tracking-[0.2em]",
            style: { color: G },
            initial: { opacity: 0 },
            animate: { opacity: isAtLeast("lines") ? 0.35 : 0 },
            transition: { duration: 0.4 },
            children: [
              phase === "grid" && "LOADING",
              phase === "corners" && "CALIBRATING",
              phase === "lines" && "ALIGNING",
              phase === "m-outline" && "RENDERING",
              phase === "m-fill" || phase === "pulse" ? "READY" : ""
            ]
          }
        )
      ]
    },
    "preloader"
  ) });
};
const BASE_URL = "https://mahmoud-elgharib.me";
const SITE_NAME = "Mahmoud El Gharib";
const DEFAULT_IMAGE = `${BASE_URL}/General/mahmoud-profile.webp`;
const DEFAULT_DESCRIPTION = "AI & Data Science portfolio of Mahmoud El Gharib — machine learning, data analytics, NLP/RAG, and full-stack software development with real project case studies.";
function truncate(text, max = 160) {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}
function absoluteUrl(value) {
  if (/^https?:\/\//i.test(value)) return value;
  return `${BASE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}
function absolutePageUrl(pathname) {
  return pathname === "/" || pathname === "" ? `${BASE_URL}/` : `${BASE_URL}${pathname}`;
}
function escapeHtml$1(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
const HOME_SEO = {
  title: `${SITE_NAME} — AI & Data Science`,
  description: DEFAULT_DESCRIPTION,
  path: "/"
};
const PROJECTS_SEO = {
  title: `Projects — ${SITE_NAME}`,
  description: "Explore the projects of Mahmoud El Gharib — machine learning, data science, data analytics, NLP/RAG, and full-stack web development case studies.",
  path: "/projects"
};
const BLOG_SEO = {
  title: `Blog — ${SITE_NAME}`,
  description: "Articles and insights from Mahmoud El Gharib on AI, machine learning, data science, and software engineering.",
  path: "/blog"
};
function resolveSeo(pathname, data) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  if (path === "/projects") return PROJECTS_SEO;
  if (path === "/blog") return BLOG_SEO;
  if (path.startsWith("/projects/")) {
    const rawSlug = path.slice("/projects/".length);
    let slug = rawSlug;
    try {
      slug = decodeURIComponent(rawSlug);
    } catch {
    }
    const project = data.projects.find((p) => p.slug === slug);
    if (project) {
      const description = truncate(stripMarkdown(project.description || ""));
      const image = absoluteUrl(project.image);
      const url = `${BASE_URL}/projects/${project.slug}`;
      return {
        title: `${project.title} — ${SITE_NAME}`,
        description: description || DEFAULT_DESCRIPTION,
        path: `/projects/${project.slug}`,
        image,
        type: "article",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description,
          image,
          url,
          creator: { "@type": "Person", name: SITE_NAME, url: `${BASE_URL}/` },
          keywords: Array.isArray(project.tags) ? project.tags.join(", ") : void 0
        }
      };
    }
    return {
      title: `Projects — ${SITE_NAME}`,
      description: PROJECTS_SEO.description,
      path: `/projects/${slug}`
    };
  }
  if (path.startsWith("/blog/")) {
    const rawSlug = path.slice("/blog/".length);
    let slug = rawSlug;
    try {
      slug = decodeURIComponent(rawSlug);
    } catch {
    }
    const post = data.blogs.find((b) => b.slug === slug);
    if (post) {
      const description = truncate(post.excerpt || stripMarkdown((post.content || []).join(" ")));
      const image = absoluteUrl(post.image);
      const url = `${BASE_URL}/blog/${post.slug}`;
      return {
        title: `${post.title} — ${SITE_NAME}`,
        description: description || DEFAULT_DESCRIPTION,
        path: `/blog/${post.slug}`,
        image,
        type: "article",
        publishedTime: post.date,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description,
          image,
          datePublished: post.date,
          author: { "@type": "Person", name: SITE_NAME, url: `${BASE_URL}/` },
          mainEntityOfPage: url
        }
      };
    }
    return {
      title: `Blog — ${SITE_NAME}`,
      description: BLOG_SEO.description,
      path: `/blog/${slug}`
    };
  }
  return HOME_SEO;
}
function renderHeadTags(meta) {
  const url = absolutePageUrl(meta.path);
  const image = meta.image ? absoluteUrl(meta.image) : DEFAULT_IMAGE;
  const tags = [
    `<title>${escapeHtml$1(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml$1(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml$1(url)}" />`,
    `<meta property="og:type" content="${meta.type ?? "website"}" />`,
    `<meta property="og:site_name" content="${escapeHtml$1(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtml$1(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml$1(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml$1(url)}" />`,
    `<meta property="og:image" content="${escapeHtml$1(image)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml$1(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml$1(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml$1(image)}" />`
  ];
  if (meta.publishedTime) {
    tags.push(
      `<meta property="article:published_time" content="${escapeHtml$1(meta.publishedTime)}" />`
    );
  }
  if (meta.robots) {
    tags.push(`<meta name="robots" content="${escapeHtml$1(meta.robots)}" />`);
  }
  if (meta.jsonLd) {
    tags.push(
      `<script type="application/ld+json" id="route-jsonld">${JSON.stringify(meta.jsonLd).replace(
        /</g,
        "\\u003c"
      )}<\/script>`
    );
  }
  return tags.join("\n    ");
}
function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}
function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}
function upsertJsonLd(jsonLd) {
  const existing = document.getElementById("route-jsonld");
  if (!jsonLd) {
    existing?.remove();
    return;
  }
  let el = existing;
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "route-jsonld";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(jsonLd);
}
function useSeo(meta) {
  const title = meta?.title;
  const description = meta?.description;
  const path = meta?.path;
  const image = meta?.image;
  const type = meta?.type;
  const publishedTime = meta?.publishedTime;
  const robots = meta?.robots;
  const jsonLdKey = meta?.jsonLd ? JSON.stringify(meta.jsonLd) : "";
  useEffect(() => {
    if (!meta || !title || !description || !path) return;
    const url = absolutePageUrl(path);
    const imageUrl = image || DEFAULT_IMAGE;
    document.title = title;
    upsertCanonical(url);
    upsertMeta("name", "description", description);
    upsertMeta("property", "og:type", type ?? "website");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", imageUrl);
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", imageUrl);
    if (publishedTime) {
      upsertMeta("property", "article:published_time", publishedTime);
    }
    if (robots) {
      upsertMeta("name", "robots", robots);
    }
    upsertJsonLd(meta.jsonLd);
  }, [title, description, path, image, type, publishedTime, robots, jsonLdKey]);
}
function BlogDashboard({ onBack }) {
  const { data } = useAppData();
  const posts = useMemo(
    () => [...data.blogs].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    ),
    [data.blogs]
  );
  return /* @__PURE__ */ jsx("section", { className: "min-h-screen py-24 px-6 md:px-24 bg-white dark:bg-slate-950", children: /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsx("div", { className: "flex items-center justify-between mb-10", children: /* @__PURE__ */ jsxs("div", { children: [
      onBack && /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onBack,
          className: "flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 hover:border-themeRed hover:text-themeRed dark:hover:text-themeRed transition-all duration-300 mb-4",
          children: [
            /* @__PURE__ */ jsx(ArrowLeft, { size: 15 }),
            "Back home"
          ]
        }
      ),
      /* @__PURE__ */ jsx("h1", { className: "text-2xl md:text-4xl font-bold font-heading text-gray-900 dark:text-white", children: "All Posts" }),
      /* @__PURE__ */ jsxs("p", { className: "text-sm text-gray-500 dark:text-gray-400 mt-1", children: [
        posts.length,
        " articles on engineering, AI, and software."
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.5 },
        children: /* @__PURE__ */ jsx(BlogGrid, { posts })
      }
    )
  ] }) });
}
const BlogPage = () => {
  const navigate = useNavigate();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return /* @__PURE__ */ jsx(BlogDashboard, { onBack: () => navigate("/") });
};
const GRAMMARS = {
  bash: () => import("highlight.js/lib/languages/bash"),
  c: () => import("highlight.js/lib/languages/c"),
  cpp: () => import("highlight.js/lib/languages/cpp"),
  csharp: () => import("highlight.js/lib/languages/csharp"),
  css: () => import("highlight.js/lib/languages/css"),
  diff: () => import("highlight.js/lib/languages/diff"),
  dockerfile: () => import("highlight.js/lib/languages/dockerfile"),
  go: () => import("highlight.js/lib/languages/go"),
  graphql: () => import("highlight.js/lib/languages/graphql"),
  ini: () => import("highlight.js/lib/languages/ini"),
  java: () => import("highlight.js/lib/languages/java"),
  javascript: () => import("highlight.js/lib/languages/javascript"),
  json: () => import("highlight.js/lib/languages/json"),
  julia: () => import("highlight.js/lib/languages/julia"),
  kotlin: () => import("highlight.js/lib/languages/kotlin"),
  less: () => import("highlight.js/lib/languages/less"),
  makefile: () => import("highlight.js/lib/languages/makefile"),
  markdown: () => import("highlight.js/lib/languages/markdown"),
  matlab: () => import("highlight.js/lib/languages/matlab"),
  php: () => import("highlight.js/lib/languages/php"),
  plaintext: () => import("highlight.js/lib/languages/plaintext"),
  powershell: () => import("highlight.js/lib/languages/powershell"),
  python: () => import("highlight.js/lib/languages/python"),
  r: () => import("highlight.js/lib/languages/r"),
  ruby: () => import("highlight.js/lib/languages/ruby"),
  rust: () => import("highlight.js/lib/languages/rust"),
  scss: () => import("highlight.js/lib/languages/scss"),
  sql: () => import("highlight.js/lib/languages/sql"),
  swift: () => import("highlight.js/lib/languages/swift"),
  toml: () => import("highlight.js/lib/languages/ini"),
  typescript: () => import("highlight.js/lib/languages/typescript"),
  xml: () => import("highlight.js/lib/languages/xml"),
  yaml: () => import("highlight.js/lib/languages/yaml")
};
const SUPPORTED_LANGUAGES = new Set(Object.keys(GRAMMARS));
let highlighterPromise = null;
function loadHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [core, grammars] = await Promise.all([
        import("highlight.js/lib/core"),
        Promise.all(
          Object.entries(GRAMMARS).map(async ([name, load]) => {
            const module = await load();
            return [name, module.default];
          })
        )
      ]);
      const hljs = core.default;
      for (const [name, grammar] of grammars) {
        hljs.registerLanguage(name, grammar);
      }
      return hljs;
    })();
  }
  return highlighterPromise;
}
const LANGUAGE_ALIASES = {
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  node: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  py3: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  terminal: "bash",
  yml: "yaml",
  md: "markdown",
  html: "xml",
  htm: "xml",
  svg: "xml",
  xml: "xml",
  vue: "xml",
  "c++": "cpp",
  cc: "cpp",
  hpp: "cpp",
  h: "c",
  cs: "csharp",
  "c#": "csharp",
  rs: "rust",
  kt: "kotlin",
  kts: "kotlin",
  jl: "julia",
  rb: "ruby",
  ps1: "powershell",
  docker: "dockerfile",
  ipynb: "json",
  jsonc: "json",
  txt: "plaintext",
  text: "plaintext",
  "": "plaintext"
};
const LANGUAGE_LABELS = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  bash: "Bash",
  json: "JSON",
  yaml: "YAML",
  xml: "HTML / XML",
  css: "CSS",
  scss: "SCSS",
  less: "LESS",
  sql: "SQL",
  markdown: "Markdown",
  plaintext: "Plain text",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  java: "Java",
  kotlin: "Kotlin",
  rust: "Rust",
  go: "Go",
  php: "PHP",
  ruby: "Ruby",
  swift: "Swift",
  r: "R",
  matlab: "MATLAB",
  julia: "Julia",
  diff: "Diff",
  ini: "INI",
  toml: "TOML",
  dockerfile: "Dockerfile",
  powershell: "PowerShell",
  makefile: "Makefile",
  graphql: "GraphQL"
};
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function resolveLanguage(hint) {
  const raw = (hint || "").trim().toLowerCase();
  const language = LANGUAGE_ALIASES[raw] ?? raw;
  return SUPPORTED_LANGUAGES.has(language) ? language : "";
}
function languageLabel(hint) {
  const raw = (hint || "").trim().toLowerCase();
  if (!raw) return LANGUAGE_LABELS.plaintext;
  const language = LANGUAGE_ALIASES[raw] ?? raw;
  return LANGUAGE_LABELS[language] ?? raw;
}
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
const CodeBlock = ({ code, language }) => {
  const [copied, setCopied] = useState(false);
  const source = useMemo(() => code.replace(/\n+$/, ""), [code]);
  const label = useMemo(() => languageLabel(language), [language]);
  const [html, setHtml] = useState(() => escapeHtml(source));
  useEffect(() => {
    const target = resolveLanguage(language);
    if (!target) {
      setHtml(escapeHtml(source));
      return;
    }
    let cancelled = false;
    loadHighlighter().then((hljs) => {
      if (cancelled) return;
      try {
        const { value } = hljs.highlight(source, { language: target, ignoreIllegals: true });
        setHtml(value);
      } catch {
        setHtml(escapeHtml(source));
      }
    }).catch(() => {
    });
    return () => {
      cancelled = true;
    };
  }, [source, language]);
  const lineNumbers = useMemo(() => {
    const total = source ? source.split("\n").length : 1;
    return Array.from({ length: total }, (_, index) => index + 1).join("\n");
  }, [source]);
  const handleCopy = useCallback(async () => {
    const ok = await copyText(source);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2e3);
  }, [source]);
  return /* @__PURE__ */ jsxs("figure", { className: "code-window", role: "group", "aria-label": `${label} code sample`, children: [
    /* @__PURE__ */ jsxs("div", { className: "code-window__bar", children: [
      /* @__PURE__ */ jsxs("span", { className: "code-window__dots", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsx("span", {}),
        /* @__PURE__ */ jsx("span", {}),
        /* @__PURE__ */ jsx("span", {})
      ] }),
      /* @__PURE__ */ jsx("span", { className: "code-window__lang", children: label }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: handleCopy,
          className: "code-window__copy",
          "data-copied": copied ? "true" : "false",
          "aria-label": copied ? "Code copied" : "Copy code",
          children: [
            copied ? /* @__PURE__ */ jsx(Check, { size: 13, "aria-hidden": "true" }) : /* @__PURE__ */ jsx(Copy, { size: 13, "aria-hidden": "true" }),
            copied ? "Copied" : "Copy"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "code-window__body", children: [
      /* @__PURE__ */ jsx("pre", { className: "code-window__gutter", "aria-hidden": "true", children: lineNumbers }),
      /* @__PURE__ */ jsx("pre", { className: "code-window__code", children: /* @__PURE__ */ jsx("code", { dangerouslySetInnerHTML: { __html: html } }) })
    ] })
  ] });
};
function MarkdownCode({ className, children, node: _node, ...props }) {
  const text = String(children ?? "");
  const match = /language-([\w+#.-]+)/.exec(className ?? "");
  const isBlock = Boolean(match) || text.includes("\n");
  if (!isBlock) {
    return /* @__PURE__ */ jsx("code", { className, ...props, children });
  }
  return /* @__PURE__ */ jsx(CodeBlock, { code: text, language: match?.[1] });
}
function MarkdownPre({ children }) {
  return /* @__PURE__ */ jsx(Fragment, { children });
}
const markdownComponents = {
  pre: MarkdownPre,
  code: MarkdownCode
};
function getBlogBySlug(slug, posts) {
  return posts.find((post) => post.slug === slug);
}
const TABLE_ROW = /^\|/;
const LIST_ITEM = /^([-*+]|\d+\.)\s/;
const QUOTE = /^>\s?/;
const FENCE = /^(```|~~~)/;
function joinContent(content) {
  const lines = (content ?? []).filter((line) => typeof line === "string");
  let markdown = "";
  let inFence = false;
  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, "");
    const trimmed = line.trim();
    const isFence = FENCE.test(trimmed);
    if (inFence) {
      markdown += "\n" + line;
      if (isFence) inFence = false;
      continue;
    }
    if (isFence) {
      markdown += (markdown ? "\n\n" : "") + line;
      inFence = true;
      continue;
    }
    if (!trimmed) continue;
    const previous = markdown.slice(markdown.lastIndexOf("\n") + 1);
    const joinsPrevious = TABLE_ROW.test(trimmed) && TABLE_ROW.test(previous) || LIST_ITEM.test(trimmed) && LIST_ITEM.test(previous) || QUOTE.test(trimmed) && QUOTE.test(previous);
    markdown += (markdown ? joinsPrevious ? "\n" : "\n\n" : "") + line;
  }
  if (inFence) markdown += "\n```";
  return markdown;
}
function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}
function BlogDetail({ slug, onBack }) {
  const navigate = useNavigate();
  const { data } = useAppData();
  const blogs = data.blogs;
  const [liked, setLiked] = useState(false);
  const post = getBlogBySlug(slug, blogs);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);
  if (!post) {
    return /* @__PURE__ */ jsx("div", { className: "bg-white dark:bg-slate-950 min-h-screen flex items-center justify-center p-4 transition-colors duration-500", children: /* @__PURE__ */ jsxs("div", { className: "text-center px-4", children: [
      /* @__PURE__ */ jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-themeRed mx-auto mb-4" }),
      /* @__PURE__ */ jsx("h2", { className: "text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2", children: "Loading Post..." }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Please wait while we fetch the article." })
    ] }) });
  }
  const relatedPosts = blogs.filter((p) => p.slug !== slug).slice(0, 3);
  return /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-950 min-h-screen pb-8 sm:pb-12 transition-colors duration-500", children: [
    /* @__PURE__ */ jsxs("div", { className: "relative h-48 md:h-64 lg:h-72 overflow-hidden", children: [
      /* @__PURE__ */ jsx(
        "img",
        {
          src: post.image,
          alt: post.title,
          className: "w-full h-full object-cover"
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto px-4 sm:px-6 -mt-12 relative z-10", children: [
      /* @__PURE__ */ jsxs(
        motion.button,
        {
          onClick: onBack,
          initial: { opacity: 0, x: -10 },
          animate: { opacity: 1, x: 0 },
          className: "flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 hover:border-themeRed hover:text-themeRed dark:hover:text-themeRed transition-all duration-300 mb-6 shadow-sm",
          children: [
            /* @__PURE__ */ jsx(ArrowLeft, { size: 15 }),
            "Back to blog"
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        motion.article,
        {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          className: "bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-10",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-4", children: [
              /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsx(Clock, { size: 14 }),
                formatDate(post.date)
              ] }),
              /* @__PURE__ */ jsx("span", { children: "·" }),
              /* @__PURE__ */ jsx("span", { children: post.readTime })
            ] }),
            /* @__PURE__ */ jsx("h1", { className: "text-2xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-6", children: post.title }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2 mb-8", children: post.tags.map((tag) => /* @__PURE__ */ jsxs(
              "span",
              {
                className: "flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-xl font-medium",
                children: [
                  /* @__PURE__ */ jsx(Tag, { size: 10 }),
                  tag
                ]
              },
              tag
            )) }),
            /* @__PURE__ */ jsx("div", { className: "text-gray-700 dark:text-gray-300 leading-relaxed prose dark:prose-invert max-w-none", children: /* @__PURE__ */ jsx(
              ReactMarkdown,
              {
                remarkPlugins: [remarkGfm, remarkMath],
                rehypePlugins: [rehypeKatex],
                components: markdownComponents,
                children: joinContent(post.content)
              }
            ) }),
            post.document?.url && /* @__PURE__ */ jsxs("div", { className: "mt-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800/60 p-4 sm:p-5", children: [
              /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3", children: "Attached document" }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                  /* @__PURE__ */ jsx("span", { className: "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 text-themeRed", children: /* @__PURE__ */ jsx(FileText, { size: 20 }) }),
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-semibold text-gray-900 dark:text-gray-100", children: post.document.name || "Article document" }),
                    /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: [
                      post.document.size ? `${formatFileSize(post.document.size)} · ` : "",
                      /\.(\w+)$/.exec(post.document.url)?.[1]?.toUpperCase() || "FILE"
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex flex-shrink-0 gap-2", children: [
                  /* @__PURE__ */ jsxs(
                    "a",
                    {
                      href: post.document.url,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "inline-flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-themeRed hover:text-themeRed transition-colors duration-300",
                      children: [
                        /* @__PURE__ */ jsx(BookOpen, { size: 15 }),
                        "View"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "a",
                    {
                      href: post.document.url,
                      download: true,
                      className: "inline-flex items-center gap-1.5 rounded-xl bg-themeRed px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity duration-300",
                      children: [
                        /* @__PURE__ */ jsx(Download, { size: 15 }),
                        "Download"
                      ]
                    }
                  )
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between pt-6 mt-8 border-t border-gray-200 dark:border-gray-700", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setLiked(!liked),
                  className: "flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-themeRed transition-colors duration-300",
                  children: [
                    /* @__PURE__ */ jsx(
                      Heart,
                      {
                        size: 16,
                        className: liked ? "fill-themeRed text-themeRed" : ""
                      }
                    ),
                    /* @__PURE__ */ jsx("span", { children: liked ? "Liked" : "Like" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => {
                    navigator.clipboard.writeText(window.location.href);
                    const btn = document.getElementById("share-btn");
                    if (btn) btn.textContent = "Copied!";
                    setTimeout(() => {
                      const btn2 = document.getElementById("share-btn");
                      if (btn2) btn2.textContent = "Share";
                    }, 2e3);
                  },
                  className: "flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-themeRed transition-colors duration-300",
                  children: [
                    /* @__PURE__ */ jsx(Share2, { size: 16 }),
                    /* @__PURE__ */ jsx("span", { id: "share-btn", children: "Share" })
                  ]
                }
              )
            ] })
          ]
        }
      ),
      relatedPosts.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-12 border-t border-gray-200 dark:border-gray-700 pt-8", onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }), children: [
        /* @__PURE__ */ jsxs("h2", { className: "text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(BookOpen, { className: "w-5 h-5 text-themeRed" }),
          "Related Articles"
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: relatedPosts.map((related) => /* @__PURE__ */ jsxs(
          "a",
          {
            href: `/blog/${related.slug}`,
            onClick: (e) => {
              e.preventDefault();
              navigate(`/blog/${related.slug}`);
            },
            className: "group bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:border-themeRed dark:hover:border-themeRed transition-all duration-500",
            children: [
              /* @__PURE__ */ jsx("div", { className: "h-32 bg-gray-100 dark:bg-gray-800 overflow-hidden", children: /* @__PURE__ */ jsx(
                "img",
                {
                  src: related.image,
                  alt: related.title,
                  className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                }
              ) }),
              /* @__PURE__ */ jsxs("div", { className: "p-4", children: [
                /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 mb-1", children: [
                  formatDate(related.date),
                  " · ",
                  related.readTime
                ] }),
                /* @__PURE__ */ jsx("h3", { className: "text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-themeRed transition-colors duration-500 line-clamp-2", children: related.title })
              ] })
            ]
          },
          related.id
        )) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-8 pb-8", children: /* @__PURE__ */ jsx(
        "button",
        {
          onClick: onBack,
          className: "px-6 py-3 bg-white dark:bg-gray-800 border-2 border-themeRed text-themeRed font-semibold rounded-xl hover:bg-themeRed/5 transition-colors duration-500",
          children: "← Back to blog"
        }
      ) })
    ] })
  ] });
}
const useProjectFilter = (projects) => {
  const [filters, setFilters] = useState({
    searchQuery: "",
    categories: [],
    projectTypes: [],
    difficultyRange: [1, 5],
    showFeaturedOnly: false,
    sortBy: "date-newest",
    viewMode: "grid"
  });
  const filteredProjects = useMemo(() => {
    let result = [...projects];
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) => p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query) || p.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }
    if (filters.categories.length > 0) {
      result = result.filter((p) => filters.categories.includes(p.category));
    }
    if (filters.projectTypes.length > 0) {
      result = result.filter((p) => filters.projectTypes.includes(p.projectType));
    }
    result = result.filter(
      (p) => p.difficulty >= filters.difficultyRange[0] && p.difficulty <= filters.difficultyRange[1]
    );
    if (filters.showFeaturedOnly) {
      result = result.filter((p) => p.featured);
    }
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case "date-newest":
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case "date-oldest":
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        case "name-asc":
          return a.title.localeCompare(b.title);
        case "name-desc":
          return b.title.localeCompare(a.title);
        case "impact-high":
          return b.impactScore - a.impactScore;
        case "impact-low":
          return a.impactScore - b.impactScore;
        default:
          return 0;
      }
    });
    return result;
  }, [projects, filters]);
  const updateSearchQuery = (query) => {
    setFilters((prev) => ({ ...prev, searchQuery: query }));
  };
  const toggleCategory = (category) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category) ? prev.categories.filter((c) => c !== category) : [...prev.categories, category]
    }));
  };
  const toggleProjectType = (type) => {
    setFilters((prev) => ({
      ...prev,
      projectTypes: prev.projectTypes.includes(type) ? prev.projectTypes.filter((t) => t !== type) : [...prev.projectTypes, type]
    }));
  };
  const setDifficultyRange = (range) => {
    setFilters((prev) => ({ ...prev, difficultyRange: range }));
  };
  const toggleFeaturedOnly = () => {
    setFilters((prev) => ({ ...prev, showFeaturedOnly: !prev.showFeaturedOnly }));
  };
  const setSortBy = (sortBy) => {
    setFilters((prev) => ({ ...prev, sortBy }));
  };
  const setViewMode = (viewMode) => {
    setFilters((prev) => ({ ...prev, viewMode }));
  };
  const resetFilters = () => {
    setFilters({
      searchQuery: "",
      categories: [],
      projectTypes: [],
      difficultyRange: [1, 5],
      showFeaturedOnly: false,
      sortBy: "date-newest",
      viewMode: "grid"
    });
  };
  return {
    filters,
    filteredProjects,
    updateSearchQuery,
    toggleCategory,
    toggleProjectType,
    setDifficultyRange,
    toggleFeaturedOnly,
    setSortBy,
    setViewMode,
    resetFilters
  };
};
const useProjectStats = (projects) => {
  return useMemo(() => {
    const stats = {
      total: projects.length,
      featured: projects.filter((p) => p.featured).length,
      byCategory: {},
      byStatus: {
        completed: projects.filter((p) => p.completedAt).length,
        inProgress: projects.filter((p) => !p.completedAt).length,
        planned: 0
        // Can be updated based on status field if added
      },
      averageDifficulty: 0,
      averageImpactScore: 0
    };
    for (const project of projects) {
      stats.byCategory[project.category] = (stats.byCategory[project.category] || 0) + 1;
    }
    if (projects.length > 0) {
      const totalDifficulty = projects.reduce((sum, p) => sum + p.difficulty, 0);
      const totalImpact = projects.reduce((sum, p) => sum + p.impactScore, 0);
      stats.averageDifficulty = Math.round(totalDifficulty / projects.length * 10) / 10;
      stats.averageImpactScore = Math.round(totalImpact / projects.length * 10) / 10;
    }
    return stats;
  }, [projects]);
};
const ProjectFilters = ({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortChange
}) => {
  return /* @__PURE__ */ jsx("div", { className: "space-y-4", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "relative flex-1", children: [
      /* @__PURE__ */ jsx(Search, { className: "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" }),
      /* @__PURE__ */ jsx(
        "input",
        {
          type: "text",
          placeholder: "Search projects...",
          value: searchQuery,
          onChange: (e) => onSearchChange(e.target.value),
          className: "w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 rounded-2xl focus:outline-none focus:ring-2 focus:ring-themeRed/50 focus:border-themeRed transition-colors duration-300"
        }
      ),
      searchQuery && /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onSearchChange(""),
          className: "absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors",
          children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      "select",
      {
        value: sortBy,
        onChange: (e) => onSortChange(e.target.value),
        className: "px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-themeRed/50 focus:border-themeRed transition-colors duration-300 text-sm min-w-[160px]",
        children: Object.entries(SORT_OPTIONS).map(([key, option]) => /* @__PURE__ */ jsx("option", { value: key, children: option.label }, key))
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "flex bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-1 transition-colors duration-300 self-stretch sm:self-auto", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onViewModeChange("grid"),
          className: `p-2 rounded-lg transition-all duration-500 ${viewMode === "grid" ? "bg-themeRed dark:bg-themeRed text-white" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"}`,
          title: "Grid view",
          children: /* @__PURE__ */ jsx(Grid3X3, { className: "w-5 h-5" })
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onViewModeChange("list"),
          className: `p-2 rounded-lg transition-all duration-500 ${viewMode === "list" ? "bg-themeRed dark:bg-themeRed text-white" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"}`,
          title: "List view",
          children: /* @__PURE__ */ jsx(List, { className: "w-5 h-5" })
        }
      )
    ] })
  ] }) });
};
const ProjectListItem = ({
  project,
  onSelect
}) => {
  const category = getCategoryMeta(project.category);
  const difficulty = DIFFICULTY_LEVELS[project.difficulty] || DIFFICULTY_LEVELS[3];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      onClick: () => onSelect(project.slug),
      className: "group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 hover:border-themeRed dark:hover:border-themeRed hover:shadow-lg dark:hover:shadow-lg dark:hover:shadow-themeRed/20 transition-all duration-500 cursor-pointer flex items-center gap-3",
      children: [
        /* @__PURE__ */ jsx("div", { className: "flex-shrink-0 w-16 h-16 bg-gray-100 dark:bg-gray-700 overflow-hidden transition-colors duration-300", children: /* @__PURE__ */ jsx(
          "img",
          {
            src: project.image,
            alt: project.title,
            className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-500",
            loading: "lazy"
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3 mb-2", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h3", { className: "font-bold text-sm text-gray-900 dark:text-gray-100 group-hover:text-themeRed dark:group-hover:text-themeRed transition-colors duration-500", children: project.title }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mt-0.5 transition-colors duration-300 line-clamp-1", children: stripMarkdown(project.description) })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex gap-2 flex-shrink-0", children: project.featured && /* @__PURE__ */ jsx("span", { className: "px-2 py-1 bg-themeYellow/20 dark:bg-themeYellow/20 text-themeYellow dark:text-themeYellow text-xs font-semibold rounded transition-colors duration-300", children: "Featured" }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2 text-xs mt-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: `w-2 h-2 rounded-full ${category.color}` }),
              /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-400 transition-colors duration-300", children: category.label })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-400 transition-colors duration-300", children: getProjectStatus(project.completedAt) }),
            /* @__PURE__ */ jsx("span", { className: "text-gray-500 dark:text-gray-500 transition-colors duration-300", children: formatDate$1(project.createdAt) }),
            /* @__PURE__ */ jsx("span", { className: `${difficulty.color} font-medium`, children: difficulty.label }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-600 dark:text-gray-400 transition-colors duration-300", children: "Impact:" }),
              /* @__PURE__ */ jsx("div", { className: "h-1 w-12 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden transition-colors duration-300", children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full bg-themeRed dark:bg-themeRed",
                  style: { width: `${project.impactScore / 20 * 100}%` }
                }
              ) }),
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-gray-700 dark:text-gray-300 transition-colors duration-300", children: project.impactScore })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1 mt-1.5", children: [
            project.tags.slice(0, 4).map((tag) => /* @__PURE__ */ jsx(
              "span",
              {
                className: "px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-500",
                children: tag
              },
              tag
            )),
            project.tags.length > 4 && /* @__PURE__ */ jsxs("span", { className: "px-3 py-1 text-gray-600 dark:text-gray-400 text-xs font-medium transition-colors duration-300", children: [
              "+",
              project.tags.length - 4,
              " more"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2 flex-shrink-0", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: (e) => {
                e.stopPropagation();
                onSelect(project.slug);
              },
              className: "px-4 py-2 bg-themeRed dark:bg-themeRed text-white text-sm font-semibold rounded-2xl hover:bg-green-700 dark:hover:bg-green-700 active:bg-green-800 dark:active:bg-green-800 transition-all duration-500 hover:shadow-lg hover:shadow-themeRed/30 whitespace-nowrap",
              children: "View"
            }
          ),
          project.links?.demo && /* @__PURE__ */ jsx(
            "a",
            {
              href: project.links.demo,
              target: "_blank",
              rel: "noopener noreferrer",
              onClick: (e) => e.stopPropagation(),
              className: "p-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-500 hover:shadow-md",
              title: "View Live Demo",
              children: /* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4" })
            }
          ),
          project.links?.github && /* @__PURE__ */ jsx(
            "a",
            {
              href: project.links.github,
              target: "_blank",
              rel: "noopener noreferrer",
              onClick: (e) => e.stopPropagation(),
              className: "p-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-500 hover:shadow-md",
              title: "View on GitHub",
              children: /* @__PURE__ */ jsx(Github, { className: "w-4 h-4" })
            }
          )
        ] })
      ]
    }
  );
};
const ProjectList = ({ projects, onProjectSelect }) => {
  if (projects.length === 0) {
    return /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center py-20 px-4", children: [
      /* @__PURE__ */ jsx("div", { className: "w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300", children: /* @__PURE__ */ jsx("span", { className: "text-2xl", children: "🔍" }) }),
      /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 transition-colors duration-300", children: "No projects found" }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-gray-400 text-center max-w-sm transition-colors duration-300", children: "Try adjusting your filters or search terms to find what you're looking for." })
    ] });
  }
  return /* @__PURE__ */ jsx("div", { className: "space-y-4", children: projects.map((project) => /* @__PURE__ */ jsx(
    ProjectListItem,
    {
      project,
      onSelect: onProjectSelect
    },
    project.id
  )) });
};
const cache = /* @__PURE__ */ new Map();
const CACHE_TTL = 60 * 60 * 1e3;
function parseGitHubUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== "github.com") return null;
    const parts = u.pathname.replace(/^\//, "").split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
  } catch {
    return null;
  }
}
function useGitHubStats(githubUrl) {
  const parsed = githubUrl ? parseGitHubUrl(githubUrl) : null;
  parsed ? `${parsed.owner}/${parsed.repo}` : "";
  const [stats, setStats] = useState({
    stars: 0,
    forks: 0,
    openIssues: 0,
    description: "",
    language: null,
    owner: parsed?.owner || "",
    repo: parsed?.repo || "",
    loading: !!parsed,
    error: parsed ? null : "No GitHub URL"
  });
  useEffect(() => {
    if (!parsed) return;
    const key = `${parsed.owner}/${parsed.repo}`;
    const cached = cache.get(key);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
      setStats({ ...cached, loading: false, error: null });
      return;
    }
    const fetchStats = async () => {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
          { headers: { Accept: "application/vnd.github.v3+json" } }
        );
        if (!res.ok) throw new Error(`GitHub API: ${res.status}`);
        const data = await res.json();
        const result = {
          stars: data.stargazers_count ?? 0,
          forks: data.forks_count ?? 0,
          openIssues: data.open_issues_count ?? 0,
          description: data.description ?? "",
          language: data.language ?? null,
          owner: parsed.owner,
          repo: parsed.repo,
          loading: false,
          error: null
        };
        cache.set(key, { ...result, fetchedAt: Date.now() });
        setStats(result);
      } catch (err) {
        setStats((prev) => ({
          ...prev,
          loading: false,
          error: err instanceof Error ? err.message : "Failed to fetch"
        }));
      }
    };
    fetchStats();
  }, [githubUrl]);
  return stats;
}
const LANG_COLORS = {
  Python: "#3572A5",
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  HTML: "#E34F26",
  CSS: "#563D7C",
  PHP: "#4F5D95",
  Java: "#B07219",
  Ruby: "#701516",
  Go: "#00ADD8",
  Rust: "#DEA584",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  "C++": "#F34B7D",
  C: "#555555",
  "C#": "#178600",
  Shell: "#89E051",
  Dockerfile: "#384D54",
  Jupyter: "#DA5B0B"
};
function getLangColor(lang) {
  if (!lang) return "#8b949e";
  return LANG_COLORS[lang] || "#8b949e";
}
const Skeleton = () => /* @__PURE__ */ jsxs("div", { className: "bg-github-bg border border-github-border rounded-xl p-4 animate-pulse", children: [
  /* @__PURE__ */ jsx("div", { className: "h-4 bg-github-border rounded w-3/4 mb-3" }),
  /* @__PURE__ */ jsx("div", { className: "h-3 bg-github-border rounded w-1/2 mb-4" }),
  /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
    /* @__PURE__ */ jsx("div", { className: "h-5 bg-github-border rounded w-16" }),
    /* @__PURE__ */ jsx("div", { className: "h-5 bg-github-border rounded w-16" }),
    /* @__PURE__ */ jsx("div", { className: "h-5 bg-github-border rounded w-16" })
  ] })
] });
const RepoCard = ({ stats, index }) => {
  if (stats.loading) return /* @__PURE__ */ jsx(Skeleton, {});
  if (stats.error) return null;
  return /* @__PURE__ */ jsxs(
    motion.a,
    {
      href: `https://github.com/${stats.owner}/${stats.repo}`,
      target: "_blank",
      rel: "noopener noreferrer",
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.4, delay: index * 0.08, ease: "easeOut" },
      whileHover: { y: -4, scale: 1.02 },
      className: "group relative block bg-github-bg border border-github-border rounded-xl p-4\n                 hover:border-github-blue hover:shadow-lg hover:shadow-github-blue/5\n                 transition-all duration-300 overflow-hidden",
      children: [
        /* @__PURE__ */ jsx("div", { className: "absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-github-blue via-github-green to-github-yellow opacity-0 group-hover:opacity-100 transition-opacity duration-500" }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
            /* @__PURE__ */ jsx(Github, { className: "w-4 h-4 text-github-fg-muted flex-shrink-0" }),
            /* @__PURE__ */ jsxs("span", { className: "font-semibold text-sm text-github-fg group-hover:text-github-blue transition-colors truncate", children: [
              stats.owner,
              "/",
              stats.repo
            ] })
          ] }),
          /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5 text-github-fg-muted flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" })
        ] }),
        stats.description && /* @__PURE__ */ jsx("p", { className: "text-xs text-github-fg-muted mb-3 line-clamp-2 leading-relaxed", children: stats.description }),
        stats.language && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: "w-2.5 h-2.5 rounded-full",
              style: { backgroundColor: getLangColor(stats.language) }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "text-xs text-github-fg-muted", children: stats.language })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-xs", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-github-fg-muted hover:text-github-yellow transition-colors duration-200", children: [
            /* @__PURE__ */ jsx(Star, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { className: "font-semibold text-github-fg", children: stats.stars })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-github-fg-muted hover:text-github-blue transition-colors duration-200", children: [
            /* @__PURE__ */ jsx(GitFork, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { className: "font-semibold text-github-fg", children: stats.forks })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-github-fg-muted hover:text-github-green transition-colors duration-200", children: [
            /* @__PURE__ */ jsx(AlertCircle, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsx("span", { className: "font-semibold text-github-fg", children: stats.openIssues })
          ] })
        ] })
      ]
    }
  );
};
const GitHubRepoCard = ({ repoName, githubUrl, index = 0 }) => {
  const stats = useGitHubStats(githubUrl);
  return /* @__PURE__ */ jsx(RepoCard, { stats, index });
};
const CATEGORY_BAR_COLORS = {
  "web-dev": "bg-github-blue",
  "machine-learning": "bg-github-purple",
  "data-analyst": "bg-github-green"
};
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};
const Bar = ({
  label,
  value,
  max,
  color = "bg-github-green",
  showValue = true
}) => {
  const pct = max > 0 ? value / max * 100 : 0;
  return /* @__PURE__ */ jsxs(motion.div, { variants: item, className: "space-y-1", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-sm", children: [
      /* @__PURE__ */ jsx("span", { className: "text-github-fg font-medium truncate mr-2", children: label }),
      showValue && /* @__PURE__ */ jsx("span", { className: "text-github-fg-muted flex-shrink-0 font-semibold", children: value })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "h-2.5 bg-github-input rounded-full overflow-hidden", children: /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { width: 0 },
        animate: { width: `${pct}%` },
        transition: { duration: 0.8, delay: 0.15, ease: "easeOut" },
        className: `h-full ${color} rounded-full`
      }
    ) })
  ] });
};
const StatCard = ({
  label,
  value,
  subtitle,
  icon
}) => /* @__PURE__ */ jsxs(
  motion.div,
  {
    variants: item,
    whileHover: { y: -4, scale: 1.02 },
    className: "bg-github-bg border border-github-border rounded-xl p-5 transition-colors duration-300 hover:border-github-blue hover:shadow-lg hover:shadow-github-blue/5",
    children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-3", children: [
        /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold text-github-fg-muted uppercase tracking-wider", children: label }),
        /* @__PURE__ */ jsx("span", { className: "text-github-fg-muted", children: icon })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-3xl font-bold text-github-fg", children: value }),
      /* @__PURE__ */ jsx("p", { className: "text-xs text-github-fg-muted mt-1", children: subtitle })
    ]
  }
);
const Section = ({ icon, title, badge, children }) => /* @__PURE__ */ jsxs(
  motion.div,
  {
    variants: item,
    className: "bg-github-bg border border-github-border rounded-xl p-6",
    children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-5", children: [
        /* @__PURE__ */ jsx("span", { className: "text-github-blue", children: icon }),
        /* @__PURE__ */ jsx("h3", { className: "font-bold text-github-fg", children: title }),
        badge && /* @__PURE__ */ jsx("span", { className: "text-xs text-github-fg-muted ml-auto", children: badge })
      ] }),
      children
    ]
  }
);
const AnalyticsTab = ({ projects }) => {
  const stats = useProjectStats(projects);
  const topTags = useMemo(() => {
    const counts = /* @__PURE__ */ new Map();
    projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [projects]);
  const maxTagCount = topTags.length > 0 ? topTags[0][1] : 1;
  const difficultyDist = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    projects.forEach((p) => {
      if (p.difficulty >= 1 && p.difficulty <= 5) dist[p.difficulty - 1]++;
    });
    return dist;
  }, [projects]);
  const maxDifficulty = Math.max(...difficultyDist, 1);
  const categoryKeys = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))).filter(Boolean),
    [projects]
  );
  const categoryMax = Math.max(
    ...categoryKeys.map((key) => projects.filter((p) => p.category === key).length),
    1
  );
  const reposWithGitHub = projects.filter((p) => p.links?.github);
  return /* @__PURE__ */ jsxs(
    motion.div,
    {
      variants: container,
      initial: "hidden",
      animate: "show",
      className: "space-y-8",
      children: [
        /* @__PURE__ */ jsxs(
          motion.div,
          {
            variants: container,
            initial: "hidden",
            animate: "show",
            className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
            children: [
              /* @__PURE__ */ jsx(
                StatCard,
                {
                  label: "Total",
                  value: stats.total,
                  subtitle: "Projects completed",
                  icon: /* @__PURE__ */ jsx(Code2, { className: "w-5 h-5" })
                }
              ),
              /* @__PURE__ */ jsx(
                StatCard,
                {
                  label: "Featured",
                  value: stats.featured,
                  subtitle: `${Math.round(stats.featured / stats.total * 100)}% of total`,
                  icon: /* @__PURE__ */ jsx(Award, { className: "w-5 h-5" })
                }
              ),
              /* @__PURE__ */ jsx(
                StatCard,
                {
                  label: "Avg Impact",
                  value: `${stats.averageImpactScore}/20`,
                  subtitle: "Average score",
                  icon: /* @__PURE__ */ jsx(TrendingUp, { className: "w-5 h-5" })
                }
              ),
              /* @__PURE__ */ jsx(
                StatCard,
                {
                  label: "Completed",
                  value: stats.byStatus.completed,
                  subtitle: `${Math.round(stats.byStatus.completed / stats.total * 100)}% rate`,
                  icon: /* @__PURE__ */ jsx(BookOpen, { className: "w-5 h-5" })
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [
          /* @__PURE__ */ jsx(Section, { icon: /* @__PURE__ */ jsx(Layers, { className: "w-5 h-5" }), title: "Category Breakdown", children: /* @__PURE__ */ jsx("div", { className: "space-y-4", children: categoryKeys.map((key) => {
            const count = projects.filter((p) => p.category === key).length;
            return /* @__PURE__ */ jsx(
              Bar,
              {
                label: getCategoryMeta(key).label,
                value: count,
                max: categoryMax,
                color: CATEGORY_BAR_COLORS[key] || "bg-github-blue"
              },
              key
            );
          }) }) }),
          /* @__PURE__ */ jsx(Section, { icon: /* @__PURE__ */ jsx(BarChart3, { className: "w-5 h-5" }), title: "Difficulty Distribution", children: /* @__PURE__ */ jsx("div", { className: "space-y-4", children: ["Beginner", "Intermediate", "Advanced", "Expert", "Master"].map((label, i) => /* @__PURE__ */ jsx(
            Bar,
            {
              label,
              value: difficultyDist[i],
              max: maxDifficulty,
              color: i === 0 ? "bg-[#3fb950]" : i === 1 ? "bg-[#58a6ff]" : i === 2 ? "bg-[#d29922]" : i === 3 ? "bg-[#f85149]" : "bg-[#bc8cff]"
            },
            i
          )) }) })
        ] }),
        /* @__PURE__ */ jsx(Section, { icon: /* @__PURE__ */ jsx(Code2, { className: "w-5 h-5" }), title: "Top Technologies", children: /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: topTags.map(([tag, count]) => /* @__PURE__ */ jsx(Bar, { label: tag, value: count, max: maxTagCount }, tag)) }) }),
        /* @__PURE__ */ jsx(motion.div, { variants: item, children: /* @__PURE__ */ jsx(
          Section,
          {
            icon: /* @__PURE__ */ jsx(Award, { className: "w-5 h-5" }),
            title: "GitHub Repositories",
            badge: "Live stats · auto-updated",
            children: reposWithGitHub.length > 0 ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: reposWithGitHub.map((project, i) => /* @__PURE__ */ jsx(
              GitHubRepoCard,
              {
                repoName: project.title,
                githubUrl: project.links.github,
                index: i
              },
              project.id
            )) }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-github-fg-muted text-center py-6", children: "No GitHub repositories linked to projects." })
          }
        ) })
      ]
    }
  );
};
const ProjectsDashboard = ({ onProjectSelect }) => {
  const { data, loading } = useAppData();
  const projects = data.projects;
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [activeTab, setActiveTab] = useState("projects");
  const {
    filters,
    filteredProjects,
    updateSearchQuery,
    setSortBy,
    setViewMode
  } = useProjectFilter(projects);
  const [selectedTag, setSelectedTag] = useState(null);
  const tagCounts = React.useMemo(() => {
    const counts = /* @__PURE__ */ new Map();
    projects.forEach(
      (p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1))
    );
    return counts;
  }, [projects]);
  const categoryFilteredProjects = React.useMemo(() => {
    let result = selectedCategory ? filteredProjects.filter((p) => p.category === selectedCategory) : filteredProjects;
    if (selectedTag) {
      result = result.filter((p) => p.tags.includes(selectedTag));
    }
    return result;
  }, [filteredProjects, selectedCategory, selectedTag]);
  const getCategoryCount = (category) => {
    return projects.filter((p) => p.category === category).length;
  };
  const categoryKeys = React.useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))).filter(Boolean),
    [projects]
  );
  return /* @__PURE__ */ jsxs("div", { className: "bg-themeLight dark:bg-slate-950 min-h-screen transition-colors duration-500", children: [
    loading && /* @__PURE__ */ jsx("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxs("div", { className: "text-center px-4", children: [
      /* @__PURE__ */ jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-themeRed mx-auto mb-4" }),
      /* @__PURE__ */ jsx("h2", { className: "text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2", children: "Loading Projects..." }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Please wait while we fetch your projects." })
    ] }) }),
    !loading && /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
          /* @__PURE__ */ jsx("h1", { className: "text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-gray-100", children: activeTab === "analytics" ? "Project Analytics" : "Project Portfolio" }),
          /* @__PURE__ */ jsx("p", { className: "text-base sm:text-lg text-gray-500 dark:text-gray-400 mt-2 max-w-2xl", children: activeTab === "analytics" ? "Statistical overview of all projects, metrics, and performance indicators." : `Explore ${projects.length} projects across various domains and technologies.` })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "flex-shrink-0", children: /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => setActiveTab(activeTab === "analytics" ? "projects" : "analytics"),
            className: `px-8 py-5 rounded-2xl text-lg font-bold transition-all duration-300 flex items-center gap-3 ${activeTab === "analytics" ? "bg-themeRed text-white shadow-md" : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-themeRed dark:hover:text-themeRed hover:border-themeRed dark:hover:border-themeRed"}`,
            children: activeTab === "analytics" ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(ArrowLeft, { className: "w-5 h-5" }),
              " Projects"
            ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(BarChart3, { className: "w-5 h-5" }),
              " Analytics"
            ] })
          }
        ) })
      ] }),
      activeTab === "analytics" && /* @__PURE__ */ jsx(AnalyticsTab, { projects }),
      activeTab === "projects" && /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4", children: [
          /* @__PURE__ */ jsx("div", { className: "flex flex-col lg:flex-row gap-4", children: /* @__PURE__ */ jsx("div", { className: "flex-1", children: /* @__PURE__ */ jsx(
            ProjectFilters,
            {
              searchQuery: filters.searchQuery,
              onSearchChange: updateSearchQuery,
              viewMode: filters.viewMode,
              onViewModeChange: (mode) => setViewMode(mode),
              sortBy: filters.sortBy,
              onSortChange: setSortBy
            }
          ) }) }),
          /* @__PURE__ */ jsx("div", { className: "border-t border-gray-200 dark:border-gray-700 pt-4 mt-4", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1", children: "Filter:" }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => {
                  setSelectedCategory(null);
                  setSelectedTag(null);
                },
                className: `px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${selectedCategory === null && selectedTag === null ? "bg-themeRed text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"}`,
                children: [
                  "All (",
                  projects.length,
                  ")"
                ]
              }
            ),
            categoryKeys.map((key) => {
              const count = getCategoryCount(key);
              const isSelected = selectedCategory === key;
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setSelectedCategory(isSelected ? null : key),
                  className: `px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${isSelected ? "bg-themeRed text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"}`,
                  children: [
                    getCategoryMeta(key).label,
                    " (",
                    count,
                    ")"
                  ]
                },
                key
              );
            })
          ] }) }),
          /* @__PURE__ */ jsx("div", { className: "border-t border-gray-200 dark:border-gray-700 pt-4 mt-4", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1", children: "Tags:" }),
            Array.from(tagCounts.entries()).filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]).map(([tag, count]) => {
              const isSelected = selectedTag === tag;
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => setSelectedTag(isSelected ? null : tag),
                  className: `px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${isSelected ? "bg-themeRed text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"}`,
                  children: [
                    tag,
                    " (",
                    count,
                    ")"
                  ]
                },
                tag
              );
            })
          ] }) })
        ] }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: [
          "Showing ",
          /* @__PURE__ */ jsx("span", { className: "font-semibold text-gray-900 dark:text-gray-100", children: categoryFilteredProjects.length }),
          selectedCategory && /* @__PURE__ */ jsx("span", { className: "ml-2 px-2 py-0.5 bg-themeRed/10 text-themeRed text-xs rounded-lg", children: getCategoryMeta(selectedCategory).label }),
          selectedTag && /* @__PURE__ */ jsxs("span", { className: "ml-1 px-2 py-0.5 bg-themeRed/10 text-themeRed text-xs rounded-lg", children: [
            "#",
            selectedTag
          ] })
        ] }) }),
        filters.viewMode === "grid" ? /* @__PURE__ */ jsx(
          ProjectGrid,
          {
            projects: categoryFilteredProjects,
            onProjectSelect
          }
        ) : /* @__PURE__ */ jsx(
          ProjectList,
          {
            projects: categoryFilteredProjects,
            onProjectSelect
          }
        ),
        categoryFilteredProjects.length === 0 && /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center py-20", children: [
          /* @__PURE__ */ jsx("p", { className: "text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1", children: "No projects found" }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Try adjusting your filters to see more projects" })
        ] })
      ] })
    ] })
  ] });
};
const ProjectsPage = () => {
  const navigate = useNavigate();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return /* @__PURE__ */ jsx(ProjectsDashboard, { onProjectSelect: (slug) => navigate(`/projects/${slug}`) });
};
const ProjectHeader = ({ project, onBack }) => {
  return /* @__PURE__ */ jsxs("div", { className: "mb-12", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-6 pt-0", children: /* @__PURE__ */ jsxs("button", { onClick: onBack, className: "text-themeRed dark:text-themeRed hover:text-green-700 dark:hover:text-green-400 font-medium flex items-center gap-2 transition-colors duration-500 cursor-pointer", children: [
      /* @__PURE__ */ jsx(ArrowLeft, { size: 18 }),
      "Back to Projects"
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "mb-8", children: /* @__PURE__ */ jsx("h1", { className: "text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4 transition-colors duration-300", children: project.title }) })
  ] });
};
const SimilarProjects = ({
  currentProject,
  allProjects,
  onProjectSelect
}) => {
  const similarProjects = getSimilarProjects(currentProject, allProjects, 3);
  if (similarProjects.length === 0) {
    return null;
  }
  return /* @__PURE__ */ jsxs("section", { className: "mt-16", children: [
    /* @__PURE__ */ jsx("h2", { className: "text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8 transition-colors duration-300", children: "Similar Projects" }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-8", children: similarProjects.map((project) => /* @__PURE__ */ jsxs(
      "div",
      {
        onClick: () => onProjectSelect(project.slug),
        className: "group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden hover:border-themeRed dark:hover:border-themeRed hover:shadow-lg dark:hover:shadow-lg dark:hover:shadow-themeRed/20 transition-all duration-500 cursor-pointer",
        children: [
          /* @__PURE__ */ jsx("div", { className: "h-40 bg-gray-100 dark:bg-gray-700 overflow-hidden transition-colors duration-300", children: /* @__PURE__ */ jsx(
            "img",
            {
              src: project.image,
              alt: project.title,
              className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-300",
              loading: "lazy"
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { className: "p-6", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-bold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-themeRed dark:group-hover:text-themeRed transition-colors line-clamp-2 duration-300", children: project.title }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 transition-colors duration-300", children: project.description }),
            /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2 mb-4", children: project.tags.slice(0, 2).map((tag) => /* @__PURE__ */ jsx(
              "span",
              {
                className: "px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-300",
                children: tag
              },
              tag
            )) }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: (e) => {
                  e.stopPropagation();
                  onProjectSelect(project.slug);
                },
                className: "w-full px-4 py-2 bg-themeRed hover:bg-green-700 dark:hover:bg-green-600 text-white font-semibold rounded-2xl transition-colors duration-500 flex items-center justify-center gap-2 group",
                children: [
                  "View Project",
                  /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4 group-hover:translate-x-1 transition-transform" })
                ]
              }
            )
          ] })
        ]
      },
      project.id
    )) })
  ] });
};
const ProjectDetail = ({ slug, onBack, onProjectSelect }) => {
  const { data, loading } = useAppData();
  const allProjects = data.projects;
  const project = useMemo(() => getProjectBySlug(allProjects, slug) ?? null, [allProjects, slug]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  if (loading) {
    return /* @__PURE__ */ jsx("div", { className: "bg-themeLight dark:bg-themeDark min-h-screen flex items-center justify-center p-4 transition-colors duration-500", children: /* @__PURE__ */ jsxs("div", { className: "text-center px-4", children: [
      /* @__PURE__ */ jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-themeRed mx-auto mb-4" }),
      /* @__PURE__ */ jsx("h2", { className: "text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2", children: "Loading Project..." }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Please wait while we fetch the project details." })
    ] }) });
  }
  if (!project) {
    return /* @__PURE__ */ jsx("div", { className: "bg-themeLight dark:bg-themeDark min-h-screen flex items-center justify-center p-4 transition-colors duration-500", children: /* @__PURE__ */ jsxs("div", { className: "text-center px-4", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4 transition-colors duration-300", children: "Project Not Found" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 transition-colors duration-300", children: "The project you're looking for doesn't exist." }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: onBack,
          className: "px-4 sm:px-6 py-2 sm:py-3 bg-themeRed dark:bg-themeRed text-white font-semibold rounded-xl sm:rounded-2xl text-sm sm:text-base hover:bg-green-700 dark:hover:bg-green-700 active:bg-green-800 dark:active:bg-green-800 transition-colors duration-500",
          children: "Back to Projects"
        }
      )
    ] }) });
  }
  const projectType = project.projectType;
  const catInfo = getCategoryMeta(project.category);
  const typeInfo = PROJECT_TYPES[projectType];
  const duration = getProjectDuration(project.createdAt, project.completedAt);
  const readingTime = getReadingTime(project.description);
  const images = project.images || [];
  const allImages = [project.image, ...images];
  const extractYouTubeId = (url) => {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[7].length === 11 ? match[7] : null;
  };
  const scrollToTop = () => {
    const scrollStep = -window.scrollY / 15;
    const scrollInterval = setInterval(() => {
      if (window.scrollY !== 0) {
        window.scrollBy(0, scrollStep);
      } else {
        clearInterval(scrollInterval);
      }
    }, 15);
  };
  return /* @__PURE__ */ jsxs("div", { className: "bg-themeLight dark:bg-slate-950 min-h-screen pb-8 sm:pb-12 transition-colors duration-500", children: [
    /* @__PURE__ */ jsx("div", { className: "pt-16 sm:pt-20 px-4 sm:px-6", children: /* @__PURE__ */ jsxs("div", { className: "max-w-6xl mx-auto pt-12", children: [
      /* @__PURE__ */ jsx(ProjectHeader, { project, onBack }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-3 mb-8", children: [
        project.links?.demo && /* @__PURE__ */ jsxs(
          "a",
          {
            href: project.links.demo,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "inline-flex items-center gap-2 px-6 py-3 bg-themeRed text-white font-semibold hover:bg-green-700 rounded-2xl transition-all duration-300",
            children: [
              /* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4" }),
              "Live Demo"
            ]
          }
        ),
        project.links?.github && /* @__PURE__ */ jsxs(
          "a",
          {
            href: project.links.github,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-gray-700 text-white font-semibold hover:bg-gray-800 dark:hover:bg-gray-600 rounded-2xl transition-all duration-300",
            children: [
              /* @__PURE__ */ jsx(Github, { className: "w-4 h-4" }),
              "View Source"
            ]
          }
        ),
        project.links?.docs && /* @__PURE__ */ jsxs(
          "a",
          {
            href: project.links.docs,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "inline-flex items-center gap-2 px-6 py-3 bg-blue-600 dark:bg-blue-700 text-white font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 rounded-2xl transition-all duration-300",
            children: [
              /* @__PURE__ */ jsx(BookOpen, { className: "w-4 h-4" }),
              "Documentation"
            ]
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "px-4 sm:px-6", children: /* @__PURE__ */ jsx("div", { className: "max-w-6xl mx-auto mb-8", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-8", children: [
      /* @__PURE__ */ jsx("div", { className: "lg:col-span-2", children: project.videos && project.videos.length > 0 ? /* @__PURE__ */ jsx("div", { className: "aspect-video bg-gray-900 rounded-2xl overflow-hidden", children: /* @__PURE__ */ jsx(
        "iframe",
        {
          src: `https://www.youtube.com/embed/${extractYouTubeId(project.videos[0])}`,
          title: project.title,
          className: "w-full h-full",
          allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
          allowFullScreen: true
        }
      ) }) : /* @__PURE__ */ jsxs(
        "div",
        {
          className: "aspect-video bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden cursor-zoom-in group relative",
          onClick: () => setLightboxIndex(0),
          children: [
            /* @__PURE__ */ jsx(
              "img",
              {
                src: project.image,
                alt: project.title,
                className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center", children: /* @__PURE__ */ jsx(ZoomIn, { className: "w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" }) })
          ]
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-1 space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2", children: "Impact Score" }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-2", children: [
            /* @__PURE__ */ jsx(Target, { className: "w-4 h-4 text-blue-500" }),
            /* @__PURE__ */ jsxs("span", { className: "text-xl font-bold text-blue-600 dark:text-blue-400", children: [
              project.impactScore,
              "/20"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "w-full bg-gray-200 dark:bg-gray-700 h-1.5", children: /* @__PURE__ */ jsx("div", { className: "bg-blue-500 dark:bg-blue-400 h-full transition-all duration-1000", style: { width: `${project.impactScore / 20 * 100}%` } }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2", children: "Difficulty" }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-2", children: [
            /* @__PURE__ */ jsx(Zap, { className: "w-4 h-4 text-orange-500" }),
            /* @__PURE__ */ jsxs("span", { className: "text-xl font-bold text-orange-600 dark:text-orange-400", children: [
              project.difficulty,
              "/5"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: [...Array(5)].map((_, i) => /* @__PURE__ */ jsx("div", { className: `flex-1 h-1.5 ${i < project.difficulty ? "bg-orange-500 dark:bg-orange-400" : "bg-gray-200 dark:bg-gray-700"}` }, i)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2", children: "Timeline" }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-1", children: [
            /* @__PURE__ */ jsx(Clock, { className: "w-4 h-4 text-green-500" }),
            /* @__PURE__ */ jsx("span", { className: "font-semibold text-gray-900 dark:text-gray-100", children: duration })
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500", children: [
            project.createdAt,
            " → ",
            project.completedAt || "Ongoing"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1", children: "Category" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm font-bold text-gray-900 dark:text-gray-100 capitalize", children: catInfo?.label || project.category })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1", children: "Status" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm font-bold text-green-600 dark:text-green-400", children: project.completedAt ? "Completed" : "In Progress" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1", children: "Type" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm font-bold text-gray-900 dark:text-gray-100", children: typeInfo?.label || project.projectType })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1", children: "Impact" }),
            /* @__PURE__ */ jsxs("p", { className: "text-sm font-bold text-themeRed", children: [
              project.impactScore,
              "/20"
            ] })
          ] })
        ] })
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsx("div", { className: "px-4 sm:px-6", children: /* @__PURE__ */ jsx("div", { className: "max-w-6xl mx-auto mb-12", children: /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-gray-900 dark:text-gray-100 mb-4", children: "About This Project" }),
        /* @__PURE__ */ jsx("div", { className: "text-gray-700 dark:text-gray-400 leading-relaxed prose dark:prose-invert max-w-none", children: /* @__PURE__ */ jsx(
          ReactMarkdown,
          {
            remarkPlugins: [remarkGfm, remarkMath],
            rehypePlugins: [rehypeKatex],
            components: markdownComponents,
            children: project.description
          }
        ) }),
        /* @__PURE__ */ jsxs("p", { className: "text-xs text-gray-500 mt-3", children: [
          readingTime,
          " min read"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-gray-900 dark:text-gray-100 mb-4", children: "Technologies" }),
        /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: project.tags.map((tag) => /* @__PURE__ */ jsx(
          "span",
          {
            className: "px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-blue-900 dark:text-blue-300",
            children: tag
          },
          tag
        )) })
      ] })
    ] }) }) }),
    images.length > 0 && /* @__PURE__ */ jsx("div", { className: "px-4 sm:px-6 py-8 border-t border-gray-200 dark:border-gray-700", children: /* @__PURE__ */ jsxs("div", { className: "max-w-6xl mx-auto", children: [
      /* @__PURE__ */ jsxs("h2", { className: "text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Image, { className: "w-6 h-6 text-themeRed" }),
        "Gallery"
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4", children: images.map((img, idx) => /* @__PURE__ */ jsx(
        "div",
        {
          className: "aspect-video bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden cursor-pointer group",
          onClick: () => setLightboxIndex(idx + 1),
          children: /* @__PURE__ */ jsx(
            "img",
            {
              src: img,
              alt: `${project.title} ${idx + 1}`,
              className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-300",
              loading: "lazy"
            }
          )
        },
        idx
      )) })
    ] }) }),
    lightboxIndex !== null && allImages.length > 0 && /* @__PURE__ */ jsxs(
      "div",
      {
        className: "fixed inset-0 z-50 bg-black/90 flex items-center justify-center",
        onClick: () => setLightboxIndex(null),
        children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setLightboxIndex(null),
              "aria-label": "Close lightbox",
              className: "absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10",
              children: /* @__PURE__ */ jsx(X, { className: "w-6 h-6" })
            }
          ),
          allImages.length > 1 && /* @__PURE__ */ jsx(
            "button",
            {
              onClick: (e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex - 1 + allImages.length) % allImages.length);
              },
              "aria-label": "Previous image",
              className: "absolute left-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10",
              children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-6 h-6" })
            }
          ),
          /* @__PURE__ */ jsx(
            "img",
            {
              src: allImages[lightboxIndex],
              alt: `${project.title} ${lightboxIndex + 1}`,
              className: "max-w-[90vw] max-h-[90vh] object-contain cursor-zoom-out",
              onClick: (e) => e.stopPropagation()
            }
          ),
          allImages.length > 1 && /* @__PURE__ */ jsx(
            "button",
            {
              onClick: (e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % allImages.length);
              },
              "aria-label": "Next image",
              className: "absolute right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10",
              children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-6 h-6" })
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium", children: [
            lightboxIndex + 1,
            " / ",
            allImages.length
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "px-4 sm:px-6 py-12 border-t border-gray-200 dark:border-gray-700", onClick: scrollToTop, children: /* @__PURE__ */ jsx("div", { className: "max-w-6xl mx-auto", children: /* @__PURE__ */ jsx(
      SimilarProjects,
      {
        currentProject: project,
        allProjects,
        onProjectSelect
      }
    ) }) }),
    /* @__PURE__ */ jsx("div", { className: "px-4 sm:px-6", children: /* @__PURE__ */ jsx("div", { className: "max-w-6xl mx-auto", children: /* @__PURE__ */ jsx(
      "button",
      {
        onClick: onBack,
        className: "px-6 py-3 bg-white dark:bg-gray-800 border-2 border-themeRed text-themeRed font-semibold hover:bg-themeRed/5 transition-colors duration-500",
        children: "← Back to Projects"
      }
    ) }) })
  ] });
};
const AdminPage = lazy(() => import("./AdminPage.js"));
const PageLoader = () => /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-[60vh]", children: /* @__PURE__ */ jsx("div", { className: "w-6 h-6 border-2 border-themeRed/30 border-t-themeRed rounded-full animate-spin" }) });
const ClientOnly = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted ? /* @__PURE__ */ jsx(Fragment, { children }) : null;
};
const SeoManager = () => {
  const location = useLocation();
  const { data } = useAppData();
  const isAdmin = location.pathname === "/admin" || location.pathname.startsWith("/admin/");
  const meta = useMemo(
    () => isAdmin ? null : resolveSeo(location.pathname, data),
    [isAdmin, location.pathname, data]
  );
  useSeo(meta);
  return null;
};
const ProjectDetailRoute = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  if (!slug) return /* @__PURE__ */ jsx(Navigate, { to: "/projects", replace: true });
  return /* @__PURE__ */ jsx(
    ProjectDetail,
    {
      slug,
      onBack: () => navigate("/projects"),
      onProjectSelect: (s) => navigate(`/projects/${s}`)
    }
  );
};
const BlogDetailRoute = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  if (!slug) return /* @__PURE__ */ jsx(Navigate, { to: "/blog", replace: true });
  return /* @__PURE__ */ jsx(BlogDetail, { slug, onBack: () => navigate("/blog") });
};
const HomePage = () => /* @__PURE__ */ jsxs(Fragment, { children: [
  /* @__PURE__ */ jsx(Hero, {}),
  /* @__PURE__ */ jsx(Skills, {}),
  /* @__PURE__ */ jsx(ExperienceTabs, {}),
  /* @__PURE__ */ jsx(Projects, {}),
  /* @__PURE__ */ jsx(Services, {}),
  /* @__PURE__ */ jsx(Blog, {}),
  /* @__PURE__ */ jsx(Contact, {})
] });
const PublicLayout = () => /* @__PURE__ */ jsxs(Fragment, { children: [
  /* @__PURE__ */ jsx(Header, {}),
  /* @__PURE__ */ jsx(SideElements, {}),
  /* @__PURE__ */ jsx("main", { children: /* @__PURE__ */ jsx(Outlet, {}) })
] });
const App = ({ initialData }) => {
  return /* @__PURE__ */ jsx(AppDataProvider, { initialData, children: /* @__PURE__ */ jsxs(DarkModeProvider, { children: [
    /* @__PURE__ */ jsx(SeoManager, {}),
    /* @__PURE__ */ jsxs("div", { className: "bg-themeLight min-h-screen font-sans text-themeDark selection:bg-themeRed/30 selection:text-themeDark dark:bg-themeDark dark:text-themeLight", children: [
      /* @__PURE__ */ jsx(Preloader, {}),
      /* @__PURE__ */ jsx(CustomCursor, {}),
      /* @__PURE__ */ jsxs(Routes, { children: [
        /* @__PURE__ */ jsx(Route, { path: "/admin", element: /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx(PageLoader, {}), children: /* @__PURE__ */ jsx(AdminPage, {}) }) }),
        /* @__PURE__ */ jsxs(Route, { element: /* @__PURE__ */ jsx(PublicLayout, {}), children: [
          /* @__PURE__ */ jsx(Route, { path: "/", element: /* @__PURE__ */ jsx(HomePage, {}) }),
          /* @__PURE__ */ jsx(Route, { path: "/projects", element: /* @__PURE__ */ jsx(ProjectsPage, {}) }),
          /* @__PURE__ */ jsx(Route, { path: "/projects/:slug", element: /* @__PURE__ */ jsx(ProjectDetailRoute, {}) }),
          /* @__PURE__ */ jsx(Route, { path: "/blog", element: /* @__PURE__ */ jsx(BlogPage, {}) }),
          /* @__PURE__ */ jsx(Route, { path: "/blog/:slug", element: /* @__PURE__ */ jsx(BlogDetailRoute, {}) }),
          /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(Navigate, { to: "/", replace: true }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-themeLight z-[100] pointer-events-none opacity-0 transition-opacity duration-1000 dark:bg-themeDark", id: "loader" }),
      /* @__PURE__ */ jsxs(ClientOnly, { children: [
        /* @__PURE__ */ jsx(Analytics, {}),
        /* @__PURE__ */ jsx(SpeedInsights, {})
      ] })
    ] })
  ] }) });
};
function render(url, data) {
  const html = renderToString(
    /* @__PURE__ */ jsx(React.StrictMode, { children: /* @__PURE__ */ jsx(StaticRouter, { location: url, children: /* @__PURE__ */ jsx(App, { initialData: data }) }) })
  );
  const meta = resolveSeo(url, data);
  return { html, head: renderHeadTags(meta) };
}
export {
  API_BASE_URL as A,
  deleteBlog as B,
  deleteProject as C,
  FALLBACK_SKILLS as F,
  ICONIFY_COLLECTIONS as I,
  JOURNEY_FALLBACK as J,
  PROFICIENCY_LEVELS as P,
  SKILL_CATEGORIES as S,
  getProjectImageFolders as a,
  getProjectFolderImages as b,
  getAllSkills as c,
  getAutoIcon as d,
  resolveSkillIcon as e,
  replaceSkills as f,
  getCategoryMeta as g,
  deleteSkill as h,
  createSkill as i,
  buildIconifyUrl as j,
  uploadSkillIcon as k,
  getJourney as l,
  replaceJourneyType as m,
  deleteJourneyItem as n,
  updateJourneyItem as o,
  createJourneyItem as p,
  uploadCertificationImage as q,
  requestJson as r,
  render,
  getAllProjects as s,
  getAllBlogs as t,
  updateSkill as u,
  dateScore as v,
  createProject as w,
  updateProject as x,
  createBlog as y,
  updateBlog as z
};
