import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SiteNav, SiteFooter } from "@/components/SiteChrome";
import { getCategory, coverPhoto, categories as staticCategories, type CategorySlug, type Photo } from "@/lib/photos";
import { getPhotoConfig } from "@/lib/photo-config-fns";
import { getCategories, getPhotosWithMeta } from "@/lib/content-fns";
import { incrementVisit } from "@/lib/visits-fns";
import { imgProps } from "@/lib/img";

const BASE_URL = "https://rosmaninhofotografia.pt";

export const Route = createFileRoute("/portfolio/$category")({
  parseParams: (params) => ({ category: params.category as CategorySlug }),
  beforeLoad: ({ params }) => {
    if (!getCategory(params.category)) throw notFound();
  },
  loader: async ({ params }) => {
    const [config, allCategories, allPhotosRaw, visitResult] = await Promise.all([
      getPhotoConfig(),
      getCategories(),
      getPhotosWithMeta(),
      incrementVisit({ data: { slug: params.category } }),
    ]);
    const cat = allCategories.find((c) => c.slug === params.category) ?? allCategories[0];
    const catPhotos = allPhotosRaw.filter((p) => p.category === params.category);
    const ordered = config.order.length > 0
      ? [...catPhotos].sort((a, b) => {
          const ai = config.order.indexOf(a.id);
          const bi = config.order.indexOf(b.id);
          if (ai === -1 && bi === -1) return 0;
          if (ai === -1) return 1;
          if (bi === -1) return -1;
          return ai - bi;
        })
      : catPhotos;
    const pics = ordered.filter((p) => !config.hidden.includes(p.id));
    const otherCats = allCategories.filter((c) => c.slug !== params.category);
    const visitCount = visitResult.count;
    return { config, cat, pics, otherCats, visitCount };
  },
  head: ({ params }) => {
    const cat = getCategory(params.category as CategorySlug);
    const ogImages: Record<string, string> = {
      natureza: "https://rosmaninhofotografia.pt/img/og-natureza.jpg",
      urbanas: "https://rosmaninhofotografia.pt/img/og-urbanas.jpg",
      retratos: "https://rosmaninhofotografia.pt/img/og-retratos.jpg",
      iguarias: "https://rosmaninhofotografia.pt/img/og-iguarias.jpg",
    };
    const ogImage = ogImages[params.category] ?? "https://rosmaninhofotografia.pt/img/og-portfolio.jpg";
    return {
      meta: [
        { title: `${cat?.title ?? "Coleção"} — Rosmaninho Fotografia` },
        { name: "description", content: cat?.description ?? "" },
        { property: "og:title", content: `${cat?.title ?? "Coleção"} — Rosmaninho Fotografia` },
        { property: "og:description", content: cat?.description ?? "" },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `${BASE_URL}/portfolio/${params.category}` },
        { property: "og:image", content: ogImage },
        { property: "og:image:alt", content: `${cat?.title ?? "Coleção"} — fotografia por Luísa Rosmaninho` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: ogImage },
      ],
      links: [{ rel: "canonical", href: `${BASE_URL}/portfolio/${params.category}` }],
    };
  },
  component: CategoryPage,
  notFoundComponent: NotFoundPage,
});

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav variant="solid" />
      <div className="flex items-center justify-center min-h-screen px-6">
        <div>
          <p className="font-mono-label text-copper mb-6">Coleção não encontrada</p>
          <p className="font-display text-3xl md:text-5xl mb-10 leading-[1.1]">
            Esta série<br />
            <span className="font-italic-serif text-copper">não existe aqui</span>.
          </p>
          <Link to="/portfolio" className="text-[11px] uppercase tracking-[0.32em] border-b border-foreground pb-1 hover:text-copper hover:border-copper transition-colors">
            Ver Fragmentos →
          </Link>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}


