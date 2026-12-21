import { ROLES } from '@plattform/auth';
import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  GitBranch,
  Lock,
  Search,
  ShieldCheck,
  Sparkle,
  type LucideIcon,
} from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import beispielBild from '../assets/mandatseingang-anfrage.jpg';
import { repoUrl } from '../env.ts';
import { CI_PRUEFUNGEN } from '../lib/ci.ts';
import { repoLinks } from '../lib/repo-links.ts';
import { useApi } from '../lib/session.ts';
import { BEISPIEL_PROJEKT, neuesProjektBefehl, neuesProjektUrl } from '../lib/vorlage.ts';
import { NotizenBeispiel } from '../notizen/notizen-beispiel.tsx';
import { Button } from '../ui/button.tsx';
import { Card } from '../ui/card.tsx';
import { Code } from '../ui/code.tsx';
import { Terminal, type TerminalZeile } from '../ui/terminal.tsx';

const TERMINAL: readonly TerminalZeile[] = [
  { art: 'befehl', text: 'npm run setup' },
  { art: 'ok', text: 'Node, Docker und Supabase CLI gefunden' },
  { art: 'ok', text: 'Supabase lokal gestartet' },
  { art: 'ok', text: 'Migrationen und Testdaten eingespielt' },
  { art: 'ok', text: '.env.local geschrieben' },
  { art: 'hinweis', text: 'Demo-Logins: mandant · sachbearbeitung · partner' },
  { art: 'befehl', text: 'npm run dev' },
  { art: 'ausgabe', text: '→ Web  http://localhost:5173' },
  { art: 'ausgabe', text: '→ API  http://127.0.0.1:3000' },
];

type Health = { status: 'ok'; ki: string };
type StatusArt = 'gut' | 'neutral';

