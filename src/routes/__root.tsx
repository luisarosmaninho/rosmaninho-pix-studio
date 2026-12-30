import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { SmoothScroll, CustomCursor, GrainOverlay, ScrollProgress, BackToTop, NightMode, RosemaryListener, ChromeProvider } from "@/components/SiteChrome";
import { getChrome } from "@/lib/content-fns";
import { THEME_SCRIPT } from "@/lib/sun";

// ── Dados estruturados (JSON-LD) — indexação em motores de busca ──────────────
const JSONLD_SITE = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://rosmaninhofotografia.pt/#organization",
      "name": "Rosmaninho Fotografia",
      "url": "https://rosmaninhofotografia.pt",
      "logo": {
        "@type": "ImageObject",
        "url": "https://rosmaninhofotografia.pt/img/og-cover.jpg",
        "width": 1200,
        "height": 630,
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "ola@rosmaninhofotografia.pt",
        "contactType": "customer service",
      },
      "sameAs": ["https://www.instagram.com/luisarosmanih"],
    },
    {
      "@type": "WebSite",
      "@id": "https://rosmaninhofotografia.pt/#website",
      "url": "https://rosmaninhofotografia.pt",
      "name": "Rosmaninho Fotografia",
      "description": "Fotografia urbana, de natureza, retratos e iguarias, por Luísa Rosmaninho. Coimbra, Portugal.",
      "inLanguage": "pt-PT",
      "publisher": { "@id": "https://rosmaninhofotografia.pt/#organization" },
    },
  ],
});

function NotFoundComponent() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="max-w-2xl w-full">
        <p className="font-mono-label text-copper mb-8 text-[10px] uppercase tracking-[0.4em]">
          Erro · 404
        </p>
        <h1 className="font-display text-[clamp(4rem,14vw,9rem)] leading-[0.92] tracking-tight text-foreground/15">
          404
        </h1>
        <p className="font-display text-3xl md:text-5xl mt-6 leading-[1.1]">
          Esta página não existe.<br />
          <span className="font-italic-serif text-copper">Ou existiu, e passou.</span>
        </p>
        <p className="mt-8 text-foreground/55 max-w-sm leading-relaxed">
          Às vezes as coisas desaparecem antes de as conseguirmos fotografar. É o risco de chegar tarde.
        </p>
        <div className="mt-12 flex flex-col sm:flex-row gap-6 items-start">
          <Link
            to="/"
            className="text-[11px] uppercase tracking-[0.32em] border-b border-foreground pb-1 hover:text-copper hover:border-copper transition-colors"
          >
            Voltar ao início →
          </Link>
          <Link
            to="/portfolio"
            className="text-[11px] uppercase tracking-[0.32em] border-b border-foreground/30 pb-1 text-foreground/55 hover:text-copper hover:border-copper transition-colors"
          >
            Ver o arquivo
          </Link>
        </div>
        <p className="font-mono-label text-foreground/20 mt-20 text-[10px] uppercase tracking-[0.35em]">
          40°12′N · 8°25′O · Coimbra
        </p>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground px-6">
      <div className="max-w-md">
        <p className="font-mono-label text-copper mb-6 text-[10px] uppercase tracking-[0.4em]">Erro inesperado</p>
        <h1 className="font-display text-3xl md:text-4xl leading-[1.1]">
          Algo correu mal<br />
          <span className="font-italic-serif text-copper">por dentro</span>.
        </h1>
        <p className="mt-6 text-foreground/55 leading-relaxed text-sm">
          Não foi nada que fizeste. Às vezes o arquivo tem os seus dias.
        </p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-10 text-[11px] uppercase tracking-[0.32em] border-b border-foreground pb-1 hover:text-copper hover:border-copper transition-colors"
        >
          Tentar novamente →
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0f0f0d" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Rosmaninho" },
      { title: "Rosmaninho Fotografia — O mundo por dentro da lente." },
      { name: "description", content: "Fotografia urbana, de natureza, retratos e iguarias, por Luísa Rosmaninho. Coimbra, Portugal." },
      { property: "og:title", content: "Rosmaninho Fotografia" },
      { property: "og:description", content: "Arquivo lento de imagens — urbanas, natureza, retratos e iguarias. Por Luísa Rosmaninho, Coimbra." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_PT" },
      { property: "og:url", content: "https://rosmaninhofotografia.pt" },
      { property: "og:image", content: "https://rosmaninhofotografia.pt/img/og-cover.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Rosmaninho Fotografia — arquivo de instantes — imagens por Luísa Rosmaninho" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Rosmaninho Fotografia" },
      { name: "twitter:description", content: "Arquivo lento de imagens — urbanas, natureza, retratos e iguarias." },
      { name: "twitter:image", content: "https://rosmaninhofotografia.pt/img/og-cover.jpg" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/img/favicon-32.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/img/favicon-180.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preload", as: "style", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Work+Sans:wght@300;400;500;600&display=swap" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Work+Sans:wght@300;400;500;600&display=swap" },
    ],
  }),
  loader: async () => ({ chrome: await getChrome() }),
  // Chrome (menu/rodapé) muda raramente — evita reler a BD em cada navegação.
  // `router.invalidate()` no admin continua a forçar refetch após guardar.
  staleTime: 5 * 60 * 1000,
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Script síncrono anti-flash: aplica 'dark' antes do primeiro paint */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Dados estruturados — organização e website para motores de busca */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSONLD_SITE }} />
      </head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { chrome } = Route.useLoaderData();
  return (
    <QueryClientProvider client={queryClient}>
      <ChromeProvider value={chrome}>
        <NightMode />
        <RosemaryListener />
        <SmoothScroll />
        <CustomCursor />
        <GrainOverlay />
        <ScrollProgress />
        <BackToTop />
        <Outlet />
      </ChromeProvider>
    </QueryClientProvider>
  );
}
