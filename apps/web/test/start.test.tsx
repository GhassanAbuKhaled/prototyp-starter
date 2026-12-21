import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CI_PRUEFUNGEN } from '../src/lib/ci.ts';
import { createDemoSession } from '../src/lib/demo-session.ts';
import { recordingBackend, renderApp } from './helpers.tsx';

function baustein(name: string) {
  return screen.getByRole('heading', { name, level: 3 }).closest('article') as HTMLElement;
}

describe('Startseite (Demo-Modus)', () => {
  it('öffnet als Demo-Partner mit Hero und Demo-Hinweis', async () => {
    renderApp('/');
    expect(
      screen.getByRole('heading', { name: 'Ihr Prototyp läuft.', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Partner' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Demo-Partner')).toBeInTheDocument();
    expect(screen.getByText(/alle Daten bleiben in Ihrem Browser\./)).toHaveTextContent(
      'Demo-Modus – alle Daten bleiben in Ihrem Browser.',
    );
  });

  it('zeigt in den Bausteinen nur echte Werte', async () => {
    renderApp('/');
    expect(await within(baustein('Login')).findByText('läuft')).toBeInTheDocument();
    expect(within(baustein('Rollen und Rechte')).getByText('3 Rollen')).toBeInTheDocument();
    expect(within(baustein('Datenvertrag')).getByText('Typen aktuell')).toBeInTheDocument();
    // Das Demo-Backend nutzt den Anbieter `recorded` (leere Aufzeichnungen, Mock als Fallback).
    expect(await within(baustein('KI-Schicht')).findByText('aktiv: recorded')).toBeInTheDocument();
    expect(within(baustein('Suche (RAG)')).getByText('bereit')).toBeInTheDocument();
    expect(
      within(baustein('CI und Freigaben')).getByText(`${CI_PRUEFUNGEN.length} Prüfungen`),
    ).toBeInTheDocument();
  });

  it('behauptet nur, was die Vorlage heute kann', () => {
    renderApp('/');
    // BM25 läuft; Vektor- und Hybridsuche sind Bausteine, pgvector kommt erst später.
    const suche = baustein('Suche (RAG)');
    expect(suche).toHaveTextContent(
      'retrieve() findet passende Textstellen per Stichwort; Vektor- und Hybridsuche sind vorbereitet.',
    );
    expect(within(suche).getByText('packages/ai · pgvector folgt')).toBeInTheDocument();
    // Die CI läuft bei Pull Requests und auf main, nicht bei jedem Push.
    expect(baustein('CI und Freigaben')).toHaveTextContent('bei jedem Pull Request und auf main');
    expect(baustein('KI-Schicht')).toHaveTextContent(
      'Anbieter austauschbar: mock, recorded, Claude oder ein eigenes Modell in der EU.',
    );
  });

  it('nennt im Terminal dieselbe API-Adresse wie npm run setup (Server bindet 127.0.0.1)', () => {
    renderApp('/');
    const terminal = screen.getByText(/^Terminal:/).closest('figure') as HTMLElement;
    expect(terminal).toHaveTextContent('http://127.0.0.1:3000');
    expect(terminal).not.toHaveTextContent('localhost:3000');
  });

  it('meldet „nicht erreichbar“, wenn /api/health nicht antwortet', async () => {
    const { backend } = recordingBackend();
    const store = createDemoSession({
      ...backend,
      fetch: (req) =>
        new URL(req.url).pathname === '/api/health'
          ? Promise.reject(new TypeError('Failed to fetch'))
          : backend.fetch(req),
    });
    renderApp('/', store);
    expect(await within(baustein('Login')).findByText('nicht erreichbar')).toBeInTheDocument();
    expect(within(baustein('KI-Schicht')).getByText('nicht erreichbar')).toBeInTheDocument();
  });

  it('legt im Beispiel-Feature eine Notiz an und zeigt die Rolle der Besitzerin', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const beispiel = screen.getByRole('region', { name: 'Beispiel-Feature: Notizen' });
    await within(beispiel).findByText('Rückfrage zur Rechnung klären');
    await user.type(within(beispiel).getByLabelText('Neue Notiz'), 'Erste eigene Notiz');
    await user.click(within(beispiel).getByRole('button', { name: 'Speichern' }));
    const zeile = (await within(beispiel).findByText('Erste eigene Notiz')).closest('li')!;
    expect(within(zeile).getByText('partner')).toBeInTheDocument();
    expect(within(beispiel).getByLabelText('Neue Notiz')).toHaveValue('');
  });

  it('meldet im Beispiel-Feature einen leeren Titel und sendet nichts', async () => {
    const user = userEvent.setup();
    const { backend, requests } = recordingBackend();
    renderApp('/', createDemoSession(backend));
    const beispiel = screen.getByRole('region', { name: 'Beispiel-Feature: Notizen' });
    await user.click(within(beispiel).getByRole('button', { name: 'Speichern' }));
    expect(
      await within(beispiel).findByText('Bitte geben Sie einen Titel ein.'),
    ).toBeInTheDocument();
    expect(requests.filter((r) => r.method === 'POST')).toHaveLength(0);
  });

  it('Schritt 1 öffnet das Formular „Use this template“ der Vorlage, auch ohne VITE_REPO_URL', () => {
    renderApp('/');
    const schritte = screen.getByRole('region', { name: 'In 10 Minuten zum eigenen Prototyp' });
    const knopf = within(schritte).getByRole('link', { name: /Neues Projekt aus dieser Vorlage/ });
    expect(knopf).toHaveAttribute(
      'href',
      'https://github.com/GhassanAbuKhaled/prototyp-starter/generate',
    );
    expect(knopf).toHaveAttribute('target', '_blank');
    expect(knopf).toHaveAttribute('rel', 'noreferrer');
    expect(knopf).toHaveAccessibleName(
      'Neues Projekt aus dieser Vorlage (öffnet GitHub in einem neuen Tab)',
    );
    expect(within(schritte).getAllByRole('listitem')[0]).toHaveTextContent(
      'gh repo create mein-projekt --private --template GhassanAbuKhaled/prototyp-starter --clone',
    );
  });

  it('verlinkt ein echtes Projekt aus der Vorlage: Live-Demo und Code, je in einem neuen Tab', () => {
    renderApp('/');
    const kasten = screen.getByRole('region', {
      name: 'Aus dieser Vorlage gebaut: Mandatseingang',
    });
    expect(kasten).toHaveTextContent('Posteingang einer fiktiven Kanzlei');
    const demo = within(kasten).getByRole('link', { name: /Live-Demo ansehen/ });
    const code = within(kasten).getByRole('link', { name: /Code auf GitHub/ });
    expect(demo).toHaveAttribute('href', 'https://ghassanabukhaled.github.io/mandatseingang/');
    expect(code).toHaveAttribute('href', 'https://github.com/GhassanAbuKhaled/mandatseingang');
    for (const link of [demo, code]) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noreferrer');
    }
    expect(demo).toHaveAccessibleName('Live-Demo ansehen (öffnet in einem neuen Tab)');
    const bild = within(kasten).getByRole('img', {
      name: /Mandatseingang: eine Anfrage mit markiertem Zitat/,
    });
    // Feste Maße gegen Layout-Sprünge; im ersten Bildschirm nicht verzögert laden.
    expect(bild).toHaveAttribute('width', '800');
    expect(bild).toHaveAttribute('height', '500');
    expect(bild).not.toHaveAttribute('loading', 'lazy');
    // Gleich unter dem Hero, vor den Bausteinen: sichtbar ohne Scrollen.
    const bausteine = screen.getByRole('region', { name: /Schon eingebaut/ });
    expect(
      kasten.compareDocumentPosition(bausteine) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(code).toHaveAccessibleName('Code auf GitHub (öffnet in einem neuen Tab)');
  });

  it('blendet Links auf das Repository aus, solange VITE_REPO_URL fehlt', () => {
    renderApp('/');
    expect(screen.queryByRole('link', { name: /Dokumentation/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Checkliste ansehen/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Notizen-Beispiel ansehen' })).toHaveAttribute(
      'href',
      '/notizen',
    );
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Version lokal');
  });
});