function Lightbox({ photos, index, onClose, onPrev, onNext }: {
  photos: Photo[]; index: number; onClose: () => void; onPrev: () => void; onNext: () => void;
}) {
  const photo = photos[index];
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) { dx < 0 ? onNext() : onPrev(); }
    touchStartX.current = null;
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[200] bg-black flex flex-col" onClick={onClose}
      onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div className="flex items-center justify-between px-8 py-6 shrink-0" onClick={(e) => e.stopPropagation()}>
        <span className="font-mono-label text-cream/40">{String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</span>
        <button onClick={onClose} className="font-mono-label text-cream/60 hover:text-cream transition-colors tracking-[0.28em] uppercase text-[10px]">Fechar ✕</button>
      </div>
      <div className="flex-1 flex items-center justify-center px-6 pb-4 min-h-0 relative" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          <motion.img key={photo.src} {...imgProps(photo.src, "100vw", 1600)} alt={photo.title} decoding="async"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.5, ease: "easeOut" }} className="max-h-full max-w-full object-contain cursor-default" />
        </AnimatePresence>
        {index > 0 && (
          <button onClick={onPrev} className="absolute left-2 md:left-4 bottom-3 md:bottom-auto md:top-1/2 md:-translate-y-1/2 font-mono-label text-cream/70 hover:text-cream bg-black/45 md:bg-transparent rounded-full transition-colors text-[10px] uppercase tracking-[0.28em] px-3.5 py-2.5">← Anterior</button>
        )}
        {index < photos.length - 1 && (
          <button onClick={onNext} className="absolute right-2 md:right-4 bottom-3 md:bottom-auto md:top-1/2 md:-translate-y-1/2 font-mono-label text-cream/70 hover:text-cream bg-black/45 md:bg-transparent rounded-full transition-colors text-[10px] uppercase tracking-[0.28em] px-3.5 py-2.5">Seguinte →</button>
        )}
      </div>
      <div className="px-8 pb-8 shrink-0 text-center" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-2xl text-cream">{photo.title}</p>
        <p className="font-italic-serif text-cream/65 mt-3 text-sm italic max-w-2xl mx-auto leading-relaxed">"{photo.meta.description}"</p>
        {photo.meta.conditions && (
          <p className="font-mono-label text-cream/40 mt-2 text-[9px] uppercase tracking-[0.35em]">{photo.meta.conditions}</p>
        )}
      </div>
    </motion.div>
  );
}

function QuoteBlock({ text, source }: { text: string; source: string }) {
  return (
    <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 1.2, ease: "easeOut" }} className="py-28 md:py-36 px-6 text-center max-w-3xl mx-auto">
      <p className="font-italic-serif text-5xl text-copper mb-6">"</p>
      <p className="font-display text-3xl md:text-4xl leading-[1.2] text-[#1c1612]/80">{text}</p>
      <p className="font-mono-label text-[#1c1612]/35 mt-8 uppercase tracking-[0.3em]">— {source}</p>
    </motion.section>
  );
}

const TILTS   = [-3.5, 2.1, -1.8, 4.2, -2.7, 3.1, -4.1, 1.5, -0.9, 3.8, -2.3, 1.2, -3.9, 2.6, -1.1, 4.5];
const OFFSETS = [0, -14, 8, -6, 16, -10, 4, -16, 10, -4, 14, -8, 6, -12, 2, 10];

function PrintCard({ photo, index, onOpen }: { photo: Photo; index: number; onOpen: (i: number) => void }) {
  const tilt   = TILTS[index % TILTS.length];
  const offset = OFFSETS[index % OFFSETS.length];
  const props = imgProps(photo.src, "(min-width: 1280px) 360px, (min-width: 768px) 33vw, 50vw", 400);
  // A prova respeita a composição: proporção real da fotografia, contida
  // entre 3:4 e 16:9 para a parede manter ritmo sem cortar a obra ao centro.
  const ratio = props.width && props.height ? Math.min(16 / 9, Math.max(3 / 4, props.width / props.height)) : 4 / 3;
  return (
    <motion.button type="button" initial={false} style={{ rotate: tilt, translateY: offset, zIndex: 1 }}
      whileHover={{ rotate: 0, translateY: offset - 18, scale: 1.07, zIndex: 20, transition: { duration: 0.25, ease: "easeOut" } }}
      whileFocus={{ rotate: 0, translateY: offset - 10, scale: 1.04, zIndex: 20, transition: { duration: 0.25, ease: "easeOut" } }}
      onClick={() => onOpen(index)} aria-label={`Abrir fotografia: ${photo.title}`}
      className="relative cursor-zoom-in block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-copper focus-visible:ring-offset-4 focus-visible:ring-offset-[#f0ebe2]">
      <div className="bg-white pt-3 px-3 pb-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.18)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.28)] transition-shadow duration-300">
        <img {...props} alt={photo.title} loading="lazy" decoding="async" style={{ aspectRatio: String(ratio) }} className="w-full object-cover block" />
        <div className="mt-2.5 flex items-start justify-between gap-3">
          <span className="font-italic-serif italic text-[13px] leading-snug text-neutral-600">{photo.title}</span>
          <span className="font-mono text-[9px] text-neutral-500 tracking-[0.28em] pt-1 shrink-0">{String(index + 1).padStart(2, "0")}</span>
        </div>
      </div>
    </motion.button>
  );
}