/** Kleiner Status rechts im Baustein; zeigt nur echte Werte. */
function StatusText({ art, children }: { art: StatusArt; children: ReactNode }) {
  return (
    <span
      className={`ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${art === 'gut' ? 'text-status-angenommen' : 'text-muted'}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

function healthStatus(
  health: { isPending: boolean; isError: boolean; data?: Health },
  wert: (data: Health) => { art: StatusArt; text: string },
) {
  if (health.isPending) return <StatusText art="neutral">prüft …</StatusText>;
  if (health.isError || !health.data) {
    return <StatusText art="neutral">nicht erreichbar</StatusText>;
  }
  const { art, text } = wert(health.data);
  return <StatusText art={art}>{text}</StatusText>;
}

function Baustein({
  icon: Icon,
  titel,
  status,
  pfad,
  children,
}: {
  icon: LucideIcon;
  titel: string;
  status: ReactNode;
  pfad: string;
  children: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-2 rounded-card border border-border bg-surface p-[18px]">
      <div className="flex items-center gap-2.5">
        <Icon aria-hidden="true" size={22} strokeWidth={1.8} className="shrink-0 text-brand" />
        <h3 className="m-0 text-base font-semibold">{titel}</h3>
        {status}
      </div>
      <p className="m-0 text-sm leading-normal text-muted-2">{children}</p>
      <span className="font-mono text-xs text-muted">{pfad}</span>
    </article>
  );
}

/** Springt zu einem Abschnitt der Seite (Hash-Router: echte Anker würden die Route ändern). */
function springeZu(event: MouseEvent<HTMLAnchorElement>, ziel: string) {
  event.preventDefault();
  const element = document.getElementById(ziel);
  if (!element) return;
  const ruhig = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView?.({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' });
  element.focus({ preventScroll: true });
}

const SCHRITTE: readonly ReactNode[] = [
  <span className="flex flex-col items-start gap-2">
    <span>
      Neues Repo aus der Vorlage anlegen: GitHub öffnet das Formular{' '}
      <strong>„Use this template“</strong>, Sie tragen nur den Namen ein.
    </span>
    <Button asChild className="py-2 text-center">
      <a href={neuesProjektUrl()} target="_blank" rel="noreferrer">
        Neues Projekt aus dieser Vorlage{' '}
        <span className="sr-only">(öffnet GitHub in einem neuen Tab)</span>
      </a>
    </Button>
    <span className="text-sm text-muted-2">
      Oder im Terminal: <Code>{neuesProjektBefehl()}</Code>
    </span>
  </span>,
  <>
    <Code>npm run setup</Code> startet alles lokal, auch die Datenbank.
  </>,
  <>
    Vertrag zuerst: den neuen Pfad in <Code>packages/contract/openapi.yaml</Code> eintragen.
  </>,
  <>
    Mit KI-Werkzeugen wie Claude Code bauen. Die Regeln stehen in <Code>AGENTS.md</Code>.
  </>,
  <>Pull Request öffnen. Die CI prüft Tests, Vertrag und Geheimnisse.</>,
];

export function StartSeite() {
  const api = useApi();
  const links = repoLinks(repoUrl);
  const health = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await api.GET('/health');
      if (!data) throw new Error('Die API antwortet nicht.');
      return data;
    },
  });

  return (
    <div className="flex flex-col gap-7">
      <title>Prototyp-Starter</title>

      <section
        aria-labelledby="hero-titel"
        className="flex flex-wrap items-center gap-7 rounded-hero bg-brand p-5 sm:p-9"
      >
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <span className="self-start rounded-full border border-hero-chip-border px-2.5 py-[5px] text-xs font-semibold tracking-[.05em] text-hero-chip uppercase">
            GitHub-Vorlage · „Use this template“
          </span>
          <h1
            id="hero-titel"
            className="m-0 text-[34px] leading-[1.1] font-heading tracking-[-0.025em] text-white sm:text-[44px]"
          >
            Ihr Prototyp läuft.
          </h1>
          <p className="m-0 max-w-[520px] text-[17px] leading-relaxed text-hero-text">
            Dieses Projekt wurde aus der Vorlage{' '}
            <strong className="text-white">prototyp-starter</strong> erstellt. Login, Rollen,
            Datenvertrag, KI-Schicht und CI sind schon eingerichtet. Sie bauen nur noch Ihre Idee.
          </p>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <a
              href="#schritte"
              onClick={(e) => springeZu(e, 'schritte')}
              className="inline-flex min-h-11 items-center rounded-control bg-white px-[18px] text-[15px] font-semibold text-brand no-underline hover:bg-brand-tint focus-visible:outline-white"
            >
              In 10 Minuten zum eigenen Prototyp
            </a>
            <Link
              to="/notizen"
              className="inline-flex min-h-11 items-center rounded-control border border-hero-button-border px-[18px] text-[15px] font-medium text-white no-underline hover:bg-white/10 focus-visible:outline-white"
            >
              Notizen-Beispiel ansehen
            </Link>
          </div>
        </div>
        <Terminal
          titel="Terminal: npm run setup und npm run dev starten alles lokal"
          zeilen={TERMINAL}
          className="flex-[1_1_440px]"
        />
      </section>

      <section
        aria-labelledby="beispielprojekt"
        className="flex flex-wrap items-center gap-x-8 gap-y-5 rounded-card border border-brand-tint-border bg-brand-tint p-6"
      >
        <div className="flex min-w-0 flex-[1_1_380px] flex-col items-start gap-2.5">
          <span className="rounded-full border border-brand-tint-border bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
            Beispielprojekt
          </span>
          <h2 id="beispielprojekt" className="m-0 text-2xl font-heading">
            Aus dieser Vorlage gebaut: {BEISPIEL_PROJEKT.name}
          </h2>
          <p className="m-0 text-[15px] leading-normal text-muted-2">
            {BEISPIEL_PROJEKT.beschreibung}
          </p>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <Button asChild>
              <a href={BEISPIEL_PROJEKT.demo} target="_blank" rel="noreferrer">
                Live-Demo ansehen <span className="sr-only">(öffnet in einem neuen Tab)</span>
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href={BEISPIEL_PROJEKT.code} target="_blank" rel="noreferrer">
                Code auf GitHub <span className="sr-only">(öffnet in einem neuen Tab)</span>
              </a>
            </Button>
          </div>
        </div>
        <img
          src={beispielBild}
          alt={BEISPIEL_PROJEKT.bildText}
          width={800}
          height={500}
          decoding="async"
          className="h-auto w-full max-w-[440px] flex-[1_1_300px] rounded-tile border border-brand-tint-border shadow-sm"
        />
      </section>

      <section aria-labelledby="bausteine" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5">
          <h2 id="bausteine" className="m-0 text-[22px] font-heading tracking-[-0.01em]">
            Schon eingebaut
          </h2>
          <span className="text-sm text-muted">
            Gemeinsame Bausteine, die jedes neue Produkt mitbekommt
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          <Baustein
            icon={Lock}
            titel="Login"
            pfad="packages/auth"
            status={healthStatus(health, () => ({ art: 'gut', text: 'läuft' }))}
          >
            Supabase Auth mit E-Mail und Passwort. Kein selbst gebauter Krypto-Code.
          </Baustein>
          <Baustein
            icon={ShieldCheck}
            titel="Rollen und Rechte"
            pfad="packages/auth · supabase/migrations"
            status={<StatusText art="gut">{`${ROLES.length} Rollen`}</StatusText>}
          >
            Eine Funktion <Code>can()</Code> entscheidet, die Datenbank sichert mit RLS ein zweites
            Mal.
          </Baustein>
          <Baustein
            icon={FileText}
            titel="Datenvertrag"
            pfad="packages/contract"
            status={<StatusText art="gut">Typen aktuell</StatusText>}
          >
            OpenAPI ist die Quelle. Typen werden erzeugt, die CI stoppt Änderungen, die etwas kaputt
            machen.
          </Baustein>
          <Baustein
            icon={Sparkle}
            titel="KI-Schicht"
            pfad="packages/ai"
            status={healthStatus(health, ({ ki }) =>
              ki === 'keine'
                ? { art: 'neutral', text: 'nicht aktiv' }
                : { art: 'gut', text: `aktiv: ${ki}` },
            )}
          >
            Anbieter austauschbar: mock, recorded, Claude oder ein eigenes Modell in der EU. Jede
            Antwort wird geprüft.
          </Baustein>
          <Baustein
            icon={Search}
            titel="Suche (RAG)"
            pfad="packages/ai · pgvector folgt"
            status={<StatusText art="gut">bereit</StatusText>}
          >
            <Code>retrieve()</Code> findet passende Textstellen per Stichwort; Vektor- und
            Hybridsuche sind vorbereitet.
          </Baustein>
          <Baustein
            icon={GitBranch}
            titel="CI und Freigaben"
            pfad=".github/workflows"
            status={<StatusText art="gut">{`${CI_PRUEFUNGEN.length} Prüfungen`}</StatusText>}
          >
            Tests, Vertrag, Datenbank, E2E und Geheimnis-Scan bei jedem Pull Request und auf main.
            Live erst nach Freigabe.
          </Baustein>
        </div>
      </section>

      <div className="flex flex-wrap items-start gap-5">
        <Card
          id="schritte"
          tabIndex={-1}
          aria-labelledby="zehn-minuten"
          className="flex min-w-0 flex-[1_1_520px] flex-col gap-4 focus:outline-none"
        >
          <h2 id="zehn-minuten" className="m-0 text-xl font-heading">
            In 10 Minuten zum eigenen Prototyp
          </h2>
          <ol className="m-0 flex list-none flex-col gap-3.5 p-0">
            {SCHRITTE.map((schritt, i) => (
              <li key={i} className="flex gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-white"
                >
                  {i + 1}
                </span>
                <span className="pt-[3px] text-[15px] leading-[1.55]">{schritt}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-1.5 rounded-tile border border-hinweis-border bg-hinweis-bg px-4 py-3.5">
            <strong className="text-sm font-semibold text-hinweis-titel">
              Prüft immer ein Mensch (aus AGENTS.md)
            </strong>
            <span className="text-sm leading-normal text-hinweis-text">
              Login, Rechte, RLS, Migrationen, Datenexport, KI-Prompts und neue Abhängigkeiten.
            </span>
          </div>
        </Card>

        <NotizenBeispiel />
      </div>

      <section
        aria-labelledby="produktion"
        className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-card border border-dashed border-border-strong bg-surface px-6 py-5"
      >
        <div className="flex flex-[1_1_480px] flex-col gap-1">
          <h2 id="produktion" className="m-0 text-[17px] font-heading">
            Ein Prototyp ist noch kein Produkt
          </h2>
          <p className="m-0 text-sm leading-normal text-muted-2">
            Vor dem Livegang fehlen noch: Hosting, Backups, Monitoring, Pseudonymisierung, AVV und
            DSFA, Penetrationstest, Rate Limits und Audit-Log.
          </p>
        </div>
        {links && (
          <a
            href={links.checkliste}
            className="inline-flex min-h-11 items-center text-sm font-semibold"
          >
            Checkliste ansehen →
          </a>
        )}
      </section>
    </div>
  );
}
