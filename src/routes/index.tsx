import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SiteNav, SiteFooter } from "@/components/SiteChrome";
import { Whisper, WhisperLight } from "@/components/Whisper";
import { BotanicalMark } from "@/components/BotanicalMark";
import { photos, categories, photosByCategory } from "@/lib/photos";
import { journal } from "@/lib/journal";
import { imgSrc, imgProps, imgSrcSet } from "@/lib/img";
const portoStreet = imgSrc("porto-street");
const sunsetBeach = imgSrc("sunset-beach");
const river = imgSrc("river");
const villageAlley = imgSrc("village-alley");
const coimbraSkyline = imgSrc("coimbra-skyline");
const waterSplash = imgSrc("water-splash");
const arcoCoimbra = imgSrc("arco-coimbra");
const retratoSol = imgSrc("retrato-sol");
const ribeiroMusgo = imgSrc("ribeiro-musgo");
const risottoCourgette = imgSrc("risotto-courgette");
const portoRibeira = imgSrc("porto-ribeira");
const farolPeniche = imgSrc("farol-peniche");
const retratoEsplanada = imgSrc("retrato-esplanada");
const cafeMatcha = imgSrc("cafe-matcha");
const mondegoFigura = imgSrc("mondego-figura");

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rosmaninho Fotografia — Arquivo lento de imagens" },
      { name: "description", content: "Fotografia de autor: séries urbanas, natureza, retratos e iguarias. Por Luísa Rosmaninho, Coimbra." },
      { property: "og:title", content: "Rosmaninho Fotografia — O mundo por dentro da lente." },
      { property: "og:description", content: "Arquivo lento de imagens — urbanas, natureza, retratos e iguarias. Por Luísa Rosmaninho, Coimbra." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://rosmaninhofotografia.pt" },
      { property: "og:image", content: "https://rosmaninhofotografia.pt/img/og-cover.jpg" },
      { property: "og:image:alt", content: "Rosmaninho Fotografia — arquivo de instantes — imagens por Luísa Rosmaninho" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://rosmaninhofotografia.pt/img/og-cover.jpg" },
    ],
    links: [
      { rel: "canonical", href: "https://rosmaninhofotografia.pt/" },
      // Preload da variante certa do hero (a mesma que o srcset escolhe)
      { rel: "preload", as: "image", href: portoStreet, imageSrcSet: imgSrcSet(portoStreet), imageSizes: "100vw", fetchPriority: "high" },
    ],
  }),
  loader: async () => {
    const { getNesteMomento, MOMENTO_DEFAULT } = await import("@/lib/momento-fns");
    const { getHomepageTexts, HOMEPAGE_DEFAULTS } = await import("@/lib/content-fns");
    // .catch() ensures SSR never hangs if the DB is slow/unavailable on cold start
    const [momento, homepageTexts] = await Promise.all([
      getNesteMomento().catch(() => MOMENTO_DEFAULT),
      getHomepageTexts().catch(() => HOMEPAGE_DEFAULTS),
    ]);
    return { momento, homepageTexts };
  },
  component: HomePage,
});

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: "easeOut" } },
};

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─────────────────────────────────────────────
   Sala de revelação — torch effect
   ───────────────────────────────────────────── */
const darkroomPool: { src: string; caption: string; location: string }[] = [
  { src: mondegoFigura,    caption: "Uma pedra para ficar",                      location: "Natureza"   },
  { src: portoRibeira,     caption: "Viver com o rio à porta",          location: "Urbanas" },
  { src: farolPeniche,     caption: "Vigiar sem sair do sítio",                  location: "Urbanas" },
  { src: arcoCoimbra,      caption: "Passar sem pedir licença",              location: "Urbanas" },
  { src: retratoSol,       caption: "A meio de uma frase",                      location: "Retrato · exterior"   },
  { src: ribeiroMusgo,     caption: "O que existe só para quem se agacha",       location: "Ribeiro · interior"   },
  { src: retratoEsplanada, caption: "Sem ter de estar em lado nenhum",            location: "Esplanada · verão"    },
  { src: coimbraSkyline,   caption: "Mais céu do que cidade",                    location: "Urbanas"   },
];