function parseConditions(pics: Photo[]): string[] {
  const all = new Set<string>();
  for (const p of pics) {
    if (!p.meta.conditions) continue;
    for (const c of p.meta.conditions.split("·")) {
      const trimmed = c.trim();
      if (trimmed) all.add(trimmed);
    }
  }
  return Array.from(all).sort();
}

function CategoryPage() {
  const { category } = Route.useParams();
  const { cat, pics, otherCats, visitCount } = Route.useLoaderData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeCondition, setActiveCondition] = useState<string | null>(null);

  const conditions = parseConditions(pics);
  const filteredPics = activeCondition
    ? pics.filter((p) => p.meta.conditions?.split("·").map((c) => c.trim()).includes(activeCondition))
    : pics;

  const openLightbox = (i: number) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);
  const prevPhoto = () => setLightboxIndex((i) => (i != null && i > 0 ? i - 1 : i));
  const nextPhoto = () => setLightboxIndex((i) => (i != null && i < filteredPics.length - 1 ? i + 1 : i));
  const quoteAfterIndex = Math.floor(filteredPics.length / 2);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav variant="solid" />

      <section className="bg-foreground text-cream px-6 md:px-16 pt-36 pb-24 md:pt-48 md:pb-32">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <Link to="/portfolio" className="font-mono-label text-cream/40 hover:text-cream transition-colors text-[10px] uppercase tracking-[0.32em]">← Fragmentos</Link>
        </motion.div>
        <div className="mt-12 max-w-6xl">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15 }}
            className="font-italic-serif text-3xl md:text-4xl text-copper mb-4">coleção</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.25 }}
            className="font-display text-[clamp(4rem,12vw,9rem)] leading-[0.9]">{cat.title}.</motion.h1>
          <div className="mt-16 grid md:grid-cols-[1fr_auto] gap-12 md:gap-24 items-start">
            <div className="space-y-8 max-w-2xl">
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.4 }}
                className="text-cream/80 leading-relaxed text-xl font-display">{cat.intro}</motion.p>
              <a href="#fotografias" className="md:hidden inline-block font-mono-label text-copper text-[10px] uppercase tracking-[0.32em] border-b border-copper/50 pb-1">
                Ver as fotografias ↓
              </a>
              {cat.introBody.map((para, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.55 + i * 0.12 }}
                  className="text-cream/50 leading-relaxed text-base">{para}</motion.p>
              ))}
            </div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.65 }}
              className="flex flex-col gap-3 md:min-w-[220px]">
              <div className="h-px bg-cream/15 w-full" />
              <div className="flex justify-between font-mono-label text-cream/35 gap-8">
                <span>{pics.length} fotografias</span>
              </div>
              <div className="flex justify-between font-mono-label text-cream/35 gap-8">
                <span>Luísa Rosmaninho</span><span>Portugal</span>
              </div>
              {visitCount > 1 && (
                <div className="flex justify-between font-mono-label text-cream/25 gap-8">
                  <span>{visitCount.toLocaleString("pt-PT")} visitas</span>
                </div>
              )}
              <div className="h-px bg-cream/15 w-full" />
              <p className="font-mono-label text-cream/25 text-[10px] leading-relaxed pt-1">{cat.note}</p>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="bg-[#f0ebe2]" id="fotografias">
        {conditions.length > 0 && (
          <div className="max-w-7xl mx-auto px-10 md:px-20 pt-12 pb-0">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
              className="flex flex-wrap gap-2 items-center">
              <span className="font-mono-label text-[8px] uppercase tracking-[0.4em] text-[#1c1612]/30 mr-2">filtrar</span>
              <button
                aria-pressed={activeCondition === null}
                onClick={() => setActiveCondition(null)}
                className={`font-mono-label text-[9px] uppercase tracking-[0.32em] border px-3.5 py-2.5 transition-colors duration-200 ${
                  activeCondition === null
                    ? "bg-[#1c1612] text-[#f0ebe2] border-[#1c1612]"
                    : "border-[#1c1612]/20 text-[#1c1612]/45 hover:border-[#1c1612]/50 hover:text-[#1c1612]/70"
                }`}
              >
                Todas ({pics.length})
              </button>
              {conditions.map((cond) => {
                const count = pics.filter((p) =>
                  p.meta.conditions?.split("·").map((c) => c.trim()).includes(cond)
                ).length;
                return (
                  <button
                    key={cond}
                    aria-pressed={activeCondition === cond}
                    onClick={() => setActiveCondition(activeCondition === cond ? null : cond)}
                    className={`font-mono-label text-[9px] uppercase tracking-[0.32em] border px-3.5 py-2.5 transition-colors duration-200 ${
                      activeCondition === cond
                        ? "bg-[#1c1612] text-[#f0ebe2] border-[#1c1612]"
                        : "border-[#1c1612]/20 text-[#1c1612]/45 hover:border-[#1c1612]/50 hover:text-[#1c1612]/70"
                    }`}
                  >
                    {cond} ({count})
                  </button>
                );
              })}
            </motion.div>
          </div>
        )}

        {filteredPics.length === 0 && (
          <div className="max-w-2xl mx-auto px-6 pt-24 pb-4 text-center">
            <p className="font-italic-serif italic text-xl text-[#1c1612]/60 leading-relaxed">
              Nesta luz, nenhuma fotografia ficou. Tenta outra condição — ou vê a série inteira, sem filtro.
            </p>
            <button onClick={() => setActiveCondition(null)}
              className="mt-6 font-mono-label text-[10px] uppercase tracking-[0.32em] border border-[#1c1612]/30 px-4 py-2 text-[#1c1612]/70 hover:border-copper hover:text-copper transition-colors">
              Ver todas
            </button>
          </div>
        )}
        <div className="max-w-7xl mx-auto px-10 md:px-20 pt-24 pb-10">
          <AnimatePresence mode="wait">
            <motion.div key={activeCondition ?? "all-top"}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-x-10 gap-y-16" style={{ isolation: "isolate" }}>
              {filteredPics.slice(0, quoteAfterIndex).map((photo, i) => (
                <PrintCard key={photo.src} photo={photo} index={i} onOpen={openLightbox} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
        {!activeCondition && (
          <div className="max-w-3xl mx-auto">
            <QuoteBlock text={cat.quote} source={cat.quoteSource} />
          </div>
        )}
        <div className="max-w-7xl mx-auto px-10 md:px-20 pt-6 pb-28">
          <AnimatePresence mode="wait">
            <motion.div key={activeCondition ?? "all-bot"}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-x-10 gap-y-16" style={{ isolation: "isolate" }}>
              {filteredPics.slice(quoteAfterIndex).map((photo, i) => (
                <PrintCard key={photo.src} photo={photo} index={quoteAfterIndex + i} onOpen={openLightbox} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }}
        className="text-center py-20 border-t border-border mt-16">
        <p className="font-mono-label text-foreground/55 uppercase tracking-[0.4em]">
          {activeCondition
            ? `${filteredPics.length} fotografias · ${activeCondition}`
            : `fim da série · ${cat.title.toLowerCase()} · ${pics.length} fotografias`}
        </p>
      </motion.div>

      <section className="px-6 md:px-12 pb-24 max-w-7xl mx-auto">
        <p className="font-mono-label text-foreground/60 mb-10 uppercase tracking-[0.32em]">Continuar a ver</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border">
          {otherCats.map((c) => {
            const cover = coverPhoto(c.slug);
            return (
              <Link key={c.slug} to="/portfolio/$category" params={{ category: c.slug }}
                className="group block relative aspect-[4/3] overflow-hidden bg-background">
                {cover && (
                  <img {...imgProps(cover.src, "(min-width: 768px) 33vw, 100vw", 400)} alt={c.title} loading="lazy" decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                )}
                <div className="absolute inset-0 bg-black/50 group-hover:bg-black/30 transition-colors duration-700" />
                <div className="relative h-full flex flex-col justify-end p-8 text-cream">
                  <p className="font-mono-label text-cream/70 text-[10px] uppercase tracking-[0.32em] mb-2">Coleção</p>
                  <h3 className="font-display text-4xl">{c.title}</h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <SiteFooter />

      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox photos={filteredPics} index={lightboxIndex} onClose={closeLightbox} onPrev={prevPhoto} onNext={nextPhoto} />
        )}
      </AnimatePresence>
    </div>
  );
}
