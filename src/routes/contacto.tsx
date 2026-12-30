import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SiteNav, SiteFooter } from "@/components/SiteChrome";
import { z } from "zod";
import { sendContactEmail } from "@/lib/contact-fn";
import { getContactoTexts, CONTACTO_DEFAULTS } from "@/lib/content-fns";
import { imgSrc, imgProps } from "@/lib/img";
const sunsetBeach = imgSrc("sunset-beach");

const assuntoOpcoes = [
  { value: "uma imagem",          label: "Uma imagem"          },
  { value: "uma impressão",       label: "Uma impressão"       },
  { value: "uma conversa",        label: "Uma conversa"        },
  { value: "outra coisa",         label: "Outra coisa"         },
];

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { title: "Diálogo — Rosmaninho Fotografia" },
      { name: "description", content: "Uma conversa aberta. Escreve sobre uma imagem, um lugar ou uma ideia." },
    ],
    links: [{ rel: "canonical", href: "https://rosmaninhofotografia.pt/contacto" }],
  }),
  loader: async () => {
    const texts = await getContactoTexts().catch(() => CONTACTO_DEFAULTS);
    return { texts };
  },
  component: ContactoPage,
});

const schema = z.object({
  nome: z.string().trim().min(2, "Diz-me o teu nome, para saber a quem respondo.").max(100, "O nome está demasiado longo."),
  email: z.string().trim().email("Este email parece incompleto — confirma-o, por favor.").max(255, "Este email está demasiado longo."),
  assunto: z.string().optional(),
  mensagem: z.string().trim().min(10, "Conta-me um pouco mais — pelo menos uma frase.").max(1500, "A mensagem passou dos 1 500 caracteres; encurta-a um pouco."),
});

