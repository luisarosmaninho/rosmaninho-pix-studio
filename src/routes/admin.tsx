import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef, createContext, useContext, type ReactNode } from "react";
import { photos as staticPhotos, categories as staticCategories, type Photo, type CategorySlug } from "@/lib/photos";
import { getPhotoConfig, savePhotoConfig, verifyAdminPassword, getAdminSession, logoutAdmin } from "@/lib/photo-config-fns";
import { getNesteMomento, saveNesteMomento } from "@/lib/momento-fns";
import {
  getCategories, saveCategoryTexts,
  getAdminPhotos, type AdminPhoto as AdminPhotoData, savePhotoMeta, getNewPhotos, addNewPhoto, deleteNewPhoto,
  getJournal, getNewJournalEntries, saveJournalEntry, addNewJournalEntry, deleteNewJournalEntry,
  getNotas, saveNotas,
  getSobreTexts, saveSobreTexts,
  getHomepageTexts, saveHomepageTexts,
  getContactoTexts, saveContactoTexts,
  getPortfolioPageTexts, savePortfolioPageTexts,
  getNotasPageTexts, saveNotasPageTexts,
  getDiarioConfig, saveDiarioConfig,
  getRosemary, saveRosemary,
  getChrome, saveChrome,
  uploadSiteImage, exportContentBackup, restoreContentBackup,
  gitCommitAndPush, getGitInfo,
  type SobreConfig, type NewPhotoEntry, type HomepageConfig, HOMEPAGE_DEFAULTS,
  type ContactoConfig, type PortfolioPageConfig, type NotasPageConfig,
  type DiarioConfig, type RosemaryConfig, type GitInfo,
  type ChromeConfig,
} from "@/lib/content-fns";
import type { Nota } from "@/lib/notas";
import type { JournalEntry } from "@/lib/journal";
import type { Category } from "@/lib/photos";
import { fileToUploadPayload } from "@/lib/image-upload-client";
import { imgSrc, imgProps } from "@/lib/img";
const portoStreet = imgSrc("porto-street");
const sunsetBeach = imgSrc("sunset-beach");
const retratoSol = imgSrc("retrato-sol");
const cafeMatcha = imgSrc("cafe-matcha");
const villageAlley = imgSrc("village-alley");
const coimbraCima = imgSrc("coimbra-cima");
const arcoCoimbra = imgSrc("arco-coimbra");
const ribeiroMusgo = imgSrc("ribeiro-musgo");
const waffleOvo = imgSrc("waffle-ovo");
const portoRibeira = imgSrc("porto-ribeira");
const farolPeniche = imgSrc("farol-peniche");
const retratoEsplanada = imgSrc("retrato-esplanada");
const mondegoFigura = imgSrc("mondego-figura");
const portoRuaCalcada = imgSrc("porto-rua-calcada");
const portoDouroBarca = imgSrc("porto-douro-barca");
const portoAzulejos = imgSrc("porto-azulejos");
const marTetrapodos = imgSrc("mar-tetrapodos");

// Default preview assets for the homepage collages (order matches index.tsx)
const DARKROOM_DEFAULTS = [mondegoFigura, portoRibeira, farolPeniche, arcoCoimbra, retratoSol, ribeiroMusgo, retratoEsplanada, coimbraCima];
const FILMFRAME_DEFAULTS = [arcoCoimbra, retratoSol, ribeiroMusgo, waffleOvo, portoRibeira, farolPeniche, retratoEsplanada, cafeMatcha];

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Rosmaninho Fotografia" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  // O loader NÃO traz conteúdo nenhum: só diz se há sessão. O conteúdo
  // do admin (incl. página interior e locais das fotos) só é pedido
  // depois de entrar — não vai no HTML de quem não fez login.
  loader: async () => {
    const session = await getAdminSession().catch(() => ({ authenticated: false }));
    return { authenticated: session.authenticated };
  },
  component: AdminPage,
});

type TabId = "copia" | "homepage" | "momento" | "autora" | "contacto" | "portfolio" | "series" | "caderno" | "notas" | "fotos" | "ordem" | "caderno-intro" | "rosemary" | "global" | "github";

const TABS: { id: TabId; label: string }[] = [
  { id: "homepage", label: "Homepage" },
  { id: "momento", label: "Neste Momento" },
  { id: "autora", label: "Autora" },
  { id: "contacto", label: "Contacto" },
  { id: "portfolio", label: "Portfolio" },
  { id: "series", label: "Séries" },
  { id: "caderno", label: "Caderno" },
  { id: "caderno-intro", label: "Caderno Intro" },
  { id: "notas", label: "Notas" },
  { id: "fotos", label: "Fotos" },
  { id: "ordem", label: "Ordem" },
  { id: "rosemary", label: "§ Interior" },
  { id: "global", label: "Menu & Rodapé" },
  { id: "copia", label: "Cópia de segurança" },
  // The GitHub / publish step is only useful in the workspace. On the live site
  // saves are instant, so we hide it there to avoid confusion.
  ...(import.meta.env.PROD ? [] : [{ id: "github" as TabId, label: "↑ GitHub" }]),
];

// ── Password gate ────────────────────────────────────────────────────────────

