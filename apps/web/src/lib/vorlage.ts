/**
 * Woher neue Projekte kommen: das Repository der Vorlage auf GitHub, nicht das Repository, in dem
 * diese App gerade läuft (ein Projekt aus der Vorlage ist selbst keine Vorlage). Wer die Vorlage
 * in eine eigene Organisation übernimmt, ändert nur diesen Wert.
 */
export const VORLAGE_REPO = 'GhassanAbuKhaled/prototyp-starter';

/** Öffnet das Formular „Use this template“ von GitHub: nur noch den Namen des neuen Repos eintragen. */
export const neuesProjektUrl = (repo: string = VORLAGE_REPO) =>
  `https://github.com/${repo}/generate`;

/** Derselbe Weg im Terminal mit der GitHub CLI. */
export const neuesProjektBefehl = (repo: string = VORLAGE_REPO) =>
  `gh repo create mein-projekt --private --template ${repo} --clone`;

/**
 * Ein echtes Projekt aus dieser Vorlage, verlinkt auf der Startseite. Wer die Vorlage für eigene
 * Projekte übernimmt, kann den Kasten entfernen oder hier ein eigenes Projekt eintragen.
 */
export const BEISPIEL_PROJEKT = {
  name: 'Mandatseingang',
  beschreibung:
    'Posteingang einer fiktiven Kanzlei: Eine KI sortiert Anfragen vor, der Code prüft jede Antwort, ein Mensch entscheidet.',
  bildText:
    'Mandatseingang: eine Anfrage mit markiertem Zitat, KI-Vorschlag mit bestandenen Prüfungen, Entscheidung und gefundenen Quellen',
  demo: 'https://ghassanabukhaled.github.io/mandatseingang/',
  code: 'https://github.com/GhassanAbuKhaled/mandatseingang',
} as const;