function ContactoPage() {
  const { texts } = Route.useLoaderData();
  const [sent, setSent] = useState(false);
  const [smtpMissing, setSmtpMissing] = useState(false);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitted, setSubmitted] = useState<{ nome: string; email: string; assunto?: string; mensagem: string } | null>(null);
  const [assunto, setAssunto] = useState<string | null>(null);

  const [notaPessoal, setNotaPessoal] = useState(texts.notasPool[0] ?? "");
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    const pool = texts.notasPool.filter(Boolean);
    if (pool.length > 1) setNotaPessoal(pool[Math.floor(Math.random() * pool.length)]);
  }, [texts.notasPool]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (assunto) fd.set("assunto", assunto);
    const parsed = schema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { errs[i.path[0] as string] = i.message; });
      setErrors(errs);
      const first = Object.keys(errs)[0];
      document.getElementById(first === "mensagem" ? "mensagem" : `field-${first}`)?.focus();
      return;
    }
    setErrors({});
    setServerError("");
    setSending(true);
    try {
      const result = await sendContactEmail({ data: parsed.data });
      setSubmitted(parsed.data);
      setSmtpMissing(result.smtpMissing === true);
      setSent(true);
    } catch {
      setServerError("A mensagem não saiu daqui. Tenta outra vez daqui a pouco — ou escreve-me diretamente:");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav variant="solid" />

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">

        {/* ── Coluna esquerda: texto + formulário ── */}
        <div className="px-6 md:px-12 lg:px-20 pt-36 pb-24 flex flex-col justify-between">

          {/* Abertura */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            className="max-w-lg"
          >
            <p className="font-mono-label text-copper mb-8">{texts.tagline}</p>
            <h1 className="font-display text-[clamp(3.5rem,8vw,6rem)] leading-[0.92]">
              Se algo ficou,<br />
              <span className="font-italic-serif text-copper">escreve</span>.
            </h1>
            <p className="mt-8 text-foreground/65 leading-relaxed max-w-sm text-lg">
              {texts.introText}
            </p>
            <p className="mt-4 text-foreground/65 leading-relaxed max-w-sm">
              {texts.responseNote}
            </p>
            <p className="font-mono-label text-[9px] text-foreground/20 mt-8 lowercase tracking-[0.3em]">
              {texts.footerLine2}
            </p>
            {notaPessoal && (
              <p className="font-italic-serif text-foreground/30 text-sm mt-8 italic border-l border-copper/20 pl-4">
                {notaPessoal}
              </p>
            )}
          </motion.div>

          {/* Formulário ou confirmação */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.3 }}
            className="mt-16 max-w-lg"
          >
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="py-12 border-t border-b border-foreground/15"
                >
                  {smtpMissing ? (
                    <>
                      <p className="font-italic-serif text-4xl text-foreground/50 mb-4">Falta um passo.</p>
                      <p className="text-foreground/55 leading-relaxed" role="status">
                        O formulário está temporariamente indisponível e a tua mensagem ainda não saiu daqui.
                        Para não se perder,{" "}
                        <a
                          href={`mailto:ola@rosmaninhofotografia.pt?subject=${encodeURIComponent(`Mensagem de ${submitted?.nome ?? ""}${submitted?.assunto ? ` · ${submitted.assunto}` : ""} — Rosmaninho Fotografia`)}&body=${encodeURIComponent(`${submitted?.mensagem ?? ""}\n\n— ${submitted?.nome ?? ""} (${submitted?.email ?? ""})`)}`}
                          className="text-copper underline underline-offset-4"
                        >
                          envia-ma diretamente por email
                        </a>{" "}
                        — já vai escrita, é só carregares em enviar.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-italic-serif text-4xl text-copper mb-4">{texts.confirmTitle}</p>
                      <p className="text-foreground/65 leading-relaxed" role="status">
                        {texts.confirmText}
                      </p>
                      <p className="font-mono-label text-foreground/30 mt-8">L.R. · Rosmaninho</p>
                      <p className="font-italic-serif text-xs text-foreground/20 mt-6 italic">
                        {texts.footerLine3}
                      </p>
                    </>
                  )}
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={onSubmit}
                  className="space-y-8"
                  exit={{ opacity: 0 }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <Field label="Nome" name="nome" error={errors.nome} placeholder="o teu nome" autoComplete="name" />
                    <Field label="Email" name="email" type="email" error={errors.email} placeholder="o teu email" autoComplete="email" />
                  </div>

                  {/* Assunto — opcional */}
                  <div className="flex flex-col gap-3">
                    <p className="font-mono-label text-foreground/50">
                      Sobre o quê?
                      <span className="ml-2 text-foreground/25 normal-case tracking-normal" style={{ fontSize: "10px" }}>opcional</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {assuntoOpcoes.map((op) => {
                        const active = assunto === op.value;
                        return (
                          <button
                            key={op.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setAssunto(active ? null : op.value)}
                            className={`px-4 py-2 text-[10px] uppercase tracking-[0.28em] border transition-all duration-300 ${
                              active
                                ? "border-copper bg-copper/10 text-copper"
                                : "border-foreground/15 text-foreground/40 hover:border-foreground/30 hover:text-foreground/70"
                            }`}
                          >
                            {op.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <label htmlFor="mensagem" className="font-mono-label text-foreground/50">Mensagem</label>
                    <textarea
                      id="mensagem"
                      name="mensagem"
                      rows={6}
                      placeholder="Escreve o que te trouxe até aqui — uma imagem que ficou, um lugar, uma ideia ou simplesmente algo que quiseres partilhar."
                      className="bg-transparent border-b border-foreground/20 py-3 text-base sm:text-sm text-foreground placeholder:text-foreground/30 focus:border-copper focus:outline-none transition-colors duration-500 resize-none leading-relaxed"
                      aria-invalid={errors.mensagem ? true : undefined}
                      aria-describedby={errors.mensagem ? "mensagem-error" : undefined}
                    />
                    {errors.mensagem && (
                      <span id="mensagem-error" className="text-xs text-copper" role="alert">{errors.mensagem}</span>
                    )}
                  </div>

                  {serverError && (
                    <p role="alert" className="text-sm text-copper border border-copper/30 px-4 py-3 leading-relaxed">
                      {serverError}{" "}
                      <a href={`mailto:${texts.email}`} className="underline underline-offset-4">{texts.email}</a>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="group flex items-center gap-4 bg-foreground text-cream px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-copper transition-colors duration-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {sending ? "A enviar…" : "Enviar"}
                    {!sending && <span className="opacity-40 group-hover:opacity-100 transition-opacity">→</span>}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Contactos diretos */}
            {!sent && (
              <div className="mt-16 pt-8 border-t border-foreground/10 flex flex-wrap gap-x-12 gap-y-4 text-sm">
                <div>
                  <p className="font-mono-label text-foreground/35 mb-1">E-mail direto</p>
                  <a href={`mailto:${texts.email}`} className="hover:text-copper transition-colors">
                    {texts.email}
                  </a>
                </div>
                <div>
                  <p className="font-mono-label text-foreground/35 mb-1">Instagram</p>
                  <a href={`https://instagram.com/${texts.instagram.replace(/^@/, "")}`} target="_blank" rel="noreferrer" className="hover:text-copper transition-colors">
                    {texts.instagram}
                  </a>
                </div>
              </div>
            )}

            <div className="mt-16">
              <p className="font-italic-serif text-sm text-foreground/35 italic">
                {texts.footerLine1}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Coluna direita: imagem atmosférica ── */}
        <div className="relative hidden lg:block">
          <img
            {...imgProps(texts.sidebarImage || sunsetBeach, "50vw", 1600)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-black/55 to-black/82" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.8 }}
            className="absolute bottom-12 left-12 right-12 text-cream"
          >
            <p className="font-italic-serif text-5xl text-copper mb-3">"</p>
            <p className="font-display text-3xl md:text-4xl leading-[1.15] max-w-sm">
              {texts.sidebarQuote}
            </p>
            <div className="mt-8 h-px bg-cream/20 max-w-xs" />
            <p className="font-mono-label text-cream/35 mt-4">Coimbra · Portugal</p>
          </motion.div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}

function Field({
  label, name, type = "text", error, placeholder, autoComplete,
}: {
  label: string; name: string; type?: string; error?: string; placeholder?: string; autoComplete?: string;
}) {
  const id = `field-${name}`;
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="font-mono-label text-foreground/50">{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="bg-transparent border-b border-foreground/20 py-3 text-base sm:text-sm placeholder:text-foreground/30 focus:border-copper focus:outline-none transition-colors duration-500"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <span id={`${id}-error`} className="text-xs text-copper" role="alert">{error}</span>}
    </div>
  );
}