function PasswordGate({ onAuth }: { onAuth: (pw: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) { setError("Preenche a palavra-passe."); return; }
    setLoading(true); setError("");
    try {
      await verifyAdminPassword({ data: { password } });
      onAuth("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Palavra-passe incorreta.");
    }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-[#0e0e0d] flex items-center justify-center px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/55 mb-2">Rosmaninho Fotografia</p>
          <h1 className="text-white text-3xl font-light tracking-tight">Área reservada</h1>
        </div>
        <input
          type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }}
          placeholder="Palavra-passe" autoComplete="current-password" autoFocus disabled={loading}
          suppressHydrationWarning
          className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/40 disabled:opacity-50"
        />
        {error && <p className="text-red-400 text-xs">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-white text-black text-[11px] uppercase tracking-[0.28em] py-3 hover:bg-white/90 transition-colors disabled:opacity-50">
          {loading ? "A verificar…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}

// ── Shared helpers ───────────────────────────────────────────────────────────

const now = () => new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });

/** Avisa a página do admin de que um guardar resultou mesmo. */
const notifySaved = () => window.dispatchEvent(new Event("admin-saved"));
const SAVE_ERROR = "Não consegui guardar. O que escreveste continua aí — tenta outra vez daqui a pouco.";

function SaveBtn({ saving, ok, label = "Guardar" }: { saving: boolean; ok?: boolean; label?: string }) {
  return (
    <button type="submit" disabled={saving}
      className="bg-white text-black text-[11px] uppercase tracking-[0.28em] px-5 py-2 hover:bg-white/90 transition-colors disabled:opacity-50">
      {saving ? "A guardar…" : label}
    </button>
  );
}

function Field({ label, value, onChange, rows = 1, mono = false, hint, required = false, error }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; mono?: boolean; hint?: string;
  required?: boolean; error?: string;
}) {
  const cls = `w-full bg-white/5 border ${error ? "border-red-400/70" : "border-white/10"} text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/40 ${mono ? "font-mono" : ""} resize-none`;
  return (
    <div className="space-y-1">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">
        {label}{required && <span className="text-amber-300" aria-hidden="true"> *</span>}
        {required && <span className="sr-only"> (obrigatório)</span>}
      </p>
      {rows > 1
        ? <textarea className={cls} rows={rows} value={value} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
        : <input className={cls} value={value} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      }
      {error && <p role="alert" className="text-red-400 text-xs">{error}</p>}
      {hint && <p className="font-mono text-[10px] text-white/40">{hint}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">{label}</p>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors">
        {options.map((o) => <option key={o.value} value={o.value} className="bg-[#1a1a18]">{o.label}</option>)}
      </select>
    </div>
  );
}

function ImageField({ label, hint, value, defaultPreview, onChange, password, required = false }: {
  label: string; required?: boolean;
  hint?: string;
  value: string;
  defaultPreview?: string;
  onChange: (url: string) => void;
  password: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = value || defaultPreview || "";

  async function handleFile(file: File) {
    setErr(null);
    setBusy(true);
    try {
      const payload = await fileToUploadPayload(file);
      const res = await uploadSiteImage({ data: { password, ...payload } });
      onChange(res.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erro ao carregar a imagem.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">{label}{required && <span className="text-amber-300"> *</span>}</p>
      {hint && <p className="font-mono text-[10px] text-white/40">{hint}</p>}
      <div className="flex items-start gap-4">
        <div className="w-28 h-28 shrink-0 bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
          {preview
            ? <img src={preview} alt="" className="w-full h-full object-cover" />
            : <span className="font-mono text-[8px] text-white/25 text-center px-1">sem imagem</span>}
        </div>
        <div className="flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="px-3 py-2 text-xs bg-white/10 border border-white/15 text-white hover:bg-white/15 transition-colors disabled:opacity-50"
            >
              {busy ? "A carregar…" : "Carregar fotografia"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                disabled={busy}
                className="px-3 py-2 text-xs text-white/40 border border-white/10 hover:text-white/70 transition-colors"
              >
                Repor original
              </button>
            )}
          </div>
          <p className="font-mono text-[8px] text-white/40">
            {value ? "Fotografia carregada. Fica leve no site, sem perder o original." : defaultPreview ? "A usar a fotografia original do site." : "Ainda sem fotografia."}
          </p>
          {err && <p className="text-red-400 text-xs">{err}</p>}
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-8">
      <h2 className="text-white text-xl font-light">{label}</h2>
      {children}
    </div>
  );
}

function StatusMsg({ ok, err, at }: { ok?: boolean; err?: string; at?: string }) {
  if (ok) return <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-widest">✓ {at ? `guardado às ${at}` : "Guardado"}</span>;
  if (err) return <span className="text-red-400 text-xs">{err}</span>;
  return null;
}

// ── Momento section ──────────────────────────────────────────────────────────

function MomentoSection({ password, initial }: {
  password: string;
  initial: { aLer: string; aLerUrl?: string; aEscutar: string; aEscutarUrl?: string; aFotografar: string; aPensarEm: string };
}) {
  const router = useRouter();
  const [aLer, setALer] = useState(initial.aLer);
  const [aLerUrl, setALerUrl] = useState(initial.aLerUrl ?? "");
  const [aEscutar, setAEscutar] = useState(initial.aEscutar);
  const [aEscutarUrl, setAEscutarUrl] = useState(initial.aEscutarUrl ?? "");
  const [aFotografar, setAFotografar] = useState(initial.aFotografar);
  const [aPensarEm, setAPensarEm] = useState(initial.aPensarEm);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState("");
  const [savedAt, setSavedAt] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setErr(""); setOk(false);
    try {
      await saveNesteMomento({ data: { password, aLer, aLerUrl, aEscutar, aEscutarUrl, aFotografar, aPensarEm } });
      setOk(true); setSavedAt(now()); notifySaved(); router.invalidate();
    } catch { setErr(SAVE_ERROR); }
    finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-6">
      <SectionHeader label="Neste momento">
        <div className="flex items-center gap-4">
          <StatusMsg ok={ok} err={err} at={savedAt} />
          <SaveBtn saving={saving} />
        </div>
      </SectionHeader>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="A ler" value={aLer} onChange={setALer} rows={3} />
        <Field label="A ler — link (Bertrand ou outro)" value={aLerUrl} onChange={setALerUrl} rows={1} />
        <Field label="À escuta" value={aEscutar} onChange={setAEscutar} rows={3} />
        <Field label="À escuta — link (Spotify ou outro)" value={aEscutarUrl} onChange={setAEscutarUrl} rows={1} />
        <Field label="A fotografar" value={aFotografar} onChange={setAFotografar} rows={3} />
        <Field label="A pensar em" value={aPensarEm} onChange={setAPensarEm} rows={3} />
      </div>
    </form>
  );
}

// ── Séries section ───────────────────────────────────────────────────────────

function SeriesSection({ password, initial }: { password: string; initial: Category[] }) {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState<CategorySlug>("urbanas");
  const [data, setData] = useState<Record<string, Omit<Category, "slug" | "cover">>>(() => {
    const d: Record<string, Omit<Category, "slug" | "cover">> = {};
    initial.forEach((c) => { const { slug: _s, cover: _c, ...rest } = c; d[c.slug] = rest; });
    return d;
  });
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState("");
  const [savedAt, setSavedAt] = useState("");

  const cat = data[activeCat];

  function update(field: string, value: string | string[]) {
    setData((prev) => ({ ...prev, [activeCat]: { ...prev[activeCat], [field]: value } }));
    setOk(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setErr(""); setOk(false);
    try {
      await saveCategoryTexts({ data: { password, slug: activeCat, data: data[activeCat] } });
      setOk(true); setSavedAt(now()); notifySaved(); router.invalidate();
    } catch { setErr(SAVE_ERROR); }
    finally { setSaving(false); }
  }

  return (
    <div className="max-w-3xl">
      <SectionHeader label="Séries">
        <div className="flex items-center gap-4">
          <StatusMsg ok={ok} err={err} at={savedAt} />
        </div>
      </SectionHeader>

      <div className="flex gap-2 mb-8 flex-wrap">
        {initial.map((c) => (
          <button key={c.slug} onClick={() => { setActiveCat(c.slug); setOk(false); }}
            className={`font-mono text-[10px] uppercase tracking-widest border px-4 py-1.5 transition-colors ${activeCat === c.slug ? "bg-white text-black border-white" : "border-white/20 text-white/50 hover:border-white/40"}`}>
            {c.title}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <Field label="Título" value={cat.title} onChange={(v) => update("title", v)} />
        <Field label="Descrição curta" value={cat.description} onChange={(v) => update("description", v)} rows={2} />
        <Field label="Excerto (texto em itálico no índice)" value={cat.excerpt} onChange={(v) => update("excerpt", v)} rows={3} />
        <Field label="Intro (parágrafo principal da página da série)" value={cat.intro} onChange={(v) => update("intro", v)} rows={3} />
        <Field
          label="Corpo da intro (parágrafos separados por linha em branco)"
          value={cat.introBody.join("\n\n")}
          onChange={(v) => update("introBody", v.split("\n\n").map((s) => s.trim()).filter(Boolean))}
          rows={10}
        />
        <Field label="Nota (ex.: Série em curso · Portugal · 2022–presente)" value={cat.note} onChange={(v) => update("note", v)} />
        <Field label="Citação" value={cat.quote} onChange={(v) => update("quote", v)} rows={2} />
        <Field label="Fonte da citação" value={cat.quoteSource} onChange={(v) => update("quoteSource", v)} />
        <div className="flex justify-end pt-2">
          <SaveBtn saving={saving} ok={ok} label={`Guardar ${cat.title}`} />
        </div>
      </form>
    </div>
  );
}

// ── Fotos section ─────────────────────────────────────────────────────────────

type NewPhotoForm = { title: string; category: CategorySlug; orientation: "portrait" | "landscape" | "square"; src: string; description: string; conditions: string; date: string; location: string };
const emptyPhotoForm = (): NewPhotoForm => ({ title: "", category: "urbanas", orientation: "landscape", src: "", description: "", conditions: "", date: "", location: "" });

function FotosSection({ password, initial, initialNewPhotos }: {
  password: string; initial: AdminPhotoData[]; initialNewPhotos: { id: string }[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<CategorySlug | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newForm, setNewForm] = useState<NewPhotoForm>(emptyPhotoForm());
  const [newPhotoIds, setNewPhotoIds] = useState<Set<string>>(() => new Set(initialNewPhotos.map((p) => p.id)));
  const [edits, setEdits] = useState<Record<string, { title: string; description: string; conditions: string; date: string; location: string; src: string }>>(() => {
    const d: Record<string, { title: string; description: string; conditions: string; date: string; location: string; src: string }> = {};
    initial.forEach((p) => { d[p.id] = { title: p.title, description: p.meta.description, conditions: p.meta.conditions ?? "", date: p.meta.date ?? "", location: p.meta.location ?? "", src: p.originalSrc ? p.src : "" }; });
    return d;
  });
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [savedTimes, setSavedTimes] = useState<Record<string, string>>({});
  const [addSaving, setAddSaving] = useState(false);
  const [addErr, setAddErr] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const visible = filter === "all" ? initial : initial.filter((p) => p.category === filter);
  const catLabel: Record<CategorySlug, string> = { urbanas: "Urbanas", natureza: "Natureza", retratos: "Retratos", iguarias: "Iguarias" };

  function updEdit(photoId: string, field: string, val: string) {
    setEdits((prev) => ({ ...prev, [photoId]: { ...prev[photoId], [field]: val } }));
    setSaved(null);
  }

  const [saveErr, setSaveErr] = useState<Record<string, string>>({});
  async function save(photoId: string) {
    const e = edits[photoId];
    if (!e.title.trim()) { setSaveErr((p) => ({ ...p, [photoId]: "Falta o título. Dá-lhe um nome e guarda outra vez." })); return; }
    setSaving(photoId); setSaved(null); setSaveErr((p) => ({ ...p, [photoId]: "" }));
    try {
      await savePhotoMeta({ data: { password, photoId, ...e } });
      setSaved(photoId); setSavedTimes((prev) => ({ ...prev, [photoId]: now() })); notifySaved(); router.invalidate();
    } catch (err) { setSaveErr((p) => ({ ...p, [photoId]: err instanceof Error ? err.message : SAVE_ERROR })); }
    finally { setSaving(null); }
  }

  async function handleAddPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!newForm.title.trim()) { setAddErr("Falta o título. Dá-lhe um nome — o resto continua aí."); return; }
    if (!newForm.src.trim()) { setAddErr("Falta a fotografia. Carrega-a pelo botão e guarda outra vez."); return; }
    setAddSaving(true); setAddErr("");
    const id = `foto-${Date.now()}`;
    try {
      await addNewPhoto({ data: { password, photo: { id, ...newForm } } });
      setEdits((prev) => ({ ...prev, [id]: { title: newForm.title, description: newForm.description, conditions: newForm.conditions, date: newForm.date, location: newForm.location, src: newForm.src } }));
      setNewPhotoIds((prev) => new Set([...prev, id]));
      setNewForm(emptyPhotoForm());
      setShowNewForm(false);
      notifySaved();
      router.invalidate();
    } catch (err: unknown) { setAddErr(err instanceof Error ? err.message : "Erro ao adicionar."); }
    finally { setAddSaving(false); }
  }

  async function handleDelete(photoId: string) {
    if (!confirm(`Apagar a foto "${edits[photoId]?.title}"?`)) return;
    setDeleting(photoId);
    try {
      await deleteNewPhoto({ data: { password, photoId } });
      setNewPhotoIds((prev) => { const s = new Set(prev); s.delete(photoId); return s; });
      notifySaved();
      router.invalidate();
    } catch { alert("Erro ao apagar."); }
    finally { setDeleting(null); }
  }

  return (
    <div className="max-w-4xl">
      <SectionHeader label="Fotos — títulos e descrições">
        <div className="flex items-center gap-4">
          <p className="font-mono text-[10px] text-white/25 uppercase tracking-widest">{initial.length} fotos</p>
          <button onClick={() => setShowNewForm(true)}
            className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors">
            + Nova foto
          </button>
        </div>
      </SectionHeader>

      {/* New photo form */}
      {showNewForm && (
        <div className="bg-white/4 border border-white/20 p-6 mb-6">
          <div className="flex items-center justify-between mb-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/60">Nova foto</p>
            <button onClick={() => { setShowNewForm(false); setAddErr(""); setNewForm(emptyPhotoForm()); }}
              className="text-white/55 hover:text-white text-lg leading-none transition-colors">×</button>
          </div>
          <form onSubmit={handleAddPhoto} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Título" required value={newForm.title} onChange={(v) => setNewForm((p) => ({ ...p, title: v }))} />
              <SelectField label="Categoria *" value={newForm.category} onChange={(v) => setNewForm((p) => ({ ...p, category: v as CategorySlug }))}
                options={CAT_OPTIONS} />
              <SelectField label="Orientação" value={newForm.orientation} onChange={(v) => setNewForm((p) => ({ ...p, orientation: v as NewPhotoForm["orientation"] }))}
                options={[{ value: "landscape", label: "Horizontal" }, { value: "portrait", label: "Vertical" }, { value: "square", label: "Quadrada" }]} />
            </div>
            <ImageField label="Fotografia" required password={password} value={newForm.src}
              hint="Escolhe a fotografia do computador ou do telemóvel. Eu trato de a deixar leve no site."
              onChange={(v) => setNewForm((p) => ({ ...p, src: v }))} />
            <Field label="Descrição (com sentimento, sem dizer onde é)" value={newForm.description} onChange={(v) => setNewForm((p) => ({ ...p, description: v }))} rows={2} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Data (só para mim, nunca aparece)" value={newForm.date} onChange={(v) => setNewForm((p) => ({ ...p, date: v }))} />
              <Field label="Local (só para mim, nunca aparece)" value={newForm.location} onChange={(v) => setNewForm((p) => ({ ...p, location: v }))} />
            </div>
            <Field label="Condições (ex.: entardecer · luz rasante · inverno)" value={newForm.conditions} onChange={(v) => setNewForm((p) => ({ ...p, conditions: v }))} />
            {addErr && <p className="text-red-400 text-xs">{addErr}</p>}
            <div className="flex items-center justify-end gap-4 pt-2 border-t border-white/8">
              <button type="button" onClick={() => { setShowNewForm(false); setAddErr(""); setNewForm(emptyPhotoForm()); }}
                className="font-mono text-[10px] text-white/40 hover:text-white uppercase tracking-widest transition-colors">
                Cancelar
              </button>
              <button type="submit" disabled={addSaving}
                className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors disabled:opacity-50">
                {addSaving ? "A adicionar…" : "Adicionar foto"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-2 mb-6 flex-wrap">
        {([["all", "Todas"], ["urbanas", "Urbanas"], ["natureza", "Natureza"], ["retratos", "Retratos"], ["iguarias", "Iguarias"]] as [string, string][]).map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v as CategorySlug | "all")}
            className={`font-mono text-[10px] uppercase tracking-widest border px-4 py-1.5 transition-colors ${filter === v ? "bg-white text-black border-white" : "border-white/20 text-white/50 hover:border-white/40"}`}>
            {l} {v !== "all" ? `(${initial.filter((p) => p.category === v).length})` : `(${initial.length})`}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {visible.map((photo) => {
          const isOpen = expanded === photo.id;
          const e = edits[photo.id];
          const isSaving = saving === photo.id;
          const isSaved = saved === photo.id;
          const isNew = newPhotoIds.has(photo.id);
          const isDeleting = deleting === photo.id;
          if (!e) return null;
          return (
            <div key={photo.id} className={`bg-white/4 border ${isNew ? "border-white/15" : "border-white/6"}`}>
              <button type="button" onClick={() => setExpanded(isOpen ? null : photo.id)}
                className="w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-white/6 transition-colors">
                <img {...imgProps(photo.src, "56px", 400)} alt="" loading="lazy" decoding="async" className="w-14 h-10 object-cover shrink-0 grayscale" onError={(ev) => { (ev.target as HTMLImageElement).style.opacity = "0.2"; }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-light truncate">{e.title}</p>
                    {isNew && <span className="font-mono text-[8px] uppercase tracking-widest border border-white/20 text-white/40 px-1.5 py-0.5 shrink-0">Nova</span>}
                  </div>
                  <p className="font-mono text-[10px] text-white/55 uppercase tracking-widest">{catLabel[photo.category]} · {photo.id}</p>
                </div>
                <span className="text-white/55 text-xs">{isOpen ? "▲" : "▼"}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 space-y-3 border-t border-white/8">
                  <div className="pt-3 space-y-3">
                    <Field label="Título" required value={e.title} onChange={(v) => updEdit(photo.id, "title", v)} />
                    <ImageField label="Substituir fotografia" password={password} value={e.src} defaultPreview={photo.originalSrc ?? photo.src} hint="Só se quiseres trocar a imagem. A atual fica até guardares." onChange={(v) => updEdit(photo.id, "src", v)} />
                    <Field label="Descrição (texto revelado no hover)" value={e.description} onChange={(v) => updEdit(photo.id, "description", v)} rows={2} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field label="Data (ex.: Março 2024 · Inverno 2023)" value={e.date} onChange={(v) => updEdit(photo.id, "date", v)} />
                      <Field label="Local (ex.: Porto · Serra da Estrela)" value={e.location} onChange={(v) => updEdit(photo.id, "location", v)} />
                    </div>
                    <Field label="Condições (opcional, ex.: entardecer · luz rasante)" value={e.conditions} onChange={(v) => updEdit(photo.id, "conditions", v)} />
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div>
                      {isNew && (
                        <button onClick={() => handleDelete(photo.id)} disabled={isDeleting}
                          className="font-mono text-[10px] text-red-400/60 hover:text-red-400 uppercase tracking-widest transition-colors disabled:opacity-50">
                          {isDeleting ? "A apagar…" : "Apagar foto"}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {saveErr[photo.id] && <span role="alert" className="text-red-400 text-xs">{saveErr[photo.id]}</span>}
                      {isSaved && <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-widest">✓ {savedTimes[photo.id] ? `guardado às ${savedTimes[photo.id]}` : "Guardado"}</span>}
                      <button onClick={() => save(photo.id)} disabled={isSaving}
                        className="bg-white text-black text-[11px] uppercase tracking-widest px-4 py-1.5 hover:bg-white/90 transition-colors disabled:opacity-50">
                        {isSaving ? "A guardar…" : "Guardar foto"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Caderno section ───────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

const CAT_OPTIONS = [
  { value: "urbanas", label: "Urbanas" },
  { value: "natureza", label: "Natureza" },
  { value: "retratos", label: "Retratos" },
  { value: "iguarias", label: "Iguarias" },
];

type EntryDraft = {
  date: string; location: string; title: string; excerpt: string;
  body: string; photoSrc: string; photoTitle: string;
  relatedCategory: CategorySlug;
};

const emptyDraft = (): EntryDraft => ({
  date: new Date().toISOString().slice(0, 10),
  location: "", title: "", excerpt: "", body: "",
  photoSrc: "", photoTitle: "",
  relatedCategory: "urbanas",
});

function splitIntoParagraphs(text: string): string[] {
  const byDouble = text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  if (byDouble.length > 1) return byDouble;
  return text.split(/\n/).map((s) => s.trim()).filter(Boolean);
}

function autoExcerpt(body: string): string {
  const paras = splitIntoParagraphs(body);
  const first = paras[0] ?? "";
  return first.length > 180 ? first.slice(0, 177) + "…" : first;
}

function NewEntryForm({ password, existingSlugs, onSaved, onCancel }: {
  password: string; existingSlugs: Set<string>; onSaved: () => void; onCancel: () => void;
}) {
  const [d, setD] = useState<EntryDraft>(emptyDraft());
  const [customSlug, setCustomSlug] = useState(false);
  const [customExcerpt, setCustomExcerpt] = useState(false);
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  function upd(field: keyof EntryDraft, val: string) {
    setD((prev) => {
      const next = { ...prev, [field]: val };
      if (field === "title" && !customSlug) setSlug(slugify(val));
      if (field === "body" && !customExcerpt) next.excerpt = autoExcerpt(val);
      return next;
    });
    setErr("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!d.title.trim()) { setErr("Falta o título. Dá um nome à entrada — o texto continua aí."); return; }
    if (!d.body.trim()) { setErr("Falta o texto. Escreve um pouco e guarda outra vez."); return; }
    if (!slug.trim()) { setErr("Falta o endereço da entrada. Ele nasce do título."); return; }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) { setErr("O endereço só pode ter letras minúsculas, números e hífenes."); return; }
    if (existingSlugs.has(slug.trim())) { setErr("Já tenho uma entrada com esse endereço. Muda uma palavra do título — o texto continua aí."); return; }
    if (!d.date.trim()) { setErr("Falta a data da entrada."); return; }
    setSaving(true); setErr("");
    try {
      const paragraphs = splitIntoParagraphs(d.body);
      const excerpt = d.excerpt.trim() || autoExcerpt(d.body);
      const entry: JournalEntry = {
        slug: slug.trim(),
        date: d.date,
        ...(d.location.trim() ? { location: d.location.trim() } : {}),
        title: d.title,
        excerpt,
        body: paragraphs,
        photoSrc: d.photoSrc,
        photoTitle: d.photoTitle,
        relatedCategory: d.relatedCategory,
      };
      await addNewJournalEntry({ data: { password, entry } });
      onSaved();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : SAVE_ERROR);
    } finally { setSaving(false); }
  }

  const wordCount = d.body.trim() ? d.body.trim().split(/\s+/).length : 0;

  return (
    <div className="bg-white/4 border border-white/20 mb-4">
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/60">Nova entrada do Caderno</p>
        <button onClick={onCancel} className="text-white/55 hover:text-white text-lg leading-none transition-colors">×</button>
      </div>

      <form onSubmit={handleSave}>
        {/* Writing area */}
        <div className="px-6 pt-6 pb-4 space-y-4">
          <textarea
            value={d.title}
            onChange={(e) => upd("title", e.target.value)}
            placeholder="Título da entrada…"
            rows={2}
            className="w-full bg-transparent text-white text-2xl font-light placeholder:text-white/40 outline-none resize-none leading-snug"
          />
          <textarea
            value={d.body}
            onChange={(e) => upd("body", e.target.value)}
            placeholder="Escreve livremente. Não precisas de pensar em parágrafos — escreve como escreverias num diário. Podes separar ideias com uma linha em branco ou simplesmente com Enter."
            rows={18}
            className="w-full bg-transparent text-white/85 text-sm leading-relaxed placeholder:text-white/40 outline-none resize-none font-light"
          />
          <div className="flex items-center justify-between border-t border-white/6 pt-3">
            <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest">
              {wordCount > 0 ? `${wordCount} palavras` : ""}
            </p>
          </div>
        </div>

        {/* Excerpt */}
        <div className="px-6 pb-4 space-y-1">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">
              Resumo <span className="text-white/15 normal-case tracking-normal">(aparece no índice)</span>
            </p>
            {customExcerpt && (
              <button type="button" onClick={() => { setCustomExcerpt(false); setD((p) => ({ ...p, excerpt: autoExcerpt(p.body) })); }}
                className="font-mono text-[10px] text-white/55 hover:text-white transition-colors">
                ← gerar do texto
              </button>
            )}
          </div>
          <textarea
            value={d.excerpt}
            onChange={(e) => { setCustomExcerpt(true); upd("excerpt", e.target.value); }}
            rows={2}
            placeholder="Gerado automaticamente do primeiro parágrafo…"
            className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/15 resize-none"
          />
        </div>

        {/* Metadata */}
        <div className="px-6 pb-4 border-t border-white/6 pt-4 space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/40">Detalhes</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">Data *</p>
              <input type="date"
                value={d.date} onChange={(e) => upd("date", e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm font-mono outline-none focus:border-white/30 transition-colors"
              />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">Local</p>
              <input
                value={d.location} onChange={(e) => upd("location", e.target.value)}
                placeholder="Coimbra · Porto"
                className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/15"
              />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">Série</p>
              <select value={d.relatedCategory} onChange={(e) => upd("relatedCategory", e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors">
                {CAT_OPTIONS.map((o) => <option key={o.value} value={o.value} className="bg-[#1a1a18]">{o.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">Legenda da foto</p>
              <input
                value={d.photoTitle} onChange={(e) => upd("photoTitle", e.target.value)}
                placeholder="Opcional"
                className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/15"
              />
            </div>
          </div>
          <ImageField label="Fotografia da entrada" password={password} value={d.photoSrc}
            hint="Opcional. Escolhe do computador ou do telemóvel; eu deixo-a leve no site."
            onChange={(v) => upd("photoSrc", v)} />
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">
              Endereço da entrada <span className="text-white/15 normal-case tracking-normal">(gerado do título)</span>
            </p>
            <div className="flex gap-2">
              <input
                value={slug} onChange={(e) => { setSlug(e.target.value); setCustomSlug(true); }}
                className="flex-1 bg-white/5 border border-white/10 text-white px-3 py-2 text-sm font-mono outline-none focus:border-white/30 transition-colors"
                placeholder="gerado-automaticamente"
              />
              {customSlug && (
                <button type="button" onClick={() => { setSlug(slugify(d.title)); setCustomSlug(false); }}
                  className="font-mono text-[10px] text-white/40 hover:text-white px-3 border border-white/10 transition-colors">
                  Reset
                </button>
              )}
            </div>
            <p className="font-mono text-[10px] text-white/15">rosmaninhofotografia.pt/diario/{slug || "…"}</p>
          </div>
        </div>

        {err && <p className="text-red-400 text-xs px-6 pb-3">{err}</p>}

        <div className="flex items-center justify-end gap-4 px-6 py-4 border-t border-white/8">
          <button type="button" onClick={onCancel} className="font-mono text-[10px] text-white/40 hover:text-white uppercase tracking-widest transition-colors">
            Cancelar
          </button>
          <button type="submit" disabled={saving}
            className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors disabled:opacity-50">
            {saving ? "A guardar…" : "Publicar entrada"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CadernoSection({ password, initial, initialNewSlugs }: {
  password: string; initial: JournalEntry[]; initialNewSlugs: Set<string>;
}) {
  const router = useRouter();
  const [newSlugs, setNewSlugs] = useState<Set<string>>(initialNewSlugs);
  const [showNewForm, setShowNewForm] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, { date: string; location: string; title: string; excerpt: string; body: string; photoTitle: string; photoSrc: string; relatedCategory: string }>>(() => {
    const d: Record<string, { date: string; location: string; title: string; excerpt: string; body: string; photoTitle: string; photoSrc: string; relatedCategory: string }> = {};
    initial.forEach((e) => {
      d[e.slug] = {
        date: e.date, location: e.location ?? "", title: e.title, excerpt: e.excerpt,
        body: e.body.join("\n\n"), photoTitle: e.photoTitle,
        photoSrc: e.photoSrc ?? "",
        relatedCategory: e.relatedCategory,
      };
    });
    return d;
  });
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [savedTimes, setSavedTimes] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<string | null>(null);

  const sorted = [...initial].sort((a, b) => b.date.localeCompare(a.date));

  const [saveErr, setSaveErr] = useState<Record<string, string>>({});
  async function save(slug: string) {
    const e = edits[slug];
    if (!e.title.trim()) { setSaveErr((p) => ({ ...p, [slug]: "Falta o título. Dá um nome à entrada — o texto continua aí." })); return; }
    if (!e.body.trim()) { setSaveErr((p) => ({ ...p, [slug]: "Falta o texto. Escreve um pouco e guarda outra vez." })); return; }
    setSaving(slug); setSaved(null); setSaveErr((p) => ({ ...p, [slug]: "" }));
    try {
      await saveJournalEntry({ data: { password, slug, data: { ...e, body: e.body.split("\n\n").map((s) => s.trim()).filter(Boolean) } } });
      setSaved(slug); setSavedTimes((prev) => ({ ...prev, [slug]: now() })); notifySaved(); router.invalidate();
    } catch (err) { setSaveErr((p) => ({ ...p, [slug]: err instanceof Error ? err.message : SAVE_ERROR })); }
    finally { setSaving(null); }
  }

  async function deleteEntry(slug: string) {
    if (!confirm(`Apagar a entrada "${edits[slug]?.title}"? Esta ação é irreversível.`)) return;
    setDeleting(slug);
    try {
      await deleteNewJournalEntry({ data: { password, slug } });
      setNewSlugs((prev) => { const next = new Set(prev); next.delete(slug); return next; });
      notifySaved();
      router.invalidate();
    } catch { alert("Erro ao apagar."); }
    finally { setDeleting(null); }
  }

  function handleNewSaved() {
    setShowNewForm(false);
    notifySaved();
    router.invalidate();
  }

  return (
    <div className="max-w-3xl">
      <SectionHeader label="Caderno de Matcha — entradas">
        <div className="flex items-center gap-4">
          <p className="font-mono text-[10px] text-white/25 uppercase tracking-widest">{initial.length} entradas</p>
          <button onClick={() => setShowNewForm(true)}
            className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors">
            + Nova entrada
          </button>
        </div>
      </SectionHeader>

      {showNewForm && (
        <NewEntryForm
          password={password}
          existingSlugs={new Set(initial.map((e) => e.slug))}
          onSaved={handleNewSaved}
          onCancel={() => setShowNewForm(false)}
        />
      )}

      <div className="space-y-1">
        {sorted.map((entry) => {
          const isOpen = expanded === entry.slug;
          const e = edits[entry.slug];
          const isSaving = saving === entry.slug;
          const isSaved = saved === entry.slug;
          const isNew = newSlugs.has(entry.slug);
          const isDeleting = deleting === entry.slug;
          if (!e) return null;
          return (
            <div key={entry.slug} className={`bg-white/4 border ${isNew ? "border-white/15" : "border-white/6"}`}>
              <button type="button" onClick={() => setExpanded(isOpen ? null : entry.slug)}
                className="w-full flex items-center gap-4 px-4 py-4 text-left hover:bg-white/6 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-light truncate">{e.title}</p>
                    {isNew && (
                      <span className="font-mono text-[8px] uppercase tracking-widest border border-white/20 text-white/40 px-1.5 py-0.5 shrink-0">Nova</span>
                    )}
                  </div>
                  <p className="font-mono text-[10px] text-white/55 uppercase tracking-widest mt-0.5">{e.date} · {entry.slug}</p>
                </div>
                <span className="text-white/55 text-xs">{isOpen ? "▲" : "▼"}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-5 space-y-3 border-t border-white/8 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Field label="Título" value={e.title} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], title: v } }))} rows={2} />
                    <Field label="Data (AAAA-MM-DD)" value={e.date} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], date: v } }))} mono />
                    <Field label="Local (ex.: Coimbra · Porto · Serra da Estrela)" value={e.location} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], location: v } }))} />
                  </div>
                  <Field label="Excerto (resumo)" value={e.excerpt} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], excerpt: v } }))} rows={3} />
                  <Field label="Corpo (parágrafos separados por linha em branco)" value={e.body} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], body: v } }))} rows={12} />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <SelectField label="Série relacionada" value={e.relatedCategory} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], relatedCategory: v } }))} options={CAT_OPTIONS} />
                    <ImageField label="Fotografia da entrada" password={password} value={e.photoSrc} defaultPreview={entry.photoSrc} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], photoSrc: v } }))} />
                    <Field label="Legenda da foto" value={e.photoTitle} onChange={(v) => setEdits((p) => ({ ...p, [entry.slug]: { ...p[entry.slug], photoTitle: v } }))} />
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/8 mt-2">
                    <div>
                      {isNew && (
                        <button onClick={() => deleteEntry(entry.slug)} disabled={isDeleting}
                          className="font-mono text-[10px] text-red-400/60 hover:text-red-400 uppercase tracking-widest transition-colors disabled:opacity-50">
                          {isDeleting ? "A apagar…" : "Apagar entrada"}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {saveErr[entry.slug] && <span role="alert" className="text-red-400 text-xs">{saveErr[entry.slug]}</span>}
                      {isSaved && <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-widest">✓ {savedTimes[entry.slug] ? `guardado às ${savedTimes[entry.slug]}` : "Guardado"}</span>}
                      <button onClick={() => save(entry.slug)} disabled={isSaving}
                        className="bg-white text-black text-[11px] uppercase tracking-widest px-4 py-1.5 hover:bg-white/90 transition-colors disabled:opacity-50">
                        {isSaving ? "A guardar…" : "Guardar entrada"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Notas & Fragmentos section ────────────────────────────────────────────────

const NOTA_TAGS = ["luz", "cidade", "tempo", "silêncio", "água", "olhar"] as const;
const NOTA_SIZES = ["large", "medium", "small", "fragment"] as const;

const SIZE_LABELS: Record<string, string> = {
  large: "Grande", medium: "Médio", small: "Pequeno", fragment: "Fragmento",
};

function NotasSection({ password, initial }: { password: string; initial: Nota[] }) {
  const router = useRouter();
  const [list, setList] = useState<Nota[]>(initial);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [filterTag, setFilterTag] = useState<string>("todas");
  const [filterSize, setFilterSize] = useState<string>("todos");

  function update(id: string, field: keyof Nota, value: string) {
    setList((prev) => prev.map((n) => n.id === id ? { ...n, [field]: value } : n));
    setOk(false);
  }

  function moveUp(id: string) {
    const i = list.findIndex((n) => n.id === id);
    if (i <= 0) return;
    const next = [...list]; [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setList(next); setOk(false);
  }

  function moveDown(id: string) {
    const i = list.findIndex((n) => n.id === id);
    if (i < 0 || i >= list.length - 1) return;
    const next = [...list]; [next[i], next[i + 1]] = [next[i + 1], next[i]];
    setList(next); setOk(false);
  }

  function addNota(size: Nota["size"] = "medium") {
    const id = `nota-${Date.now()}`;
    setList((prev) => [{ id, text: "", tag: "luz", size }, ...prev]);
    setOk(false); setFilterTag("todas"); setFilterSize("todos");
  }

  function remove(id: string) {
    if (!confirm("Apagar esta nota?")) return;
    setList((prev) => prev.filter((n) => n.id !== id));
    setOk(false);
  }

  async function handleSave() {
    setSaving(true); setOk(false);
    try {
      await saveNotas({ data: { password, notas: list } });
      setOk(true); setSavedAt(now()); notifySaved(); router.invalidate();
    } catch { alert(SAVE_ERROR); }
    finally { setSaving(false); }
  }

  const filtered = list.filter((n) => {
    if (filterTag !== "todas" && n.tag !== filterTag) return false;
    if (filterSize !== "todos" && n.size !== filterSize) return false;
    return true;
  });

  const fragments = list.filter((n) => n.size === "fragment");
  const nonFragments = list.filter((n) => n.size !== "fragment");

  return (
    <div className="max-w-4xl">
      <SectionHeader label="Notas de Campo & Fragmentos">
        <div className="flex items-center gap-3">
          {ok && <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-widest">✓ {savedAt ? `guardado às ${savedAt}` : "Guardado"}</span>}
          <button onClick={handleSave} disabled={saving}
            className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors disabled:opacity-50">
            {saving ? "A guardar…" : "Guardar tudo"}
          </button>
        </div>
      </SectionHeader>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-px bg-white/8 mb-8">
        <div className="bg-[#0e0e0d] px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Total</p>
          <p className="text-white text-xl font-light mt-0.5">{list.length}</p>
        </div>
        <div className="bg-[#0e0e0d] px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Notas</p>
          <p className="text-white text-xl font-light mt-0.5">{nonFragments.length}</p>
        </div>
        <div className="bg-[#0e0e0d] px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Fragmentos</p>
          <p className="text-white text-xl font-light mt-0.5">{fragments.length}</p>
        </div>
        <div className="bg-[#0e0e0d] px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">A editar</p>
          <p className="text-white text-xl font-light mt-0.5">{filtered.length}</p>
        </div>
      </div>

      {/* Add buttons */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button onClick={() => addNota("medium")}
          className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/50 hover:text-white hover:border-white/40 px-4 py-2 transition-colors">
          + Nova nota
        </button>
        <button onClick={() => addNota("fragment")}
          className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/50 hover:text-white hover:border-white/40 px-4 py-2 transition-colors">
          + Novo fragmento
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-5 flex-wrap">
        <div className="flex gap-1">
          {(["todas", ...NOTA_TAGS] as string[]).map((t) => (
            <button key={t} onClick={() => setFilterTag(t)}
              className={`font-mono text-[10px] uppercase tracking-widest border px-3 py-1 transition-colors ${filterTag === t ? "bg-white text-black border-white" : "border-white/15 text-white/40 hover:border-white/30"}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {(["todos", ...NOTA_SIZES] as string[]).map((s) => (
            <button key={s} onClick={() => setFilterSize(s)}
              className={`font-mono text-[10px] uppercase tracking-widest border px-3 py-1 transition-colors ${filterSize === s ? "bg-white text-black border-white" : "border-white/15 text-white/40 hover:border-white/30"}`}>
              {s === "todos" ? "todos" : SIZE_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <p className="font-mono text-[10px] text-white/25 uppercase tracking-widest py-8 text-center">Nenhuma nota com estes filtros.</p>
      )}

      <div className="space-y-2">
        {filtered.map((nota) => {
          const globalIdx = list.findIndex((n) => n.id === nota.id);
          return (
            <div key={nota.id} className={`bg-white/4 border p-4 space-y-3 ${nota.size === "fragment" ? "border-white/12" : "border-white/6"}`}>
              <div className="flex items-start gap-3">
                <div className="flex flex-col gap-0.5 shrink-0 mt-1">
                  <button onClick={() => moveUp(nota.id)} disabled={globalIdx === 0} className="text-white/55 hover:text-white disabled:opacity-10 text-xs px-1">↑</button>
                  <button onClick={() => moveDown(nota.id)} disabled={globalIdx === list.length - 1} className="text-white/55 hover:text-white disabled:opacity-10 text-xs px-1">↓</button>
                </div>
                <div className="flex-1 space-y-2">
                  <textarea
                    value={nota.text} rows={nota.size === "fragment" ? 2 : 3}
                    onChange={(e) => update(nota.id, "text", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 resize-none"
                    placeholder={nota.size === "fragment" ? "Fragmento breve…" : "Texto da nota…"}
                  />
                  <div className="flex gap-3 flex-wrap">
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Tag</p>
                      <select value={nota.tag} onChange={(e) => update(nota.id, "tag", e.target.value)}
                        className="bg-white/5 border border-white/10 text-white text-xs px-2 py-1.5 outline-none focus:border-white/30">
                        {NOTA_TAGS.map((t) => <option key={t} value={t} className="bg-[#1a1a18]">{t}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Tamanho</p>
                      <select value={nota.size} onChange={(e) => update(nota.id, "size", e.target.value)}
                        className="bg-white/5 border border-white/10 text-white text-xs px-2 py-1.5 outline-none focus:border-white/30">
                        {NOTA_SIZES.map((s) => <option key={s} value={s} className="bg-[#1a1a18]">{SIZE_LABELS[s]}</option>)}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <span className={`font-mono text-[8px] uppercase tracking-widest border px-1.5 py-0.5 ${nota.size === "fragment" ? "border-white/15 text-white/55" : "border-white/10 text-white/40"}`}>
                        #{globalIdx + 1}
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={() => remove(nota.id)} className="shrink-0 text-white/40 hover:text-red-400 transition-colors text-lg leading-none mt-1">×</button>
              </div>
            </div>
          );
        })}
      </div>

      {list.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button onClick={handleSave} disabled={saving}
            className="bg-white text-black text-[11px] uppercase tracking-widest px-6 py-2.5 hover:bg-white/90 transition-colors disabled:opacity-50">
            {saving ? "A guardar…" : "Guardar todas as notas"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Homepage section ──────────────────────────────────────────────────────────

function HomepageSection({ password, initial }: { password: string; initial: HomepageConfig }) {
  const D = HOMEPAGE_DEFAULTS;
  // Hero
  const [heroImage, setHeroImage] = useState(initial.heroImage ?? D.heroImage);
  // Imagens editáveis
  const [autoraImage, setAutoraImage] = useState(initial.autoraImage ?? D.autoraImage);
  const [darkroomImages, setDarkroomImages] = useState<string[]>(
    () => DARKROOM_DEFAULTS.map((_, i) => initial.darkroomImages?.[i] ?? "")
  );
  const [filmFramesImages, setFilmFramesImages] = useState<string[]>(
    () => FILMFRAME_DEFAULTS.map((_, i) => initial.filmFramesImages?.[i] ?? "")
  );
  const [tagline, setTagline] = useState(initial.heroTagline ?? D.heroTagline);
  const [headline1, setHeadline1] = useState(initial.heroHeadlinePart1 ?? D.heroHeadlinePart1);
  const [headlineItalic, setHeadlineItalic] = useState(initial.heroHeadlineItalicWord ?? D.heroHeadlineItalicWord);
  const [headline2, setHeadline2] = useState(initial.heroHeadlinePart2 ?? D.heroHeadlinePart2);
  const [subtitle, setSubtitle] = useState(initial.heroSubtitle ?? D.heroSubtitle);
  const [archiveW, setArchiveW] = useState(initial.archiveWhisper ?? D.archiveWhisper);
  const [coordsW, setCoordsW] = useState(initial.coordinatesWhisper ?? D.coordinatesWhisper);
  const [volumeLabel, setVolumeLabel] = useState(initial.heroVolumeLabel ?? D.heroVolumeLabel);
  const [coordsLabel, setCoordsLabel] = useState(initial.heroCoordinatesLabel ?? D.heroCoordinatesLabel);
  const [yearLabel, setYearLabel] = useState(initial.heroYearLabel ?? D.heroYearLabel);
  const [scrollHint, setScrollHint] = useState(initial.heroScrollHint ?? D.heroScrollHint);
  const [cta1, setCta1] = useState(initial.heroCta1 ?? D.heroCta1);
  const [cta2, setCta2] = useState(initial.heroCta2 ?? D.heroCta2);
  // Manifesto
  const [manifesto, setManifesto] = useState(initial.manifestoText ?? D.manifestoText);
  // Autora
  const [autoraTL1, setAutoraTL1] = useState(initial.autoraTituloLine1 ?? D.autoraTituloLine1);
  const [autoraTItalic, setAutoraTItalic] = useState(initial.autoraTituloItalic ?? D.autoraTituloItalic);
  const [autoraTL2, setAutoraTL2] = useState(initial.autoraTituloLine2 ?? D.autoraTituloLine2);
  const [p1, setP1] = useState(initial.autoraP1 ?? D.autoraP1);
  const [p2, setP2] = useState(initial.autoraP2 ?? D.autoraP2);
  const [autoraW, setAutoraW] = useState(initial.autoraWhisper ?? D.autoraWhisper);
  const [autoraLink, setAutoraLink] = useState(initial.autoraLink ?? D.autoraLink);
  // Fragmentos
  const [fragTL1, setFragTL1] = useState(initial.fragmentosTituloLine1 ?? D.fragmentosTituloLine1);
  const [fragTItalic, setFragTItalic] = useState(initial.fragmentosTituloItalic ?? D.fragmentosTituloItalic);
  const [fragSub, setFragSub] = useState(initial.fragmentosSubtitulo ?? D.fragmentosSubtitulo);
  const [fragLink, setFragLink] = useState(initial.fragmentosLink ?? D.fragmentosLink);
  // Citação
  const [citacao, setCitacao] = useState(initial.citacao ?? D.citacao);
  const [citacaoW, setCitacaoW] = useState(initial.citacaoWhisper ?? D.citacaoWhisper);
  const [citacaoFN, setCitacaoFN] = useState(initial.citacaoFootnote ?? D.citacaoFootnote);
  // Contactos
  const [contTL1, setContTL1] = useState(initial.contactosTituloLine1 ?? D.contactosTituloLine1);
  const [contTItalic, setContTItalic] = useState(initial.contactosTituloItalic ?? D.contactosTituloItalic);
  const [contSub, setContSub] = useState(initial.contactosSubtexto ?? D.contactosSubtexto);
  // Sala de revelação
  const [salaHint, setSalaHint] = useState(initial.salaHint ?? D.salaHint);
  const [salaSubhint, setSalaSubhint] = useState(initial.salaSubhint ?? D.salaSubhint);
  // Diálogo
  const [dialogoWhisper, setDialogoWhisper] = useState(initial.dialogoWhisper ?? D.dialogoWhisper);
  const [dialogoTAntes, setDialogoTAntes] = useState(initial.dialogoTituloAntes ?? D.dialogoTituloAntes);
  const [dialogoTItalic, setDialogoTItalic] = useState(initial.dialogoTituloItalic ?? D.dialogoTituloItalic);
  const [dialogoTDepois, setDialogoTDepois] = useState(initial.dialogoTituloDepois ?? D.dialogoTituloDepois);
  const [dialogoTexto, setDialogoTexto] = useState(initial.dialogoTexto ?? D.dialogoTexto);
  const [dialogoCta, setDialogoCta] = useState(initial.dialogoCta ?? D.dialogoCta);
  // Nota pessoal
  const [notaL1, setNotaL1] = useState(initial.notaPessoalLinha1 ?? D.notaPessoalLinha1);
  const [notaL2, setNotaL2] = useState(initial.notaPessoalLinha2 ?? D.notaPessoalLinha2);
  const [notaAutor, setNotaAutor] = useState(initial.notaPessoalAutor ?? D.notaPessoalAutor);
  const [notaWhisper, setNotaWhisper] = useState(initial.notaPessoalWhisper ?? D.notaPessoalWhisper);

  const { save: pub, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Homepage");
  function save(id: string, payload: Partial<HomepageConfig>) {
    pub(id, () => saveHomepageTexts({ data: { password, ...payload } }));
  }

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Homepage" />

      {/* ── Hero ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Hero — secção inicial</p>
        <ImageField label="Imagem de fundo (hero)" hint="a fotografia grande no topo da página inicial"
          value={heroImage} defaultPreview={portoStreet}
          onChange={(v) => { setHeroImage(v); setSaved(null); }} password={password} />
        <FreeBlock label="Tagline" hint="linha pequena acima do título · ex.: 'Arquivo lento · Coimbra'"
          value={tagline} onChange={setTagline} rows={1} />
        <div className="border-t border-white/8 pt-4 space-y-3">
          <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Título grande</p>
          <FreeBlock label="Linha 1 (texto normal)" hint="ex.: 'Onde o tempo'" value={headline1} onChange={setHeadline1} rows={1} />
          <FreeBlock label="Palavra em itálico cobre" hint="ex.: 'para'" value={headlineItalic} onChange={setHeadlineItalic} rows={1} />
          <FreeBlock label="Continuação" hint="ex.: ', e a emoção fica.'" value={headline2} onChange={setHeadline2} rows={1} />
        </div>
        <FreeBlock label="Subtítulo" hint="parágrafo abaixo do título grande"
          value={subtitle} onChange={(v) => { setSubtitle(v); setSaved(null); }} rows={3} />
        <div className="border-t border-white/8 pt-4 space-y-3">
          <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Metadados (barra superior do hero)</p>
          <div className="grid grid-cols-3 gap-3">
            <FreeBlock label="Esquerda" hint="ex.: 'N.º 001 · Vol. I'" value={volumeLabel} onChange={setVolumeLabel} rows={1} />
            <FreeBlock label="Centro" hint="ex.: '40°12'N · 8°25'W'" value={coordsLabel} onChange={setCoordsLabel} rows={1} />
            <FreeBlock label="Direita" hint="ex.: 'Coimbra'" value={yearLabel} onChange={setYearLabel} rows={1} />
          </div>
        </div>
        <div className="border-t border-white/8 pt-4 space-y-3">
          <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Whispers (manifesto)</p>
          <div className="grid grid-cols-2 gap-3">
            <FreeBlock label="Whisper esquerdo" hint="ex.: 'arquivo de instantes · Coimbra —'" value={archiveW} onChange={setArchiveW} rows={1} />
            <FreeBlock label="Whisper direito" hint="ex.: '40°12′N · 8°25′O'" value={coordsW} onChange={setCoordsW} rows={1} />
          </div>
        </div>
        <div className="border-t border-white/8 pt-4 space-y-3">
          <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Botões e dica de scroll</p>
          <div className="grid grid-cols-2 gap-3">
            <FreeBlock label="Botão 1 (fantasma)" hint="ex.: 'Fragmentos'" value={cta1} onChange={setCta1} rows={1} />
            <FreeBlock label="Botão 2 (cobre)" hint="ex.: 'Ler diário'" value={cta2} onChange={setCta2} rows={1} />
          </div>
          <FreeBlock label="Dica de scroll" hint="ex.: 'desce devagar ↓'" value={scrollHint} onChange={setScrollHint} rows={1} />
        </div>
        <SaveRow id="hero" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("hero", {
            heroImage,
            heroTagline: tagline, heroSubtitle: subtitle,
            heroHeadlinePart1: headline1, heroHeadlineItalicWord: headlineItalic, heroHeadlinePart2: headline2,
            archiveWhisper: archiveW, coordinatesWhisper: coordsW,
            heroVolumeLabel: volumeLabel, heroCoordinatesLabel: coordsLabel, heroYearLabel: yearLabel,
            heroScrollHint: scrollHint, heroCta1: cta1, heroCta2: cta2,
          })} />
      </div>

      {/* ── Manifesto ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 01 — Manifesto</p>
        <FreeBlock label="Texto do manifesto" hint="frase grande após o hero"
          value={manifesto} onChange={(v) => { setManifesto(v); setSaved(null); }} rows={5}
          placeholder="Não fotografo para mostrar — fotografo para demorar…" />
        <SaveRow id="manifesto" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("manifesto", { manifestoText: manifesto })} />
      </div>

      {/* ── Autora ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 02 — Autora (bloco creme)</p>
        <ImageField label="Retrato da autora" hint="a fotografia grande ao lado do texto da autora"
          value={autoraImage} defaultPreview={villageAlley}
          onChange={(v) => { setAutoraImage(v); setSaved(null); }} password={password} />
        <div className="space-y-3">
          <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest">Título da secção</p>
          <div className="grid grid-cols-3 gap-3">
            <FreeBlock label="Linha 1" hint="ex.: 'Nunca apenas'" value={autoraTL1} onChange={setAutoraTL1} rows={1} />
            <FreeBlock label="Palavra itálico cobre" hint="ex.: 'tirar'" value={autoraTItalic} onChange={setAutoraTItalic} rows={1} />
            <FreeBlock label="Linha 3" hint="ex.: 'fotografias.'" value={autoraTL2} onChange={setAutoraTL2} rows={1} />
          </div>
        </div>
        <FreeBlock label="Parágrafo 1" value={p1}
          onChange={(v) => { setP1(v); setSaved(null); }} rows={3}
          placeholder="A fotografia tornou-se a minha forma de guardar emoções…" />
        <FreeBlock label="Parágrafo 2" value={p2}
          onChange={(v) => { setP2(v); setSaved(null); }} rows={3}
          placeholder="Não procuro o perfeito. Procuro o verdadeiro…" />
        <div className="grid grid-cols-2 gap-3">
          <FreeBlock label="Whisper" hint="ex.: 'observação contínua · quatro séries abertas'" value={autoraW} onChange={setAutoraW} rows={1} />
          <FreeBlock label="Link 'Conhecer a autora'" hint="texto do link para /sobre" value={autoraLink} onChange={setAutoraLink} rows={1} />
        </div>
        <SaveRow id="autora-home" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("autora-home", {
            autoraImage,
            autoraTituloLine1: autoraTL1, autoraTituloItalic: autoraTItalic, autoraTituloLine2: autoraTL2,
            autoraP1: p1, autoraP2: p2, autoraWhisper: autoraW, autoraLink,
          })} />
      </div>

      {/* ── Fragmentos ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 03 — Fragmentos (séries)</p>
        <div className="grid grid-cols-2 gap-3">
          <FreeBlock label="Título linha 1" hint="ex.: 'Quatro maneiras'" value={fragTL1} onChange={setFragTL1} rows={1} />
          <FreeBlock label="Itálico cobre" hint="ex.: 'de olhar'" value={fragTItalic} onChange={setFragTItalic} rows={1} />
        </div>
        <FreeBlock label="Subtítulo" hint="linha descritiva das 4 séries" value={fragSub}
          onChange={(v) => { setFragSub(v); setSaved(null); }} rows={2} />
        <FreeBlock label="Link 'Ver Fragmentos'" hint="ex.: 'Ver os Fragmentos →'" value={fragLink} onChange={setFragLink} rows={1} />
        <SaveRow id="fragmentos" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("fragmentos", {
            fragmentosTituloLine1: fragTL1, fragmentosTituloItalic: fragTItalic,
            fragmentosSubtitulo: fragSub, fragmentosLink: fragLink,
          })} />
      </div>

      {/* ── Citação ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Citação (bloco central)</p>
        <FreeBlock label="Citação" hint="frase em itálico grande no centro da página" value={citacao}
          onChange={(v) => { setCitacao(v); setSaved(null); }} rows={4}
          placeholder="Às vezes passo dez minutos à frente de uma esquina…" />
        <FreeBlock label="Whisper" hint="ex.: 'observação contínua · sem destino fixo'" value={citacaoW} onChange={setCitacaoW} rows={1} />
        <FreeBlock label="Nota de rodapé" hint="linha pequena com botanical mark" value={citacaoFN} onChange={setCitacaoFN} rows={1} />
        <SaveRow id="citacao" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("citacao", { citacao, citacaoWhisper: citacaoW, citacaoFootnote: citacaoFN })} />
      </div>

      {/* ── Contactos (film strip) ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ — Contactos (tira de filme)</p>
        <div className="grid grid-cols-2 gap-3">
          <FreeBlock label="Título linha 1" hint="ex.: 'O arquivo em'" value={contTL1} onChange={setContTL1} rows={1} />
          <FreeBlock label="Itálico cobre" hint="ex.: 'tira de filme'" value={contTItalic} onChange={setContTItalic} rows={1} />
        </div>
        <FreeBlock label="Subtexto (lado direito)" hint="usa \\n para quebra de linha · ex.: 'cada frame,\\numa decisão'"
          value={contSub} onChange={setContSub} rows={2} />
        <SaveRow id="contactos-strip" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("contactos-strip", {
            contactosTituloLine1: contTL1, contactosTituloItalic: contTItalic, contactosSubtexto: contSub,
          })} />
      </div>

      {/* ── Sala de revelação ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Sala de revelação (efeito torch)</p>
        <div className="grid grid-cols-2 gap-3">
          <FreeBlock label="Frase principal" hint="ex.: 'Entra no escuro.'" value={salaHint} onChange={setSalaHint} rows={1} />
          <FreeBlock label="Instrução (pequena)" hint="ex.: 'move o cursor para revelar'" value={salaSubhint} onChange={setSalaSubhint} rows={1} />
        </div>
        <SaveRow id="sala" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("sala", { salaHint, salaSubhint })} />
      </div>

      {/* ── Galeria da câmara escura ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Galeria da câmara escura (8 imagens)</p>
        <p className="font-mono text-[10px] text-white/40 -mt-3">uma destas aparece aleatoriamente na secção da sala de revelação</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DARKROOM_DEFAULTS.map((def, i) => (
            <ImageField key={i} label={`Imagem ${i + 1}`}
              value={darkroomImages[i] ?? ""} defaultPreview={def}
              onChange={(v) => { setDarkroomImages((prev) => { const a = [...prev]; a[i] = v; return a; }); setSaved(null); }}
              password={password} />
          ))}
        </div>
        <SaveRow id="darkroom-imgs" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("darkroom-imgs", { darkroomImages })} />
      </div>

      {/* ── Galeria da tira de filme ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Galeria da tira de filme (8 imagens)</p>
        <p className="font-mono text-[10px] text-white/40 -mt-3">a tira de filme horizontal com lightbox, na secção Contactos</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FILMFRAME_DEFAULTS.map((def, i) => (
            <ImageField key={i} label={`Frame ${i + 1}`}
              value={filmFramesImages[i] ?? ""} defaultPreview={def}
              onChange={(v) => { setFilmFramesImages((prev) => { const a = [...prev]; a[i] = v; return a; }); setSaved(null); }}
              password={password} />
          ))}
        </div>
        <SaveRow id="filmframes-imgs" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("filmframes-imgs", { filmFramesImages })} />
      </div>

      {/* ── Diálogo ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 05 — Diálogo (secção de contacto)</p>
        <FreeBlock label="Whisper" hint="ex.: 'escreve devagar · há uma conversa possível'" value={dialogoWhisper} onChange={setDialogoWhisper} rows={1} />
        <div className="grid grid-cols-3 gap-3">
          <FreeBlock label="Título antes" hint="ex.: 'Se quiseres'" value={dialogoTAntes} onChange={setDialogoTAntes} rows={1} />
          <FreeBlock label="Itálico cobre" hint="ex.: 'falar'" value={dialogoTItalic} onChange={setDialogoTItalic} rows={1} />
          <FreeBlock label="Título depois" hint="ex.: ', escreve devagar.'" value={dialogoTDepois} onChange={setDialogoTDepois} rows={1} />
        </div>
        <FreeBlock label="Texto descritivo" hint="parágrafo abaixo do título"
          value={dialogoTexto} onChange={(v) => { setDialogoTexto(v); setSaved(null); }} rows={3}
          placeholder="Não há tabelas nem pacotes…" />
        <FreeBlock label="Texto do botão" hint="ex.: 'Iniciar diálogo'" value={dialogoCta} onChange={setDialogoCta} rows={1} />
        <SaveRow id="dialogo" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("dialogo", {
            dialogoWhisper, dialogoTituloAntes: dialogoTAntes,
            dialogoTituloItalic: dialogoTItalic, dialogoTituloDepois: dialogoTDepois,
            dialogoTexto, dialogoCta,
          })} />
      </div>

      {/* ── Nota pessoal ── */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Nota pessoal (bloco creme final)</p>
        <FreeBlock label="Frase principal (itálico grande)" hint="ex.: 'Este sítio é o meu caderno aberto —'"
          value={notaL1} onChange={setNotaL1} rows={2} />
        <FreeBlock label="Frase secundária (display menor)" hint="ex.: 'sem clientes, sem pressa, só atenção ao que insiste em ficar.'"
          value={notaL2} onChange={setNotaL2} rows={2} />
        <FreeBlock label="Assinatura" hint="ex.: 'L.R. · Coimbra'" value={notaAutor} onChange={setNotaAutor} rows={1} />
        <FreeBlock label="Whisper final" hint="ex.: 'este sítio tem camadas. como tudo o que vale a pena.'" value={notaWhisper} onChange={setNotaWhisper} rows={1} />
        <SaveRow id="nota-pessoal" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("nota-pessoal", {
            notaPessoalLinha1: notaL1, notaPessoalLinha2: notaL2,
            notaPessoalAutor: notaAutor, notaPessoalWhisper: notaWhisper,
          })} />
      </div>

    </div>
    </PubProvider>
  );
}

// ── Autora section ────────────────────────────────────────────────────────────

// ── Shared save hook (DB + auto git push) ────────────────────────────────────

const PubCtx = createContext<{
  pubStatus: Record<string, "idle" | "pushing" | "ok" | "error">;
  pubHash: Record<string, string>;
}>({ pubStatus: {}, pubHash: {} });

function useSave(password: string, sectionLabel: string) {
  const router = useRouter();
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [savedTime, setSavedTime] = useState("");
  const [pubStatus, setPubStatus] = useState<Record<string, "idle" | "pushing" | "ok" | "error">>({});
  const [pubHash, setPubHash] = useState<Record<string, string>>({});

  async function save(id: string, saveFn: () => Promise<unknown>) {
    setSaving(id);
    setSaved(null);
    setPubStatus((p) => ({ ...p, [id]: "idle" }));
    try {
      await saveFn();
      notifySaved();
      setSaved(id);
      setSavedTime(now());
      router.invalidate();
      // On the live site the save above is already public (written straight to
      // the database), and git is not available. Skip the push there so no
      // spurious "GitHub: falhou" message appears.
      if (import.meta.env.PROD) return;
      setPubStatus((p) => ({ ...p, [id]: "pushing" }));
      try {
        const res = await gitCommitAndPush({
          data: { password, message: `${sectionLabel} — ${new Date().toLocaleDateString("pt-PT")}` },
        });
        setPubStatus((p) => ({ ...p, [id]: "ok" }));
        if (res.commitHash) setPubHash((p) => ({ ...p, [id]: res.commitHash! }));
      } catch {
        setPubStatus((p) => ({ ...p, [id]: "error" }));
      }
    } catch {
      alert(SAVE_ERROR);
    } finally {
      setSaving(null);
    }
  }

  function PubProvider({ children }: { children: ReactNode }) {
    return <PubCtx.Provider value={{ pubStatus, pubHash }}>{children}</PubCtx.Provider>;
  }

  return { save, saving, saved, setSaved, savedTime, PubProvider };
}

// ── Shared components ─────────────────────────────────────────────────────────

function FreeBlock({
  label, hint, value, onChange, rows = 6, placeholder,
}: {
  label: string; hint?: string; value: string; onChange: (v: string) => void;
  rows?: number; placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline gap-3">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">{label}</p>
        {hint && <p className="font-mono text-[10px] text-white/40 normal-case tracking-normal">{hint}</p>}
      </div>
      <textarea
        value={value} onChange={(e) => onChange(e.target.value)} rows={rows}
        placeholder={placeholder}
        className="w-full bg-transparent text-white/85 text-sm leading-relaxed placeholder:text-white/15 outline-none resize-none font-light border-b border-white/8 pb-2 focus:border-white/20 transition-colors"
      />
    </div>
  );
}

function SaveRow({ id, saving, saved, onSave, savedTime }: { id: string; saving: string | null; saved: string | null; onSave: () => void; savedTime?: string }) {
  const { pubStatus, pubHash } = useContext(PubCtx);
  const ps = pubStatus[id] ?? "idle";
  const ph = pubHash[id];
  return (
    <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/8 flex-wrap">
      {saved === id && (
        <span className="font-mono text-[10px] text-emerald-400 flex items-center gap-2 flex-wrap">
          ✓ {savedTime ? `guardado às ${savedTime}` : "guardado"}
          {ps === "pushing" && <span className="text-white/55 animate-pulse">· ↑ a publicar…</span>}
          {ps === "ok" && (
            <span className="flex items-center gap-1.5">
              · publicado no GitHub
              {ph && <code className="text-emerald-300/50 text-[8px] border border-emerald-500/20 px-1 py-0.5 rounded">{ph}</code>}
            </span>
          )}
          {ps === "error" && <span className="text-amber-400/60">· ↑ GitHub: falhou</span>}
        </span>
      )}
      <button onClick={onSave} disabled={saving === id}
        className="bg-white text-black text-[11px] uppercase tracking-widest px-4 py-1.5 hover:bg-white/90 transition-colors disabled:opacity-50">
        {saving === id ? "A guardar…" : "Guardar"}
      </button>
    </div>
  );
}

function AutoraSection({ password, initial }: { password: string; initial: SobreConfig }) {
  const [introText, setIntroText] = useState(() => initial.introParagraphs.join("\n\n"));
  const [introQuote, setIntroQuote] = useState(initial.introQuote);

  const [guardarTitulo, setGuardarTitulo] = useState(initial.secaoGuardarTitulo);
  const [guardarTexto, setGuardarTexto] = useState(initial.secaoGuardarTexto);
  const [guardarCitacao, setGuardarCitacao] = useState(initial.secaoGuardarCitacao);

  const [verdadeirasText, setVerdadeirasText] = useState(
    () => [initial.secaoVerdadeirasTexto1, initial.secaoVerdadeirasTexto2].filter(Boolean).join("\n\n")
  );
  const [detalheText, setDetalheText] = useState(
    () => [initial.secaoDetalheTexto1, initial.secaoDetalheTexto2].filter(Boolean).join("\n\n")
  );

  const [percurso, setPercurso] = useState(initial.percurso);
  const [constancias, setConstancias] = useState(initial.pequenasConstancias);
  const [ritmos, setRitmos] = useState(initial.ritmos);
  const [visitadas, setVisitadas] = useState(initial.cartografiaVisitadas);
  const [sonhadas, setSonhadas] = useState(initial.cartografiaSonhadas);

  const [aberturaImage, setAberturaImage] = useState(initial.aberturaImage ?? "");
  const [comecoImage, setComecoImage] = useState(initial.comecoImage ?? "");
  const [detalheImage, setDetalheImage] = useState(initial.detalheImage ?? "");
  const [intermediaImage1, setIntermediaImage1] = useState(initial.intermediaImage1 ?? "");
  const [intermediaImage2, setIntermediaImage2] = useState(initial.intermediaImage2 ?? "");

  const [aberturaCaption, setAberturaCaption] = useState(initial.aberturaCaption ?? "");
  const [comecoCaption, setComecoCaption] = useState(initial.comecoCaption ?? "");
  const [detalheCaption, setDetalheCaption] = useState(initial.detalheCaption ?? "");
  const [intermediaCaption1, setIntermediaCaption1] = useState(initial.intermediaCaption1 ?? "");
  const [intermediaCaption2, setIntermediaCaption2] = useState(initial.intermediaCaption2 ?? "");

  const { save: pub, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Autora");
  function save(id: string, payload: Partial<SobreConfig>) {
    pub(id, () => saveSobreTexts({ data: { password, ...payload } }));
  }

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Página da Autora" />

      {/* Imagens da página */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Imagens da página (5 imagens)</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageField label="Imagem de abertura" hint="a fotografia larga no topo, após a introdução"
            value={aberturaImage} defaultPreview={portoRuaCalcada}
            onChange={(v) => { setAberturaImage(v); setSaved(null); }} password={password} />
          <ImageField label="Imagem — § 01 O começo" hint="a fotografia vertical ao lado do texto"
            value={comecoImage} defaultPreview={farolPeniche}
            onChange={(v) => { setComecoImage(v); setSaved(null); }} password={password} />
          <ImageField label="Imagem — § 02 O detalhe" hint="a fotografia na secção escura"
            value={detalheImage} defaultPreview={portoDouroBarca}
            onChange={(v) => { setDetalheImage(v); setSaved(null); }} password={password} />
          <ImageField label="Imagem intermédia (esquerda)"
            value={intermediaImage1} defaultPreview={portoAzulejos}
            onChange={(v) => { setIntermediaImage1(v); setSaved(null); }} password={password} />
          <ImageField label="Imagem intermédia (direita)"
            value={intermediaImage2} defaultPreview={marTetrapodos}
            onChange={(v) => { setIntermediaImage2(v); setSaved(null); }} password={password} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FreeBlock label="Legenda — abertura" value={aberturaCaption}
            onChange={(v) => { setAberturaCaption(v); setSaved(null); }} rows={1} />
          <FreeBlock label="Legenda — O começo" value={comecoCaption}
            onChange={(v) => { setComecoCaption(v); setSaved(null); }} rows={1} />
          <FreeBlock label="Legenda — O detalhe" value={detalheCaption}
            onChange={(v) => { setDetalheCaption(v); setSaved(null); }} rows={1} />
          <FreeBlock label="Legenda — intermédia esquerda" value={intermediaCaption1}
            onChange={(v) => { setIntermediaCaption1(v); setSaved(null); }} rows={1} />
          <FreeBlock label="Legenda — intermédia direita" value={intermediaCaption2}
            onChange={(v) => { setIntermediaCaption2(v); setSaved(null); }} rows={1} />
        </div>
        <SaveRow id="imagens-sobre" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("imagens-sobre", {
            aberturaImage, comecoImage, detalheImage, intermediaImage1, intermediaImage2,
            aberturaCaption, comecoCaption, detalheCaption, intermediaCaption1, intermediaCaption2,
          })} />
      </div>

      {/* Intro */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Texto de abertura</p>
        <FreeBlock
          label="Parágrafos"
          hint="escreve livremente — separa com Enter ou linha em branco"
          value={introText}
          onChange={(v) => { setIntroText(v); setSaved(null); }}
          rows={8}
          placeholder="Nem sempre sei explicar quem sou de forma direta…"
        />
        <FreeBlock
          label="Citação em destaque"
          hint="aparece em itálico abaixo dos parágrafos"
          value={introQuote}
          onChange={(v) => { setIntroQuote(v); setSaved(null); }}
          rows={2}
        />
        <SaveRow id="intro" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("intro", {
            introParagraphs: splitIntoParagraphs(introText),
            introQuote,
          })}
        />
      </div>

      {/* §01 Guardar */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 01 — Guardar</p>
        <FreeBlock label="Título da secção" value={guardarTitulo}
          onChange={(v) => { setGuardarTitulo(v); setSaved(null); }} rows={2}
          placeholder="Guardar o que não espera." />
        <FreeBlock label="Texto principal" hint="escreve à vontade"
          value={guardarTexto} onChange={(v) => { setGuardarTexto(v); setSaved(null); }} rows={5}
          placeholder="A fotografia é a forma que encontrei…" />
        <FreeBlock label="Frase em destaque" hint="aparece em itálico, entre aspas"
          value={guardarCitacao} onChange={(v) => { setGuardarCitacao(v); setSaved(null); }} rows={2} />
        <SaveRow id="guardar" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("guardar", {
            secaoGuardarTitulo: guardarTitulo,
            secaoGuardarTexto: guardarTexto,
            secaoGuardarCitacao: guardarCitacao,
          })}
        />
      </div>

      {/* §01 Guardar — continuação (antigas Verdadeiras, fundidas) */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 01 — Guardar, continuação</p>
        <FreeBlock
          label="Texto"
          hint="dois parágrafos — separa com linha em branco"
          value={verdadeirasText}
          onChange={(v) => { setVerdadeirasText(v); setSaved(null); }}
          rows={7}
          placeholder={"Não procuro o perfeito. Procuro o verdadeiro…\n\nAntes de pegar na câmara, observo…"}
        />
        <SaveRow id="verdadeiras" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => {
            const parts = splitIntoParagraphs(verdadeirasText);
            save("verdadeiras", {
              secaoVerdadeirasTexto1: parts[0] ?? "",
              secaoVerdadeirasTexto2: parts[1] ?? "",
            });
          }}
        />
      </div>

      {/* §02 O detalhe */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 02 — O detalhe</p>
        <FreeBlock
          label="Texto"
          hint="dois parágrafos — separa com linha em branco"
          value={detalheText}
          onChange={(v) => { setDetalheText(v); setSaved(null); }}
          rows={7}
          placeholder={"Passo tempo a pensar numa sombra…\n\nAo mesmo tempo, não quero que se note o esforço…"}
        />
        <SaveRow id="detalhe" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => {
            const parts = splitIntoParagraphs(detalheText);
            save("detalhe", {
              secaoDetalheTexto1: parts[0] ?? "",
              secaoDetalheTexto2: parts[1] ?? "",
            });
          }}
        />
      </div>

      {/* §03 Percurso */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 03 — Percurso (sem datas)</p>
          <button onClick={() => setPercurso((p) => [...p, { ano: "", titulo: "", texto: "" }])}
            className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/40 hover:text-white hover:border-white/40 px-3 py-1 transition-colors">
            + Adicionar
          </button>
        </div>
        {percurso.map((item, i) => (
          <div key={i} className="border-t border-white/8 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] text-white/25">Entrada {i + 1}</p>
              <button onClick={() => { if (!confirm("Remover?")) return; setPercurso((p) => p.filter((_, j) => j !== i)); setSaved(null); }}
                className="text-white/40 hover:text-red-400 text-sm transition-colors">×</button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Título</p>
                <input value={item.titulo} onChange={(e) => { const a = [...percurso]; a[i] = { ...a[i], titulo: e.target.value }; setPercurso(a); setSaved(null); }}
                  className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors" />
              </div>
            </div>
            <FreeBlock label="Texto" value={item.texto} rows={3}
              onChange={(v) => { const a = [...percurso]; a[i] = { ...a[i], texto: v }; setPercurso(a); setSaved(null); }} />
          </div>
        ))}
        <SaveRow id="percurso" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("percurso", { percurso })} />
      </div>

      {/* §05 Pequenas constâncias */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 05 — Pequenas constâncias</p>
          <button onClick={() => setConstancias((p) => [...p, { titulo: "", texto: "" }])}
            className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/40 hover:text-white hover:border-white/40 px-3 py-1 transition-colors">
            + Adicionar
          </button>
        </div>
        {constancias.map((item, i) => (
          <div key={i} className="border-t border-white/8 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] text-white/25">Constância {i + 1}</p>
              <button onClick={() => { if (!confirm("Remover?")) return; setConstancias((p) => p.filter((_, j) => j !== i)); setSaved(null); }}
                className="text-white/40 hover:text-red-400 text-sm transition-colors">×</button>
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Título</p>
              <input value={item.titulo} onChange={(e) => { const a = [...constancias]; a[i] = { ...a[i], titulo: e.target.value }; setConstancias(a); setSaved(null); }}
                className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors" />
            </div>
            <FreeBlock label="Texto" value={item.texto} rows={3}
              onChange={(v) => { const a = [...constancias]; a[i] = { ...a[i], texto: v }; setConstancias(a); setSaved(null); }} />
          </div>
        ))}
        <SaveRow id="constancias" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("constancias", { pequenasConstancias: constancias })} />
      </div>

      {/* §06 Ritmos */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 06 — Ritmos</p>
          <button onClick={() => setRitmos((p) => [...p, { quando: "", recurso: "" }])}
            className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/40 hover:text-white hover:border-white/40 px-3 py-1 transition-colors">
            + Adicionar
          </button>
        </div>
        {ritmos.map((item, i) => (
          <div key={i} className="border-t border-white/8 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] text-white/25">Ritmo {i + 1}</span>
              <button onClick={() => { setRitmos((p) => p.filter((_, j) => j !== i)); setSaved(null); }}
                className="text-white/40 hover:text-red-400 text-sm transition-colors">×</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Quando</p>
                <input value={item.quando} onChange={(e) => { const a = [...ritmos]; a[i] = { ...a[i], quando: e.target.value }; setRitmos(a); setSaved(null); }}
                  placeholder="Quando preciso de começar:"
                  className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/15" />
              </div>
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Recurso</p>
                <input value={item.recurso} onChange={(e) => { const a = [...ritmos]; a[i] = { ...a[i], recurso: e.target.value }; setRitmos(a); setSaved(null); }}
                  placeholder="café."
                  className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/15" />
              </div>
            </div>
          </div>
        ))}
        <SaveRow id="ritmos" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("ritmos", { ritmos })} />
      </div>

      {/* §07 Cartografia */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">§ 07 — Cartografia pessoal</p>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] text-white/25 uppercase tracking-widest">Visitadas</p>
            <button onClick={() => setVisitadas((p) => [...p, { cidade: "", nota: "" }])}
              className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/40 hover:text-white hover:border-white/40 px-3 py-1 transition-colors">
              + Adicionar
            </button>
          </div>
          {visitadas.map((item, i) => (
            <div key={i} className="border-t border-white/8 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-white/25">Cidade {i + 1}</span>
                <button onClick={() => { setVisitadas((p) => p.filter((_, j) => j !== i)); setSaved(null); }}
                  className="text-white/40 hover:text-red-400 text-sm transition-colors">×</button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Cidade</p>
                  <input value={item.cidade} onChange={(e) => { const a = [...visitadas]; a[i] = { ...a[i], cidade: e.target.value }; setVisitadas(a); setSaved(null); }}
                    className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div className="col-span-2">
                  <FreeBlock label="Nota" value={item.nota} rows={2}
                    onChange={(v) => { const a = [...visitadas]; a[i] = { ...a[i], nota: v }; setVisitadas(a); setSaved(null); }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-white/8 pt-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] text-white/25 uppercase tracking-widest">Sonhadas</p>
            <button onClick={() => setSonhadas((p) => [...p, { cidade: "", nota: "" }])}
              className="font-mono text-[10px] uppercase tracking-widest border border-dashed border-white/20 text-white/40 hover:text-white hover:border-white/40 px-3 py-1 transition-colors">
              + Adicionar
            </button>
          </div>
          {sonhadas.map((item, i) => (
            <div key={i} className="border-t border-white/8 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-white/25">Cidade {i + 1}</span>
                <button onClick={() => { setSonhadas((p) => p.filter((_, j) => j !== i)); setSaved(null); }}
                  className="text-white/40 hover:text-red-400 text-sm transition-colors">×</button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Cidade</p>
                  <input value={item.cidade} onChange={(e) => { const a = [...sonhadas]; a[i] = { ...a[i], cidade: e.target.value }; setSonhadas(a); setSaved(null); }}
                    className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div className="col-span-2">
                  <FreeBlock label="Nota" value={item.nota} rows={2}
                    onChange={(v) => { const a = [...sonhadas]; a[i] = { ...a[i], nota: v }; setSonhadas(a); setSaved(null); }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <SaveRow id="cartografia" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("cartografia", { cartografiaVisitadas: visitadas, cartografiaSonhadas: sonhadas })} />
      </div>
    </div>
    </PubProvider>
  );
}

// ── Ordem section ─────────────────────────────────────────────────────────────

type AdminPhoto = Photo & { hidden: boolean };

function OrdemSection({ password, initialConfig }: { password: string; initialConfig: { order: string[]; hidden: string[] } }) {
  const router = useRouter();
  const [list, setList] = useState<AdminPhoto[]>(() => {
    const withState: AdminPhoto[] = staticPhotos.map((p) => ({ ...p, hidden: initialConfig.hidden.includes(p.id) }));
    if (initialConfig.order.length === 0) return withState;
    return [...withState].sort((a, b) => {
      const ai = initialConfig.order.indexOf(a.id);
      const bi = initialConfig.order.indexOf(b.id);
      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  });
  const [filter, setFilter] = useState<CategorySlug | "all">("all");
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState("");
  const [savedAt, setSavedAt] = useState("");

  const visible = useMemo(() => filter === "all" ? list : list.filter((p) => p.category === filter), [list, filter]);
  const catLabel: Record<CategorySlug, string> = { urbanas: "Urbanas", natureza: "Natureza", retratos: "Retratos", iguarias: "Iguarias" };
  const catColour: Record<CategorySlug, string> = { urbanas: "bg-stone-700", natureza: "bg-emerald-800", retratos: "bg-rose-900", iguarias: "bg-amber-800" };

  function toggle(id: string) { setList((prev) => prev.map((p) => p.id === id ? { ...p, hidden: !p.hidden } : p)); setOk(false); }
  function moveUp(id: string) { const i = list.findIndex((p) => p.id === id); if (i <= 0) return; const n = [...list]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setList(n); setOk(false); }
  function moveDown(id: string) { const i = list.findIndex((p) => p.id === id); if (i < 0 || i >= list.length - 1) return; const n = [...list]; [n[i], n[i + 1]] = [n[i + 1], n[i]]; setList(n); setOk(false); }

  async function handleSave() {
    setSaving(true); setErr(""); setOk(false);
    try {
      await savePhotoConfig({ data: { password, hidden: list.filter((p) => p.hidden).map((p) => p.id), order: list.map((p) => p.id) } });
      setOk(true); setSavedAt(now()); notifySaved(); router.invalidate();
    } catch (e: unknown) { setErr(e instanceof Error ? e.message : SAVE_ERROR); }
    finally { setSaving(false); }
  }

  return (
    <div className="max-w-4xl">
      <SectionHeader label="Ordem & Visibilidade">
        <div className="flex items-center gap-4">
          <StatusMsg ok={ok} err={err} at={savedAt} />
          <button onClick={handleSave} disabled={saving}
            className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors disabled:opacity-50">
            {saving ? "A guardar…" : "Guardar"}
          </button>
        </div>
      </SectionHeader>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/8 mb-8">
        {staticCategories.map((c) => {
          const total = list.filter((p) => p.category === c.slug).length;
          const hidden = list.filter((p) => p.category === c.slug && p.hidden).length;
          return (
            <div key={c.slug} className="bg-[#0e0e0d] px-5 py-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">{c.title}</p>
              <p className="text-white text-2xl font-light mt-1">{total - hidden}</p>
              {hidden > 0 && <p className="font-mono text-[10px] text-white/25 mt-0.5">{hidden} oculta{hidden > 1 ? "s" : ""}</p>}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {([["all", `Todas (${list.length})`], ...staticCategories.map((c) => [c.slug, `${c.title} (${list.filter((p) => p.category === c.slug).length})`])] as [string, string][]).map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v as CategorySlug | "all")}
            className={`font-mono text-[10px] uppercase tracking-widest border px-4 py-1.5 transition-colors ${filter === v ? "bg-white text-black border-white" : "border-white/20 text-white/50 hover:border-white/40"}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {visible.map((photo) => {
          const globalIdx = list.findIndex((p) => p.id === photo.id);
          return (
            <div key={photo.id} className={`flex items-center gap-4 bg-white/4 hover:bg-white/6 transition-colors px-4 py-3 ${photo.hidden ? "opacity-40" : ""}`}>
              <img {...imgProps(photo.src, "64px", 400)} alt={photo.title} loading="lazy" decoding="async" className="w-16 h-12 object-cover shrink-0 grayscale" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-light truncate">{photo.title}</p>
                <span className={`font-mono text-[10px] uppercase tracking-widest px-1.5 py-0.5 ${catColour[photo.category]} text-white/70`}>{catLabel[photo.category]}</span>
              </div>
              <span className="font-mono text-[10px] text-white/40 w-6 text-right shrink-0">{String(globalIdx + 1).padStart(2, "0")}</span>
              <div className="flex flex-col gap-0.5 shrink-0">
                <button onClick={() => moveUp(photo.id)} disabled={globalIdx === 0} className="text-white/55 hover:text-white disabled:opacity-10 text-xs px-1">↑</button>
                <button onClick={() => moveDown(photo.id)} disabled={globalIdx === list.length - 1} className="text-white/55 hover:text-white disabled:opacity-10 text-xs px-1">↓</button>
              </div>
              <button onClick={() => toggle(photo.id)}
                className={`shrink-0 font-mono text-[10px] uppercase tracking-widest border px-3 py-1.5 transition-colors ${photo.hidden ? "border-white/20 text-white/40 hover:border-white/40 hover:text-white/70" : "border-white/40 text-white/70 hover:border-red-400/60 hover:text-red-400"}`}>
                {photo.hidden ? "Mostrar" : "Ocultar"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Contacto section ──────────────────────────────────────────────────────────

function ContactoSection({ password, initial }: { password: string; initial: ContactoConfig }) {
  const [tagline, setTagline] = useState(initial.tagline);
  const [introText, setIntroText] = useState(initial.introText);
  const [responseNote, setResponseNote] = useState(initial.responseNote);
  const [notasPool, setNotasPool] = useState(initial.notasPool.join("\n"));
  const [email, setEmail] = useState(initial.email);
  const [instagram, setInstagram] = useState(initial.instagram);
  const [sidebarQuote, setSidebarQuote] = useState(initial.sidebarQuote);
  const [footerLine1, setFooterLine1] = useState(initial.footerLine1);
  const [footerLine2, setFooterLine2] = useState(initial.footerLine2);
  const [footerLine3, setFooterLine3] = useState(initial.footerLine3);
  const [confirmTitle, setConfirmTitle] = useState(initial.confirmTitle);
  const [confirmText, setConfirmText] = useState(initial.confirmText);
  const [sidebarImage, setSidebarImage] = useState(initial.sidebarImage ?? "");
  const { save: pub, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Contacto");
  function save(id: string, payload: Partial<ContactoConfig>) {
    pub(id, () => saveContactoTexts({ data: { password, ...payload } }));
  }

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Contacto" />

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Abertura da página</p>
        <FreeBlock label="Tagline" hint="ex.: 'Diálogo · Coimbra'" value={tagline} onChange={(v) => { setTagline(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Texto de introdução" value={introText} onChange={(v) => { setIntroText(v); setSaved(null); }} rows={4} />
        <FreeBlock label="Nota de resposta" hint="a linha pequena abaixo" value={responseNote} onChange={(v) => { setResponseNote(v); setSaved(null); }} rows={1} />
        <SaveRow id="abertura" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("abertura", { tagline, introText, responseNote })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Frases pessoais (rotativas)</p>
        <FreeBlock
          label="Uma frase por linha"
          hint="aparece aleatoriamente abaixo do texto de intro"
          value={notasPool}
          onChange={(v) => { setNotasPool(v); setSaved(null); }}
          rows={6}
          placeholder={"Respondo melhor à tarde...\nLeio cada mensagem duas vezes..."}
        />
        <SaveRow id="pool" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("pool", { notasPool: notasPool.split("\n").map(s => s.trim()).filter(Boolean) })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Contactos diretos</p>
        <FreeBlock label="E-mail" value={email} onChange={(v) => { setEmail(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Instagram" hint="com ou sem @" value={instagram} onChange={(v) => { setInstagram(v); setSaved(null); }} rows={1} />
        <SaveRow id="contactos" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("contactos", { email, instagram })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Coluna direita (imagem)</p>
        <ImageField label="Imagem atmosférica (coluna direita)" hint="a fotografia grande ao lado do formulário"
          value={sidebarImage} defaultPreview={sunsetBeach}
          onChange={(v) => { setSidebarImage(v); setSaved(null); }} password={password} />
        <FreeBlock label="Frase na imagem" value={sidebarQuote} onChange={(v) => { setSidebarQuote(v); setSaved(null); }} rows={2} />
        <SaveRow id="sidebar" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("sidebar", { sidebarImage, sidebarQuote })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Rodapé da página</p>
        <FreeBlock label="Linha 1 (itálico)" value={footerLine1} onChange={(v) => { setFooterLine1(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Linha 2 (mono, pequeno)" value={footerLine2} onChange={(v) => { setFooterLine2(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Linha 3 (itálico)" value={footerLine3} onChange={(v) => { setFooterLine3(v); setSaved(null); }} rows={1} />
        <SaveRow id="rodape" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("rodape", { footerLine1, footerLine2, footerLine3 })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Mensagem de confirmação (após envio)</p>
        <FreeBlock label="Título" hint="ex.: 'Recebido.'" value={confirmTitle} onChange={(v) => { setConfirmTitle(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Texto de confirmação" value={confirmText} onChange={(v) => { setConfirmText(v); setSaved(null); }} rows={3} />
        <SaveRow id="confirm" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("confirm", { confirmTitle, confirmText })} />
      </div>
    </div>
    </PubProvider>
  );
}

// ── Portfolio page section ─────────────────────────────────────────────────────

function PortfolioPageSection({ password, initial }: { password: string; initial: PortfolioPageConfig }) {
  const [headerTagline, setHeaderTagline] = useState(initial.headerTagline);
  const [headerQuote, setHeaderQuote] = useState(initial.headerQuote);
  const [closingLine1, setClosingLine1] = useState(initial.closingLine1);
  const [closingLine2, setClosingLine2] = useState(initial.closingLine2);
  const [closingLine3, setClosingLine3] = useState(initial.closingLine3);
  const [coverUrbanas, setCoverUrbanas] = useState(initial.coverUrbanas ?? "");
  const [coverNatureza, setCoverNatureza] = useState(initial.coverNatureza ?? "");
  const [coverRetratos, setCoverRetratos] = useState(initial.coverRetratos ?? "");
  const [coverIguarias, setCoverIguarias] = useState(initial.coverIguarias ?? "");
  const { save: pub, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Portfolio");
  function save(id: string, payload: Partial<PortfolioPageConfig>) {
    pub(id, () => savePortfolioPageTexts({ data: { password, ...payload } }));
  }

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Portfolio — textos da página" />
      <p className="font-mono text-[10px] text-white/25 leading-relaxed -mt-4">
        Estes textos aparecem na página /portfolio. Os títulos e detalhes de cada série editam-se no separador "Séries".
      </p>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Cabeçalho</p>
        <FreeBlock label="Tagline" hint="ex.: 'arquivo · quatro séries abertas'" value={headerTagline} onChange={(v) => { setHeaderTagline(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Frase em destaque" hint="a citação em itálico abaixo do título" value={headerQuote} onChange={(v) => { setHeaderQuote(v); setSaved(null); }} rows={3} />
        <SaveRow id="header" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("header", { headerTagline, headerQuote })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Fecho (fundo da página)</p>
        <FreeBlock label="Linha 1 (itálico)" value={closingLine1} onChange={(v) => { setClosingLine1(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Linha 2 (mono, pequeno)" value={closingLine2} onChange={(v) => { setClosingLine2(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Linha 3 (itálico)" value={closingLine3} onChange={(v) => { setClosingLine3(v); setSaved(null); }} rows={1} />
        <SaveRow id="closing" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("closing", { closingLine1, closingLine2, closingLine3 })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Capas das séries (4 imagens)</p>
        <p className="font-mono text-[10px] text-white/40 -mt-3">a fotografia de capa de cada série na página /portfolio</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageField label="Capa — Urbanas" value={coverUrbanas} defaultPreview={portoStreet}
            onChange={(v) => { setCoverUrbanas(v); setSaved(null); }} password={password} />
          <ImageField label="Capa — Natureza" value={coverNatureza} defaultPreview={sunsetBeach}
            onChange={(v) => { setCoverNatureza(v); setSaved(null); }} password={password} />
          <ImageField label="Capa — Retratos" value={coverRetratos} defaultPreview={retratoSol}
            onChange={(v) => { setCoverRetratos(v); setSaved(null); }} password={password} />
          <ImageField label="Capa — Iguarias" value={coverIguarias} defaultPreview={cafeMatcha}
            onChange={(v) => { setCoverIguarias(v); setSaved(null); }} password={password} />
        </div>
        <SaveRow id="covers" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("covers", { coverUrbanas, coverNatureza, coverRetratos, coverIguarias })} />
      </div>
    </div>
    </PubProvider>
  );
}

// ── Notas page section ────────────────────────────────────────────────────────

function NotasPageSection({ password, initial }: { password: string; initial: NotasPageConfig }) {
  const [introLabel, setIntroLabel] = useState(initial.introLabel);
  const [introText, setIntroText] = useState(initial.introText);
  const [closingQuote, setClosingQuote] = useState(initial.closingQuote);
  const [closingLine1, setClosingLine1] = useState(initial.closingLine1);
  const [closingLine2, setClosingLine2] = useState(initial.closingLine2);
  const [closingLine3, setClosingLine3] = useState(initial.closingLine3);
  const { save: pub, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Notas");
  function save(id: string, payload: Partial<NotasPageConfig>) {
    pub(id, () => saveNotasPageTexts({ data: { password, ...payload } }));
  }

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Notas — textos da página" />
      <p className="font-mono text-[10px] text-white/25 leading-relaxed -mt-4">
        Estes textos aparecem na página /notas. As notas individuais editam-se na aba "Notas".
      </p>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Cabeçalho da página</p>
        <FreeBlock label="Label" hint="ex.: 'campo' — aparece em itálico cobre acima do título" value={introLabel} onChange={(v) => { setIntroLabel(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Texto de intro" value={introText} onChange={(v) => { setIntroText(v); setSaved(null); }} rows={4} />
        <SaveRow id="intro" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("intro", { introLabel, introText })} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Fecho (fundo da página)</p>
        <FreeBlock label="Citação principal" hint="frase grande em display" value={closingQuote} onChange={(v) => { setClosingQuote(v); setSaved(null); }} rows={3} />
        <FreeBlock label="Linha 1 (itálico)" value={closingLine1} onChange={(v) => { setClosingLine1(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Linha 2 (mono, pequeno)" value={closingLine2} onChange={(v) => { setClosingLine2(v); setSaved(null); }} rows={1} />
        <FreeBlock label="Linha 3 (itálico)" value={closingLine3} onChange={(v) => { setClosingLine3(v); setSaved(null); }} rows={1} />
        <SaveRow id="closing" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("closing", { closingQuote, closingLine1, closingLine2, closingLine3 })} />
      </div>
    </div>
    </PubProvider>
  );
}

// ── Caderno Intro section ─────────────────────────────────────────────────────

function DiarioIntroSection({ password, initial }: { password: string; initial: DiarioConfig }) {
  const [aberturasText, setAberturasText] = useState(() => initial.aberturasPool.join("\n"));
  const [rasuras, setRasuras] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(initial.rasurasPorSlug).map(([k, v]) => [k, v.join("\n")]))
  );
  const { save, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Caderno Intro");

  const journalSlugs = [
    { slug: "o-cafe-antes-de-tudo", label: "Café antes de tudo" },
    { slug: "figura-no-rio", label: "Figura no rio" },
    { slug: "telhados-com-nevoa", label: "Telhados com névoa" },
    { slug: "matcha-da-manha", label: "Matcha da manhã" },
    { slug: "retrato-na-esplanada", label: "Retrato na esplanada" },
    { slug: "ribeiro-e-musgo", label: "Ribeiro e musgo" },
    { slug: "barco-no-douro", label: "Barco no Douro" },
  ];

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-10">
      <SectionHeader label="Caderno — Abertura e Rasuras" />
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Frases de abertura (aleatórias) · página /diario</p>
        <p className="text-white/40 text-[11px]">Uma por linha. Aparecem aleatoriamente no topo do Caderno.</p>
        <FreeBlock label="Pool de aberturas" value={aberturasText} rows={14}
          onChange={(v) => { setAberturasText(v); setSaved(null); }}
          placeholder="às vezes escrevo antes de saber o que quero dizer." />
        <SaveRow id="aberturas" saving={saving} saved={saved} savedTime={savedTime}
          onSave={() => save("aberturas", () => saveDiarioConfig({ data: { password, aberturasPool: aberturasText.split("\n").map((s) => s.trim()).filter(Boolean) } }))} />
      </div>
      <div className="space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Rasuras por entrada do caderno</p>
        <p className="text-white/40 text-[11px]">Cada linha é uma opção de rasura. Aparecem riscadas por cima do título real de cada entrada.</p>
        {journalSlugs.map(({ slug, label }) => (
          <div key={slug} className="bg-white/4 border border-white/6 p-6 space-y-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">{label}</p>
            <FreeBlock label="Rasuras (uma por linha)" value={rasuras[slug] ?? ""} rows={3}
              onChange={(v) => { setRasuras((prev) => ({ ...prev, [slug]: v })); setSaved(null); }} />
            <SaveRow id={slug} saving={saving} saved={saved} savedTime={savedTime}
              onSave={() => {
                const rasurasPorSlug = Object.fromEntries(
                  Object.entries({ ...rasuras, [slug]: rasuras[slug] ?? "" })
                    .map(([k, v]) => [k, v.split("\n").map((s) => s.trim()).filter(Boolean)])
                );
                save(slug, () => saveDiarioConfig({ data: { password, rasurasPorSlug } }));
              }} />
          </div>
        ))}
      </div>
    </div>
    </PubProvider>
  );
}

// ── Rosemary (página interior) section ───────────────────────────────────────

function RosemaryAdminSection({ password, initial }: { password: string; initial: RosemaryConfig }) {
  const [sections, setSections] = useState(() =>
    initial.sections.map((s) => ({ heading: s.heading, bodyText: s.body.join("\n\n") }))
  );
  const { save, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "§ Interior");

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-10">
      <SectionHeader label="Página Interior (§ Rosemary) · /rosemary" />
      <p className="text-white/40 text-[11px] -mt-6">Página secreta — não indexada. Acessível apenas por quem conhece o caminho.</p>
      {sections.map((section, idx) => {
        const id = `section-${idx}`;
        return (
          <div key={idx} className="bg-white/4 border border-white/6 p-6 space-y-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Secção {idx + 1}</p>
            <FreeBlock label="Título da secção" value={section.heading} rows={1}
              onChange={(v) => { setSections((prev) => prev.map((s, i) => i === idx ? { ...s, heading: v } : s)); setSaved(null); }} />
            <FreeBlock label="Texto (parágrafos separados por linha em branco)" value={section.bodyText} rows={8}
              onChange={(v) => { setSections((prev) => prev.map((s, i) => i === idx ? { ...s, bodyText: v } : s)); setSaved(null); }} />
            <SaveRow id={id} saving={saving} saved={saved} savedTime={savedTime}
              onSave={() => {
                const newSections = sections.map((s) => ({ heading: s.heading.replace(/\n+/g, " ").trim(), body: splitIntoParagraphs(s.bodyText) }));
                save(id, () => saveRosemary({ data: { password, sections: newSections } }));
              }} />
          </div>
        );
      })}
    </div>
    </PubProvider>
  );
}

// ── GitHub section ────────────────────────────────────────────────────────────

// ── Menu & Rodapé (global) section ──────────────────────────────────────────
function ChromeSection({ password, initial }: { password: string; initial: ChromeConfig }) {
  const [c, setC] = useState<ChromeConfig>(initial);
  const { save: pub, saving, saved, setSaved, savedTime, PubProvider } = useSave(password, "Global");
  const upd = (k: keyof ChromeConfig) => (v: string) => { setC((p) => ({ ...p, [k]: v })); setSaved(null); };
  function save(id: string, keys: (keyof ChromeConfig)[]) {
    const payload = Object.fromEntries(keys.map((k) => [k, c[k]])) as Partial<ChromeConfig>;
    pub(id, () => saveChrome({ data: { password, ...payload } }));
  }

  return (
    <PubProvider>
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Menu & Rodapé — textos partilhados" />
      <p className="font-mono text-[10px] text-white/25 leading-relaxed -mt-4">
        Estes textos aparecem em todas as páginas: o menu do topo e o rodapé. O e-mail e o Instagram são usados em vários sítios ao mesmo tempo — mudas aqui uma vez e muda em todo o lado.
      </p>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Menu (topo)</p>
        <FreeBlock label="Início" value={c.navInicio} onChange={upd("navInicio")} rows={1} />
        <FreeBlock label="Autora" value={c.navAutora} onChange={upd("navAutora")} rows={1} />
        <FreeBlock label="Fragmentos" value={c.navFragmentos} onChange={upd("navFragmentos")} rows={1} />
        <FreeBlock label="Diário" value={c.navDiario} onChange={upd("navDiario")} rows={1} />
        <FreeBlock label="Notas" value={c.navNotas} onChange={upd("navNotas")} rows={1} />
        <FreeBlock label="Diálogo" value={c.navDialogo} onChange={upd("navDialogo")} rows={1} />
        <SaveRow id="menu" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("menu", ["navInicio", "navAutora", "navFragmentos", "navDiario", "navNotas", "navDialogo"])} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Contactos & redes</p>
        <FreeBlock label="E-mail" hint="usado no menu e no rodapé" value={c.email} onChange={upd("email")} rows={1} />
        <FreeBlock label="Instagram (sem @)" hint="ex.: luisarosmanih" value={c.instagramHandle} onChange={upd("instagramHandle")} rows={1} />
        <FreeBlock label="Localização (balão do Instagram)" value={c.locationLine} onChange={upd("locationLine")} rows={1} />
        <SaveRow id="contact" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("contact", ["email", "instagramHandle", "locationLine"])} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Rodapé — bloco principal</p>
        <FreeBlock label="Nome grande (cor cobre)" value={c.footerBrand} onChange={upd("footerBrand")} rows={1} />
        <FreeBlock label="Descrição" value={c.footerDescription} onChange={upd("footerDescription")} rows={3} />
        <FreeBlock label="Linha 'est.'" value={c.footerEst} onChange={upd("footerEst")} rows={1} />
        <SaveRow id="footermain" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("footermain", ["footerBrand", "footerDescription", "footerEst"])} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Rodapé — coluna de navegação</p>
        <FreeBlock label="Título da coluna" value={c.footerNavHeading} onChange={upd("footerNavHeading")} rows={1} />
        <FreeBlock label="Ligação 1 (Início)" value={c.footerLinkInicio} onChange={upd("footerLinkInicio")} rows={1} />
        <FreeBlock label="Ligação 2 (Autora)" value={c.footerLinkAutora} onChange={upd("footerLinkAutora")} rows={1} />
        <FreeBlock label="Ligação 3 (Fragmentos)" value={c.footerLinkFragmentos} onChange={upd("footerLinkFragmentos")} rows={1} />
        <FreeBlock label="Ligação 4 (Diário)" value={c.footerLinkDiario} onChange={upd("footerLinkDiario")} rows={1} />
        <FreeBlock label="Ligação 5 (Notas de Campo)" value={c.footerLinkNotas} onChange={upd("footerLinkNotas")} rows={1} />
        <FreeBlock label="Ligação 6 (Diálogo)" value={c.footerLinkDialogo} onChange={upd("footerLinkDialogo")} rows={1} />
        <SaveRow id="footernav" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("footernav", ["footerNavHeading", "footerLinkInicio", "footerLinkAutora", "footerLinkFragmentos", "footerLinkDiario", "footerLinkNotas", "footerLinkDialogo"])} />
      </div>

      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Rodapé — contacto & fundo</p>
        <FreeBlock label="Título 'Contacto'" value={c.footerContactHeading} onChange={upd("footerContactHeading")} rows={1} />
        <FreeBlock label="Direitos de autor (depois do ©)" value={c.footerCopyright} onChange={upd("footerCopyright")} rows={1} />
        <FreeBlock label="Frase pequena (à direita)" value={c.footerTagline} onChange={upd("footerTagline")} rows={1} />
        <FreeBlock label="Linha botânica (itálico)" value={c.footerBotanical} onChange={upd("footerBotanical")} rows={2} />
        <FreeBlock label="Pista secreta 1" hint="convite discreto às páginas escondidas" value={c.footerSecret1} onChange={upd("footerSecret1")} rows={2} />
        <FreeBlock label="Pista secreta 2" value={c.footerSecret2} onChange={upd("footerSecret2")} rows={2} />
        <SaveRow id="footerbottom" saving={saving} saved={saved} savedTime={savedTime} onSave={() => save("footerbottom", ["footerContactHeading", "footerCopyright", "footerTagline", "footerBotanical", "footerSecret1", "footerSecret2"])} />
      </div>
    </div>
    </PubProvider>
  );
}

function GitHubSection({ password }: { password: string }) {
  const [message, setMessage] = useState("");
  const [pushStatus, setPushStatus] = useState<"idle" | "pushing" | "ok" | "error">("idle");
  const [pushDetail, setPushDetail] = useState("");
  const [lastPushedHash, setLastPushedHash] = useState<string | null>(null);
  const [gitInfo, setGitInfo] = useState<GitInfo | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);

  async function fetchInfo() {
    setLoadingInfo(true);
    try { setGitInfo(await getGitInfo()); }
    finally { setLoadingInfo(false); }
  }

  useEffect(() => { fetchInfo(); }, []);

  async function push() {
    setPushStatus("pushing"); setPushDetail("");
    try {
      const result = await gitCommitAndPush({ data: { password, message: message.trim() || undefined } });
      setPushStatus("ok");
      setPushDetail(result.message ?? "Publicado com sucesso.");
      if (result.commitHash) setLastPushedHash(result.commitHash);
      await fetchInfo();
    } catch (e) {
      setPushStatus("error");
      setPushDetail(e instanceof Error ? e.message : "Erro desconhecido.");
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <SectionHeader label="Publicar no GitHub" />

      {/* Estado actual do repo */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Estado do repositório</p>
          <button onClick={fetchInfo} disabled={loadingInfo}
            className="font-mono text-[10px] text-white/25 hover:text-white/50 transition-colors disabled:opacity-30 select-none">
            {loadingInfo ? "…" : "↻ atualizar"}
          </button>
        </div>

        {loadingInfo && !gitInfo && (
          <p className="font-mono text-[10px] text-white/40 animate-pulse">A carregar estado…</p>
        )}

        {gitInfo && (
          <div className="space-y-4">
            {/* Branch / Remote / Dirty */}
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-widest text-white/40 mb-0.5">Ramo</p>
                <p className="font-mono text-[11px] text-white/70">{gitInfo.branch}</p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[8px] uppercase tracking-widest text-white/40 mb-0.5">Remoto</p>
                <p className="font-mono text-[10px] text-white/45 truncate max-w-xs">{gitInfo.remote}</p>
              </div>
              <div>
                <p className="font-mono text-[8px] uppercase tracking-widest text-white/40 mb-0.5">Por commit</p>
                <p className={`font-mono text-[11px] ${gitInfo.dirty ? "text-amber-400/80" : "text-white/25"}`}>
                  {gitInfo.dirty ? `${gitInfo.dirtyCount} ficheiro${gitInfo.dirtyCount !== 1 ? "s" : ""}` : "limpo"}
                </p>
              </div>
            </div>

            {/* Commits list */}
            {gitInfo.lastCommits.length > 0 && (
              <div className="border-t border-white/8 pt-4 space-y-1">
                <p className="font-mono text-[8px] uppercase tracking-widest text-white/40 mb-2">Últimos commits</p>
                {gitInfo.lastCommits.map((c, i) => {
                  const isNew = c.hash === lastPushedHash;
                  return (
                    <div key={c.hash}
                      className={`flex items-baseline gap-3 px-2 py-1.5 rounded text-[11px] transition-colors ${isNew ? "bg-emerald-500/10 border border-emerald-500/15" : ""}`}>
                      <code className={`font-mono text-[10px] shrink-0 tabular-nums ${isNew ? "text-emerald-400" : "text-white/40"}`}>
                        {c.hash}{isNew && " ✓"}
                      </code>
                      <span className={`font-mono truncate flex-1 min-w-0 ${i === 0 && !isNew ? "text-white/60" : isNew ? "text-emerald-200/80" : "text-white/55"}`}>
                        {c.message}
                      </span>
                      <span className="font-mono text-[10px] text-white/18 shrink-0">{c.date}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Commit & Push */}
      <div className="bg-white/4 border border-white/6 p-6 space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Mensagem de commit</p>
        <input
          className="w-full bg-white/5 border border-white/10 text-white px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors"
          placeholder={`Atualização de conteúdo — ${new Date().toLocaleDateString("pt-PT")}`}
          value={message}
          onChange={(e) => { setMessage(e.target.value); setPushStatus("idle"); }}
          onKeyDown={(e) => { if (e.key === "Enter") push(); }}
        />
        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={push}
            disabled={pushStatus === "pushing"}
            className="bg-white text-black font-mono text-[11px] uppercase tracking-widest px-5 py-2.5 hover:bg-white/90 disabled:opacity-40 transition-colors"
          >
            {pushStatus === "pushing" ? "A publicar…" : "Commit & Push →"}
          </button>
          {pushStatus === "ok" && (
            <span className="font-mono text-[10px] text-emerald-400 flex items-center gap-2">
              ✓ {pushDetail}
              {lastPushedHash && (
                <code className="text-emerald-300/50 text-[9px] border border-emerald-500/20 px-1.5 py-0.5 rounded">
                  {lastPushedHash}
                </code>
              )}
            </span>
          )}
          {pushStatus === "error" && (
            <span className="font-mono text-[10px] text-red-400 max-w-sm leading-relaxed">{pushDetail}</span>
          )}
        </div>
        <p className="text-white/18 text-[10px] leading-relaxed">
          Sincroniza a base de dados com os ficheiros JSON, faz commit e push para o GitHub.
        </p>
      </div>

      {/* Próximo passo: republicar em produção */}
      {pushStatus === "ok" && (
        <div className="bg-emerald-950/40 border border-emerald-500/20 p-6 space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-400/60">Passo seguinte — Produção</p>
          <p className="text-emerald-200/80 text-sm leading-relaxed">
            O código foi publicado no GitHub com sucesso.
            Para atualizar o site em produção, clica em <strong>Publicar</strong> no painel do Replit.
          </p>
          <p className="text-white/55 text-[10px] leading-relaxed">
            O Replit irá fazer build do projeto com os ficheiros JSON mais recentes e arrancar o servidor de produção.
            Os dados do admin são automaticamente carregados para a base de dados de produção no arranque.
          </p>
        </div>
      )}
    </div>
  );
}


// ── Cópia de segurança ────────────────────────────────────────────────────────

function CopiaSection({ password }: { password: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"" | "descarregar" | "repor">("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [pendente, setPendente] = useState<{ nome: string; data: string; secoes: number; fotos: number; json: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function descarregar() {
    setBusy("descarregar"); setErr(""); setMsg("");
    try {
      const copia = await exportContentBackup({ data: { password } });
      const blob = new Blob([copia.json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rosmaninho-fotografia-copia-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg(`Cópia descarregada: ${copia.secoes} secções e ${copia.fotografias} fotografias carregadas referenciadas. Guarda-a onde guardas o que importa.`);
    } catch (e) { setErr(e instanceof Error ? e.message : "Não consegui fazer a cópia. Tenta outra vez daqui a pouco."); }
    finally { setBusy(""); }
  }

  async function escolherFicheiro(file: File) {
    setErr(""); setMsg(""); setPendente(null);
    try {
      const json = await file.text();
      const copia = JSON.parse(json) as { formato?: string; exportadoEm?: string; secoes?: Record<string, unknown>; fotografiasCarregadas?: string[] };
      if (copia.formato !== "rosmaninho-fotografia-copia" || !copia.secoes)
        throw new Error("Este ficheiro não é uma cópia de segurança do meu arquivo. Nada foi alterado.");
      setPendente({
        nome: file.name,
        data: copia.exportadoEm ? new Date(copia.exportadoEm).toLocaleString("pt-PT") : "data desconhecida",
        secoes: Object.keys(copia.secoes).length,
        fotos: copia.fotografiasCarregadas?.length ?? 0,
        json,
      });
    } catch (e) { setErr(e instanceof Error ? e.message : "Não consegui ler esse ficheiro. Nada foi alterado."); }
    finally { if (inputRef.current) inputRef.current.value = ""; }
  }

  async function repor() {
    if (!pendente) return;
    if (!window.confirm(`Vou repor a cópia de ${pendente.data}.\n\nAs secções dessa cópia substituem as atuais. O que não estiver na cópia fica como está — nada é apagado.\n\nRepor mesmo?`)) return;
    setBusy("repor"); setErr(""); setMsg("");
    try {
      const res = await restoreContentBackup({ data: { password, json: pendente.json } });
      setPendente(null);
      setMsg(`Cópia reposta: ${res.repostas.join(", ")}. Atualiza a página para veres tudo como ficou.`);
      notifySaved(); router.invalidate();
    } catch (e) { setErr(e instanceof Error ? e.message : SAVE_ERROR); }
    finally { setBusy(""); }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeader label="Cópia de segurança" />
      <div className="bg-white/4 border border-white/10 p-6 space-y-4">
        <p className="text-white/80 text-sm leading-relaxed">
          Aqui guardo uma cópia de tudo o que escrevi no arquivo: textos, séries, Caderno,
          notas, fotografias novas e a ordem delas. Se um dia alguma coisa correr mal,
          reponho a cópia e volto a ter a casa como estava.
        </p>
        <button onClick={descarregar} disabled={!!busy}
          className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2.5 hover:bg-white/90 transition-colors disabled:opacity-50">
          {busy === "descarregar" ? "A preparar a cópia…" : "Descarregar cópia completa"}
        </button>
        <p className="font-mono text-[10px] text-white/40 leading-relaxed">
          As fotografias que carreguei ficam referenciadas na cópia e também vão para o
          GitHub quando publico pelo admin — a cópia e o repositório guardam-me as costas.
        </p>
      </div>
      <div className="bg-white/4 border border-white/10 p-6 space-y-4">
        <p className="text-white/80 text-sm leading-relaxed">
          Para repor, escolho o ficheiro da cópia. Vejo primeiro o que ele traz e só
          depois confirmo — nada muda sem o meu sim, e nada é apagado.
        </p>
        <input ref={inputRef} type="file" accept="application/json,.json" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) escolherFicheiro(f); }} />
        <button onClick={() => inputRef.current?.click()} disabled={!!busy}
          className="px-5 py-2.5 text-[11px] uppercase tracking-widest bg-white/10 border border-white/15 text-white hover:bg-white/15 transition-colors disabled:opacity-50">
          Escolher cópia para repor
        </button>
        {pendente && (
          <div className="border border-amber-300/30 bg-amber-300/5 p-4 space-y-3">
            <p className="text-sm text-white/85">
              «{pendente.nome}» — cópia de {pendente.data}, com {pendente.secoes} secções
              e {pendente.fotos} fotografias carregadas referenciadas.
            </p>
            <div className="flex gap-3 flex-wrap">
              <button onClick={repor} disabled={!!busy}
                className="bg-white text-black text-[11px] uppercase tracking-widest px-5 py-2 hover:bg-white/90 transition-colors disabled:opacity-50">
                {busy === "repor" ? "A repor…" : "Repor esta cópia"}
              </button>
              <button onClick={() => setPendente(null)} disabled={!!busy}
                className="font-mono text-[10px] text-white/40 hover:text-white uppercase tracking-widest transition-colors">
                Não, deixar como está
              </button>
            </div>
          </div>
        )}
      </div>
      {msg && <p role="status" className="text-emerald-400 text-sm">{msg}</p>}
      {err && <p role="alert" className="text-red-400 text-sm">{err}</p>}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

type AdminData = Awaited<ReturnType<typeof loadAdminData>>;

async function loadAdminData() {
  const [config, momento, categories, photosWithMeta, newPhotos, journalEntries, newJournalEntries, notasList, sobreTexts, homepageTexts, contactoTexts, portfolioPageTexts, notasPageTexts, diarioConfig, rosemaryConfig, chromeConfig] = await Promise.all([
    getPhotoConfig(),
    getNesteMomento(),
    getCategories(),
    getAdminPhotos(),
    getNewPhotos(),
    getJournal(),
    getNewJournalEntries(),
    getNotas(),
    getSobreTexts(),
    getHomepageTexts(),
    getContactoTexts(),
    getPortfolioPageTexts(),
    getNotasPageTexts(),
    getDiarioConfig(),
    getRosemary(),
    getChrome(),
  ]);
  return { config, momento, categories, photosWithMeta, newPhotos, journalEntries, newJournalEntries, notasList, sobreTexts, homepageTexts, contactoTexts, portfolioPageTexts, notasPageTexts, diarioConfig, rosemaryConfig, chromeConfig };
}

function AdminPage() {
  const { authenticated } = Route.useLoaderData();
  // A palavra-passe não fica guardada no browser: quem autoriza os
  // guardares é o cookie de sessão. `password` segue vazio por
  // compatibilidade com as secções.
  const [password] = useState("");
  const [authed, setAuthed] = useState(authenticated);
  const [tab, setTab] = useState<TabId>("momento");
  const [data, setData] = useState<AdminData | null>(null);
  const [loadError, setLoadError] = useState("");

  // Aviso «por guardar» por bloco (formulário): guardar um bloco não
  // apaga o aviso de outro, e o aviso só sai quando o servidor confirma
  // o guardar (evento admin-saved) — nunca sozinho, nunca por tempo.
  const dirtyBlocks = useRef(new Set<string>());
  const pendingSaveBlock = useRef<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const syncDirty = () => setDirty(dirtyBlocks.current.size > 0);
  const blockKey = (el: Element | null): string => {
    const form = el?.closest("form");
    if (form) {
      if (!form.dataset.dirtyKey) form.dataset.dirtyKey = `f${Math.random().toString(36).slice(2)}`;
      return form.dataset.dirtyKey;
    }
    return `tab:${tab}`;
  };
  const markDirty = (el: Element | null) => { dirtyBlocks.current.add(blockKey(el)); syncDirty(); };

  useEffect(() => {
    const onSaved = () => {
      if (pendingSaveBlock.current) dirtyBlocks.current.delete(pendingSaveBlock.current);
      else dirtyBlocks.current.clear();
      pendingSaveBlock.current = null;
      syncDirty();
      // Recarrega os dados em segundo plano: se ela mudar de separador e
      // voltar, vê o que acabou de guardar (não a versão antiga).
      loadAdminData().then(setData).catch(() => { /* mantém o que tem */ });
    };
    window.addEventListener("admin-saved", onSaved);
    return () => window.removeEventListener("admin-saved", onSaved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authed || data) return;
    let cancelled = false;
    loadAdminData()
      .then((d) => { if (!cancelled) setData(d); })
      .catch((e) => { if (!cancelled) setLoadError(e instanceof Error ? e.message : "Não consegui carregar o admin."); });
    return () => { cancelled = true; };
  }, [authed, data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function changeTab(next: TabId) {
    if (next === tab) return;
    if (dirty && !window.confirm(
      "Tens alterações por guardar neste separador. Se mudares agora, perdes o que escreveste.\n\nMudar mesmo assim?"
    )) return;
    dirtyBlocks.current.clear();
    pendingSaveBlock.current = null;
    syncDirty();
    setTab(next);
  }

  async function handleLogout() {
    if (dirty && !window.confirm(
      "Tens alterações por guardar. Se saíres agora, perdes o que escreveste.\n\nSair mesmo assim?"
    )) return;
    try { await logoutAdmin(); } catch { /* mesmo assim sai daqui */ }
    dirtyBlocks.current.clear();
    setData(null);
    setAuthed(false);
  }

  const newJournalSlugs = useMemo(() => new Set((data?.newJournalEntries ?? []).map((e) => e.slug)), [data]);

  if (!authed) {
    return <PasswordGate onAuth={() => setAuthed(true)} />;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0e0e0d] text-white flex items-center justify-center px-6">
        {loadError ? (
          <div className="max-w-sm space-y-4 text-center">
            <p className="text-sm text-white/80">{loadError}</p>
            <button onClick={() => { setLoadError(""); loadAdminData().then(setData).catch((e) => setLoadError(e instanceof Error ? e.message : "Não consegui carregar o admin.")); }}
              className="bg-white text-black text-[11px] uppercase tracking-[0.28em] px-6 py-3 hover:bg-white/90 transition-colors">
              Tentar outra vez
            </button>
          </div>
        ) : (
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/55">A abrir o arquivo…</p>
        )}
      </div>
    );
  }

  const { config, momento, categories, photosWithMeta, newPhotos, journalEntries, notasList, sobreTexts, homepageTexts, contactoTexts, portfolioPageTexts, notasPageTexts, diarioConfig, rosemaryConfig, chromeConfig } = data;

  return (
    <div className="min-h-screen bg-[#0e0e0d] text-white">
      <header className="sticky top-0 z-20 bg-[#0e0e0d]/95 backdrop-blur border-b border-white/8">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-widest text-white/55">Rosmaninho Fotografia — Admin</p>
          <div className="flex items-center gap-6">
            <a href="/" target="_blank" rel="noopener noreferrer"
              className="font-mono text-[10px] uppercase tracking-widest text-white/40 hover:text-white/50 transition-colors">
              Ver site →
            </a>
            <button onClick={handleLogout}
              className="font-mono text-[10px] uppercase tracking-widest text-white/40 hover:text-white transition-colors">
              Sair
            </button>
          </div>
        </div>
        <div className="relative border-t border-white/8">
          <div className="overflow-x-auto">
            <div className="max-w-6xl mx-auto px-6 flex gap-0" role="tablist" aria-label="Secções do admin">
              {TABS.map((t) => (
                <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => changeTab(t.id)}
                  className={`font-mono text-[10px] uppercase tracking-widest px-5 py-3.5 transition-colors whitespace-nowrap border-b-2 ${tab === t.id ? "text-white border-white" : "text-white/55 border-transparent hover:text-white/80"}`}>
                  {t.label}{tab === t.id && dirty ? " •" : ""}
                </button>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#0e0e0d] to-transparent flex items-center justify-end pr-2">
            <span className="text-white/50 text-xs">→</span>
          </div>
        </div>
        {dirty && (
          <p role="status" className="max-w-6xl mx-auto px-6 py-2 font-mono text-[10px] uppercase tracking-widest text-amber-300/90">
            Alterações por guardar neste separador
          </p>
        )}
      </header>

      <div
        className="max-w-6xl mx-auto px-6 py-10"
        onInput={(e) => markDirty(e.target as Element)}
        onChange={(e) => markDirty(e.target as Element)}
        onClick={(e) => {
          const btn = (e.target as HTMLElement).closest("button");
          if (!btn) return;
          const label = btn.textContent?.trim() ?? "";
          if (/^(Guardar|Publicar|Adicionar|Apagar)/.test(label)) {
            // Só sai do aviso quando o servidor confirmar (admin-saved).
            pendingSaveBlock.current = blockKey(btn);
          } else if (/^(↑|↓|Ocultar|Mostrar|Remover|\+|Nova|Novo)/.test(label)) {
            markDirty(btn);
          }
        }}
      >
        {tab === "homepage" && <HomepageSection password={password} initial={homepageTexts} />}
        {tab === "momento" && <MomentoSection password={password} initial={momento} />}
        {tab === "autora" && <AutoraSection password={password} initial={sobreTexts} />}
        {tab === "contacto" && <ContactoSection password={password} initial={contactoTexts} />}
        {tab === "portfolio" && <PortfolioPageSection password={password} initial={portfolioPageTexts} />}
        {tab === "series" && <SeriesSection password={password} initial={categories} />}
        {tab === "caderno" && (
          <CadernoSection
            password={password}
            initial={journalEntries}
            initialNewSlugs={newJournalSlugs}
          />
        )}
        {tab === "notas" && (
          <div className="space-y-16">
            <NotasPageSection password={password} initial={notasPageTexts} />
            <div className="border-t border-white/8 pt-16">
              <NotasSection password={password} initial={notasList} />
            </div>
          </div>
        )}
        {tab === "fotos" && <FotosSection password={password} initial={photosWithMeta} initialNewPhotos={newPhotos} />}
        {tab === "ordem" && <OrdemSection password={password} initialConfig={config} />}
        {tab === "caderno-intro" && <DiarioIntroSection password={password} initial={diarioConfig} />}
        {tab === "rosemary" && <RosemaryAdminSection password={password} initial={rosemaryConfig} />}
        {tab === "global" && <ChromeSection password={password} initial={chromeConfig} />}
        {tab === "copia" && <CopiaSection password={password} />}
        {tab === "github" && !import.meta.env.PROD && <GitHubSection password={password} />}
      </div>
    </div>
  );
}
