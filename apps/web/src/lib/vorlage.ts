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