function DarkroomReveal({ hint, subhint, images }: { hint: string; subhint: string; images?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pool = darkroomPool.map((p, i) => ({ ...p, src: images?.[i] || p.src }));
  const [photo, setPhoto] = useState(pool[0]);
  useEffect(() => {
    setPhoto(pool[Math.floor(Math.random() * pool.length)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [pos, setPos] = useState({ x: -999, y: -999 });
  const [active, setActive] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const radius = 200;

  // Throttle position updates to one per animation frame to avoid
  // flooding React state on rapid mouse/touch move events.
  function updatePos(x: number, y: number) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = x - rect.left;
    const ny = y - rect.top;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setPos({ x: nx, y: ny });
      rafRef.current = null;
    });
  }

  function handleMouseMove(e: React.MouseEvent) { updatePos(e.clientX, e.clientY); }
  function handleTouchMove(e: React.TouchEvent) {
    // Sem preventDefault: o dedo revela a fotografia mas a página
    // continua a rolar na vertical (touch-action: pan-y em baixo).
    const t = e.touches[0];
    updatePos(t.clientX, t.clientY);
  }

  // Cancel any pending rAF on unmount to avoid stale state updates
  useEffect(() => {
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, []);

  useEffect(() => {
    if (active) {
      const timer = setTimeout(() => setRevealed(true), 2400);
      return () => clearTimeout(timer);
    }
  }, [active]);

  const mask = active
    ? `radial-gradient(circle ${radius}px at ${pos.x}px ${pos.y}px, transparent 0%, transparent 38%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.97) 100%)`
    : "rgba(0,0,0,0.97)";

  return (
    <section className="relative w-full overflow-hidden select-none" style={{ height: "85vh", minHeight: 480 }}>
      {/* Photo layer — lazy: this section is well below the fold */}
      <img
        {...imgProps(photo.src, "100vw", 1600)}
        alt={photo.caption}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
      {/* Safelight tint — amber warm, visible only through the torch */}
      <div className="absolute inset-0 bg-[#3a1800]/40 mix-blend-multiply pointer-events-none" />

      {/* Dark overlay with torch hole */}
      <div
        ref={ref}
        className="absolute inset-0 transition-[background] duration-75"
        style={{ background: mask, cursor: active ? "none" : "default", touchAction: "pan-y" }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={() => { setActive(false); setPos({ x: -999, y: -999 }); }}
        onTouchMove={handleTouchMove}
        onTouchStart={(e) => { setActive(true); const t = e.touches[0]; updatePos(t.clientX, t.clientY); }}
        onTouchEnd={() => { setActive(false); setPos({ x: -999, y: -999 }); }}
        tabIndex={0}
        role="img"
        aria-label={`Sala de revelação: ${photo.caption}. Foca para revelar a fotografia.`}
        onFocus={() => {
          setActive(true);
          const rect = ref.current?.getBoundingClientRect();
          if (rect) setPos({ x: rect.width / 2, y: rect.height / 2 });
        }}
        onBlur={() => { setActive(false); setPos({ x: -999, y: -999 }); }}
      />

      {/* Custom torch cursor dot */}
      {active && (
        <div
          className="absolute pointer-events-none z-10 mix-blend-screen"
          style={{
            left: pos.x,
            top: pos.y,
            transform: "translate(-50%, -50%)",
            width: radius * 2,
            height: radius * 2,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,210,140,0.08) 0%, transparent 70%)",
          }}
        />
      )}

      {/* Hint text — fades once active */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20 transition-opacity duration-1000"
        style={{ opacity: active ? 0 : 1 }}
      >
        <motion.div
          className="mb-5"
          animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.94, 1, 0.94] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          suppressHydrationWarning
        >
          <BotanicalMark size={15} className="text-copper" />
        </motion.div>
        <p className="font-mono-label text-white/40 text-[10px] uppercase tracking-[0.55em] mb-4">
          § — Sala de revelação
        </p>
        <p className="font-display text-cream/50 text-2xl md:text-3xl">
          {hint}
        </p>
        <p className="font-mono-label text-white/35 text-[9px] uppercase tracking-[0.4em] mt-4">
          {subhint}
        </p>
      </div>

      {/* Caption revealed after exploring */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 10 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="absolute bottom-8 left-8 md:left-12 pointer-events-none z-20"
        suppressHydrationWarning
      >
        <p className="font-mono-label text-copper/90 text-[9px] uppercase tracking-[0.4em] mb-1">{photo.location}</p>
        <p className="font-display text-cream/80 text-xl md:text-2xl">{photo.caption}</p>
      </motion.div>
    </section>
  );
}


const filmFrames = [
  { src: arcoCoimbra,       n: "01A", title: "Passar sem pedir licença",              cat: "Urbanas"   },
  { src: retratoSol,        n: "02A", title: "A meio de uma frase",           cat: "Retratos"  },
  { src: ribeiroMusgo,      n: "03A", title: "O que existe só para quem se agacha",  cat: "Natureza"  },
  { src: risottoCourgette,  n: "04A", title: "Parar, respirar, continuar",                cat: "Iguarias"  },
  { src: portoRibeira,      n: "05A", title: "Viver com o rio à porta",                       cat: "Urbanas"   },
  { src: farolPeniche,      n: "06A", title: "Vigiar sem sair do sítio",                            cat: "Urbanas"   },
  { src: retratoEsplanada,  n: "07A", title: "Sem ter de estar em lado nenhum",       cat: "Retratos"  },
  { src: cafeMatcha,        n: "08A", title: "Antes de alguém tocar",             cat: "Iguarias"  },
];

function SprocketColumn() {
  return (
    <div className="flex flex-col justify-around py-3 px-2 shrink-0">
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className="w-3 h-4 rounded-[2px] bg-black border border-white/8"
        />
      ))}
    </div>
  );
}

