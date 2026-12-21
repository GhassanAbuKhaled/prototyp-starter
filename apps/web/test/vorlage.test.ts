import { describe, expect, it } from 'vitest';
import { neuesProjektBefehl, neuesProjektUrl, VORLAGE_REPO } from '../src/lib/vorlage.ts';

describe('Vorlage', () => {
  it('zeigt auf das Repository der Vorlage', () => {
    expect(VORLAGE_REPO).toBe('GhassanAbuKhaled/prototyp-starter');
  });

  it('öffnet das Formular „Use this template“ von GitHub', () => {
    expect(neuesProjektUrl()).toBe('https://github.com/GhassanAbuKhaled/prototyp-starter/generate');
    expect(neuesProjektUrl('beispiel/vorlage')).toBe(
      'https://github.com/beispiel/vorlage/generate',
    );
  });

  it('nennt denselben Weg für die GitHub CLI', () => {
    expect(neuesProjektBefehl('beispiel/vorlage')).toBe(
      'gh repo create mein-projekt --private --template beispiel/vorlage --clone',
    );
  });
});