function FilmLightbox({ index, frames, onClose, onPrev, onNext }: {
  index: number;
  frames: typeof filmFrames;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const frame = frames[index];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/98 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-4 px-1">
        <span className="font-mono-label text-white/25 text-[9px] uppercase tracking-[0.45em]">
          Rosmaninho · {frame.cat}
        </span>
        <button
          onClick={onClose}
          className="font-mono-label text-white/30 hover:text-white text-[9px] uppercase tracking-[0.4em] transition-colors"
        >
          ESC · Fechar
        </button>
      </div>

      {/* Film negative frame */}
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.97 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-4xl bg-[#0a0a09] relative"
        style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.06), 0 32px 80px rgba(0,0,0,0.9)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top acetate strip */}
        <div className="flex items-center bg-[#111110] border-b border-white/5 px-0 py-1.5">
          <div className="flex gap-[10px] px-3 w-full overflow-hidden">
            {Array.from({ length: 30 }).map((_, i) => (
              <div key={i} className="shrink-0 w-4 h-3 rounded-[2px] bg-black border border-white/8" />
            ))}
          </div>
        </div>

        {/* Middle: sprockets + image */}
        <div className="flex items-stretch bg-[#0e0e0d]">
          {/* Left sprocket rail */}
          <div className="bg-[#111110] border-r border-white/5">
            <SprocketColumn />
          </div>

          {/* Image area */}
          <div className="flex-1 p-3 md:p-4">
            <div className="relative overflow-hidden" style={{ maxHeight: "62vh" }}>
              <img
                {...imgProps(frame.src, "(max-width: 896px) 100vw, 896px", 1600)}
                alt={frame.title}
                className="w-full h-full object-contain"
                style={{ maxHeight: "62vh", display: "block" }}
                decoding="async"
              />
              {/* Very subtle vignette */}
              <div className="absolute inset-0 pointer-events-none"
                style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.4)" }} />
            </div>
          </div>

          {/* Right sprocket rail */}
          <div className="bg-[#111110] border-l border-white/5">
            <SprocketColumn />
          </div>
        </div>

        {/* Bottom acetate strip — frame number + data */}
        <div className="flex items-center justify-between bg-[#111110] border-t border-white/5 px-4 py-2">
          <div className="flex items-center gap-4">
            <span className="font-mono-label text-copper/50 text-[9px] tracking-[0.4em]">{frame.n}</span>
            <span className="font-mono-label text-white/15 text-[9px]">·</span>
            <span className="font-mono-label text-white/20 text-[9px] uppercase tracking-[0.3em]">35 mm · ISO 400</span>
          </div>
          <div className="flex gap-[10px] overflow-hidden">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="shrink-0 w-4 h-3 rounded-[2px] bg-black border border-white/8" />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Caption + navigation */}
      <div className="w-full max-w-4xl flex items-end justify-between mt-5 px-1">
        <div>
          <p className="font-display text-cream text-lg md:text-2xl leading-tight">{frame.title}</p>
          <p className="font-mono-label text-white/25 text-[9px] uppercase tracking-[0.35em] mt-1">
            {index + 1} / {frames.length}
          </p>
        </div>
        <div className="flex items-center gap-8">
          <button
            onClick={onPrev}
            className="font-mono-label text-white/30 hover:text-copper text-[10px] uppercase tracking-[0.3em] transition-colors duration-300"
          >
            ← Anterior
          </button>
          <button
            onClick={onNext}
            className="font-mono-label text-white/30 hover:text-copper text-[10px] uppercase tracking-[0.3em] transition-colors duration-300"
          >
            Seguinte →
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function HomePage() {
  const { momento, homepageTexts } = Route.useLoaderData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const frames = filmFrames.map((f, i) => ({ ...f, src: homepageTexts.filmFramesImages?.[i] || f.src }));

  function openLightbox(i: number) { setLightboxIndex(i); }
  function closeLightbox() { setLightboxIndex(null); }
  function prevFrame() { setLightboxIndex((i) => i === null ? null : (i - 1 + frames.length) % frames.length); }
  function nextFrame() { setLightboxIndex((i) => i === null ? null : (i + 1) % frames.length); }

  const latestEntry = [...journal].sort((a, b) => b.date.localeCompare(a.date))[0];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <SiteNav variant="overlay" />

      {/* ============ HERO — editorial, oversized ============ */}
      <section className="relative min-h-screen w-full overflow-hidden bg-foreground">
        <motion.img
          {...imgProps(homepageTexts.heroImage || portoStreet, "100vw", 1600)}
          alt="Rua antiga ao amanhecer: cadeiras de esplanada ainda encostadas, candeeiros acesos e a rua vazia a perder-se na primeira luz"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          transition={{ duration: 3.4, ease: "easeOut" }}
          fetchPriority="high"
          suppressHydrationWarning
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/85" />

        {/* Metadata superior */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="absolute top-24 inset-x-0 px-6 md:px-12 flex justify-between text-cream/85 text-[10px] tracking-[0.4em] uppercase"
          suppressHydrationWarning
        >
          <span>{homepageTexts.heroVolumeLabel}</span>
          <span className="hidden md:inline">{homepageTexts.heroCoordinatesLabel}</span>
          <span>{homepageTexts.heroYearLabel}</span>
        </motion.div>

        {/* Headline */}
        <div className="relative min-h-screen flex flex-col justify-end pb-24 md:pb-28 px-6 md:px-12">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.4 }}
            className="font-mono-label text-copper mb-6"
            suppressHydrationWarning
          >
            {homepageTexts.heroTagline}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 1.6, ease: "easeOut" }}
            className="font-display text-cream text-[64px] leading-[0.95] md:text-[140px] lg:text-[180px] max-w-6xl tracking-tight"
            suppressHydrationWarning
          >
            {homepageTexts.heroHeadlinePart1}<br />
            <span className="font-italic-serif text-copper">{homepageTexts.heroHeadlineItalicWord}</span>{homepageTexts.heroHeadlinePart2}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 2.1 }}
            className="mt-12 flex flex-col md:flex-row md:items-end md:justify-between gap-8"
            suppressHydrationWarning
          >
            <p className="max-w-md text-cream/90 text-base leading-relaxed">
              {homepageTexts.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/portfolio" className="btn-copper">{homepageTexts.heroCta1}</Link>
              <Link to="/diario" className="btn-ghost-light">{homepageTexts.heroCta2}</Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.6, duration: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-cream/70 text-[10px] uppercase tracking-[0.5em]"
          suppressHydrationWarning
        >
          {homepageTexts.heroScrollHint}
        </motion.div>
      </section>

      {/* ============ MANIFESTO breve ============ */}
      <Section className="px-6 md:px-12 py-20 md:py-40 bg-background">
        <div className="max-w-5xl mx-auto relative">
          <p className="font-mono-label text-copper mb-8">§ 01 — Manifesto</p>
          <p className="font-display text-3xl md:text-5xl lg:text-6xl leading-[1.08] tracking-tight">
            {homepageTexts.manifestoText}
          </p>
          <div className="mt-12 flex justify-between items-end">
            <Whisper text={homepageTexts.archiveWhisper} delay={1.4} />
            <Whisper text={homepageTexts.coordinatesWhisper} delay={2} />
          </div>
        </div>
      </Section>

      {/* ============ AUTORA — 7/5 asymmetric ============ */}
      <Section className="px-6 md:px-12 py-20 md:py-40 bg-cream">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-end">
          <div className="md:col-span-5 order-2 md:order-1">
            <p className="font-mono-label text-copper mb-6">§ 02 — Autora</p>
            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl leading-[0.98]">
              {homepageTexts.autoraTituloLine1}<br />
              <span className="font-italic-serif text-copper">{homepageTexts.autoraTituloItalic}</span><br />
              {homepageTexts.autoraTituloLine2}
            </h2>
            <div className="mt-10 space-y-5 text-foreground/75 max-w-md leading-relaxed">
              <p>{homepageTexts.autoraP1}</p>
              <p>{homepageTexts.autoraP2}</p>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-foreground/15 pt-8 max-w-md">
              {[
                { n: "04", l: "Séries" },
                { n: photos.length.toString().padStart(2, "0"), l: "Imagens" },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-5xl md:text-6xl text-copper">{s.n}</p>
                  <p className="font-mono-label mt-2">{s.l}</p>
                </div>
              ))}
            </div>

            <Link to="/sobre" className="mt-12 inline-block text-[11px] uppercase tracking-[0.32em] border-b border-foreground pb-1 hover:text-copper hover:border-copper transition-colors">
              {homepageTexts.autoraLink}
            </Link>
            <Whisper text={homepageTexts.autoraWhisper} delay={1.8} className="mt-8" />
          </div>

          <div className="md:col-span-7 order-1 md:order-2 relative">
            <div className="hover-zoom warm-tone aspect-[4/5] relative">
              <img {...imgProps(homepageTexts.autoraImage || villageAlley, "(min-width: 768px) 58vw, 100vw")} alt="Luísa Rosmaninho" className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
            </div>
          </div>
        </div>
      </Section>

      {/* ============ FRAGMENTOS — editorial series blocks ============ */}
      <Section className="px-6 md:px-12 pt-20 md:pt-40 pb-0">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
            <div>
              <p className="font-mono-label text-copper mb-6">§ 03 — Fragmentos</p>
              <h2 className="font-display text-5xl md:text-7xl leading-[0.98]">
                {homepageTexts.fragmentosTituloLine1}<br /><span className="font-italic-serif text-copper">{homepageTexts.fragmentosTituloItalic}</span>.
              </h2>
            </div>
            <div className="flex flex-col gap-4 md:items-end">
              <p className="max-w-sm text-foreground/70 text-sm leading-relaxed">
                {homepageTexts.fragmentosSubtitulo}
              </p>
              <Link to="/portfolio" className="font-mono-label text-[10px] uppercase tracking-[0.38em] text-foreground/40 hover:text-copper transition-colors duration-300">
                {homepageTexts.fragmentosLink}
              </Link>
            </div>
          </div>
        </div>
      </Section>

      <section className="pb-0">
        {categories.map((c, i) => {
          const isEven = i % 2 === 0;
          const coverPhoto = photosByCategory(c.slug)[0];
          return (
            <motion.div
              key={c.slug}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
              className="border-t border-foreground/12"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2">
                <Link
                  to="/portfolio/$category"
                  params={{ category: c.slug }}
                  className={`block relative overflow-hidden group ${isEven ? "lg:order-1" : "lg:order-2"}`}
                >
                  <div className="aspect-[4/3] lg:aspect-auto lg:h-full relative min-h-[340px]">
                    {coverPhoto && (
                      <img
                        {...imgProps(coverPhoto.src, "(min-width: 1024px) 50vw, 100vw")}
                        alt={c.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1800ms] ease-out group-hover:scale-[1.04]"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/12 transition-colors duration-700" />
                    <div className="absolute top-5 left-5">
                      <span className="font-mono-label text-cream/50 text-[9px] uppercase tracking-[0.42em]">
                        0{i + 1} · {photosByCategory(c.slug).length} fotografias
                      </span>
                    </div>
                  </div>
                </Link>
                <div
                  className={`flex flex-col justify-center px-8 md:px-12 lg:px-14 py-14 lg:py-16 ${isEven ? "lg:order-2" : "lg:order-1"}`}
                >
                  <h3 className="font-display text-[clamp(3rem,6vw,5rem)] leading-[0.9] tracking-tight">
                    {c.title}<span className="font-italic-serif text-copper">.</span>
                  </h3>
                  <p className="mt-6 text-foreground/55 leading-relaxed text-base font-italic-serif italic max-w-sm">
                    {c.excerpt}
                  </p>
                  <Link
                    to="/portfolio/$category"
                    params={{ category: c.slug }}
                    className="mt-10 self-start inline-flex items-center gap-4 group/link"
                  >
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.38em] text-foreground group-hover/link:text-copper transition-colors duration-300">
                      Abrir coleção
                    </span>
                    <span className="block w-7 h-px bg-foreground/40 group-hover/link:bg-copper group-hover/link:w-12 transition-all duration-500" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* ============ FRAGMENTO ============ */}
      <Section className="px-6 md:px-12 py-16 md:py-32 bg-background">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-italic-serif text-2xl md:text-3xl text-foreground/55 leading-[1.6]">
            «{homepageTexts.citacao}»
          </p>
          <Whisper text={homepageTexts.citacaoWhisper} delay={1.6} className="mt-8 justify-center" />
          <p className="flex items-center justify-center gap-2.5 font-mono-label text-[9px] text-foreground/35 mt-10 lowercase tracking-[0.3em]">
            <BotanicalMark size={11} className="text-foreground/60" />
            {homepageTexts.citacaoFootnote}
            <BotanicalMark size={11} className="text-foreground/60" />
          </p>
        </div>
      </Section>

      {/* ============ CONTACTOS — film strip ============ */}
      <section className="mt-14 md:mt-28 py-14 md:py-28 bg-[#0e0e0d] overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="px-6 md:px-12 mb-10 flex items-end justify-between max-w-7xl mx-auto"
        >
          <div>
            <p className="font-mono-label text-copper/70 mb-3 uppercase tracking-[0.38em]">§ — Contactos</p>
            <h2 className="font-display text-3xl md:text-5xl text-cream leading-[0.98]">
              {homepageTexts.contactosTituloLine1}<br />
              <span className="font-italic-serif text-copper">{homepageTexts.contactosTituloItalic}</span>.
            </h2>
          </div>
          <p className="hidden md:block font-mono-label text-cream/25 text-[10px] uppercase tracking-[0.3em] max-w-[180px] text-right leading-relaxed" style={{ whiteSpace: "pre-line" }}>
            {homepageTexts.contactosSubtexto}
          </p>
        </motion.div>

        {/* Sprocket rail top */}
        <div className="relative w-full">
          <div className="absolute top-0 left-0 right-0 h-8 bg-[#0e0e0d] flex items-center z-10">
            <div className="flex gap-[18px] px-3 w-full">
              {Array.from({ length: 40 }).map((_, i) => (
                <div key={i} className="shrink-0 w-5 h-4 rounded-[3px] border border-white/10 bg-[#1a1a18]" />
              ))}
            </div>
          </div>

          {/* Strip */}
          <motion.div
            initial={{ x: 60, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="flex gap-2 px-3 overflow-x-auto scrollbar-none pt-9 pb-9"
            style={{ scrollbarWidth: "none" }}
          >
            {frames.map((frame, i) => (
              <button
                key={i}
                onClick={() => openLightbox(i)}
                className="shrink-0 group relative text-left cursor-pointer"
                style={{ width: 220 }}
              >
                <div className="relative overflow-hidden" style={{ height: 300 }}>
                  <img
                    {...imgProps(frame.src, "220px", 400)}
                    alt={frame.title}
                    className="w-full h-full object-cover grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <p className="absolute bottom-3 inset-x-3 font-display text-cream text-sm leading-tight opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    {frame.title}
                  </p>
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/0 group-hover:ring-copper/40 transition-all duration-500" />
                </div>
                <div className="flex items-center justify-between mt-2 px-1">
                  <span className="font-mono-label text-white/20 text-[9px] tracking-[0.3em] group-hover:text-copper/50 transition-colors">{frame.n}</span>
                  <span className="font-mono-label text-white/15 text-[9px] group-hover:text-copper/40 transition-colors">↗</span>
                </div>
              </button>
            ))}
          </motion.div>

          {/* Sprocket rail bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#0e0e0d] flex items-center z-10">
            <div className="flex gap-[18px] px-3 w-full">
              {Array.from({ length: 40 }).map((_, i) => (
                <div key={i} className="shrink-0 w-5 h-4 rounded-[3px] border border-white/10 bg-[#1a1a18]" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ SALA DE REVELAÇÃO ============ */}
      <DarkroomReveal hint={homepageTexts.salaHint} subhint={homepageTexts.salaSubhint} images={homepageTexts.darkroomImages} />

      {/* ============ DIÁRIO — última entrada em destaque ============ */}
      <Section className="px-6 md:px-12 py-20 md:py-40 bg-foreground text-cream">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7 hover-zoom warm-tone aspect-[4/3] relative">
            <img {...imgProps(latestEntry.photoSrc, "(min-width: 768px) 58vw, 100vw")} alt={latestEntry.photoTitle} className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
          </div>
          <div className="md:col-span-5">
            <p className="font-mono-label text-copper mb-6">§ 04 — Diário · última entrada</p>
            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl text-cream leading-[0.98]">
              {latestEntry.title}
            </h2>
            <p className="mt-8 text-cream/70 leading-relaxed">
              {latestEntry.excerpt}
            </p>
            <div className="mt-12 flex flex-col sm:flex-row gap-4">
              <Link to="/diario/$slug" params={{ slug: latestEntry.slug }} className="btn-copper">
                Ler entrada
              </Link>
              <Link to="/diario" className="inline-flex items-center gap-3 border border-cream/40 px-7 py-3.5 text-[11px] uppercase tracking-[0.32em] text-cream hover:bg-cream hover:text-foreground transition-all duration-500">
                Todas as entradas
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* ============ NESTE MOMENTO ============ */}
      <Section className="px-6 md:px-12 py-16 md:py-20 bg-background border-t border-foreground/8">
        <div className="max-w-5xl mx-auto">
          <p className="font-mono-label text-copper/60 mb-8 text-[9px] tracking-[0.45em] uppercase">neste momento</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-foreground/10">
            {[
              { label: "a ler", nota: momento.aLer },
              { label: "à escuta", nota: momento.aEscutar },
              { label: "a fotografar", nota: momento.aFotografar },
              { label: "a pensar em", nota: momento.aPensarEm },
            ].map((item) => (
              <div key={item.label} className="bg-background px-6 py-6">
                <p className="font-mono-label text-copper/40 text-[9px] tracking-[0.38em] uppercase mb-3">{item.label}</p>
                <p className="text-foreground/50 text-sm leading-relaxed">{item.nota}</p>
              </div>
            ))}
          </div>
          <p className="flex items-center justify-center gap-2.5 font-italic-serif text-sm text-foreground/45 mt-10 italic">
            <BotanicalMark size={12} className="text-foreground/65" />
            alguns arquivos só se revelam a quem sabe o nome certo.
            <BotanicalMark size={12} className="text-foreground/65" />
          </p>
        </div>
      </Section>

      {/* ============ DIÁLOGO ============ */}
      <Section className="px-6 md:px-12 py-24 md:py-44 bg-background">
        <div className="max-w-4xl mx-auto text-center relative">
          <Whisper text={homepageTexts.dialogoWhisper} delay={1.6} className="mb-12" />
          <p className="font-mono-label text-copper mb-6">§ 05 — Diálogo</p>
          <h2 className="font-display text-5xl md:text-7xl leading-[0.98]">
            {homepageTexts.dialogoTituloAntes} <span className="font-italic-serif text-copper">{homepageTexts.dialogoTituloItalic}</span>,<br />{homepageTexts.dialogoTituloDepois}
          </h2>
          <p className="mt-10 text-foreground/70 max-w-xl mx-auto leading-relaxed">
            {homepageTexts.dialogoTexto}
          </p>
          <Link to="/contacto" className="mt-12 inline-block btn-copper">
            {homepageTexts.dialogoCta}
          </Link>
        </div>
      </Section>

      {/* ============ NOTA PESSOAL — sem número, sem botão ============ */}
      <Section className="px-6 md:px-12 py-24 md:py-48 bg-cream">
        <div className="max-w-3xl mx-auto text-center relative">
          <p className="font-italic-serif text-5xl md:text-6xl text-foreground/75 leading-[1.2]">
            «{homepageTexts.notaPessoalLinha1}
          </p>
          <p className="font-display text-2xl md:text-3xl text-foreground/50 mt-6 leading-relaxed">
            {homepageTexts.notaPessoalLinha2}»
          </p>
          <p className="font-mono-label text-foreground/30 mt-12 uppercase tracking-[0.4em]">{homepageTexts.notaPessoalAutor}</p>
          <p className="flex items-center justify-center gap-2.5 font-italic-serif text-sm text-foreground/50 mt-10 italic">
            <BotanicalMark size={12} className="text-foreground/65" />
            {homepageTexts.notaPessoalWhisper}
            <BotanicalMark size={12} className="text-foreground/65" />
          </p>
        </div>
      </Section>

      <SiteFooter />

      <AnimatePresence>
        {lightboxIndex !== null && (
          <FilmLightbox
            index={lightboxIndex}
            frames={frames}
            onClose={closeLightbox}
            onPrev={prevFrame}
            onNext={nextFrame}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
