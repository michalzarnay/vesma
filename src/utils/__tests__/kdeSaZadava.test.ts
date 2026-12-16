import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  createEmptyAreal, createEmptyBGOpatrenie, createEmptyPozemok, type Areal,
} from '../../types/areal';
import { NAZOV_KROKU_1, WIZARD_STEPS } from '../../types/wizard';
import { computeScore } from '../../hooks/useScoring';
import { computeRecommendations } from '../../hooks/useRecommendations';
import { computeAreaComparisonScore } from '../comparisonScoring';
import { step1CanProceed } from '../stepValidation';
import {
  ODKAZ_NADRZE_V_POZEMKOCH, ODKAZ_STRECHA_V_BUDOVACH, ODKAZ_STRECHA_V_POZEMKOCH,
  TOOLTIP_ODVOD_POZEMKU_DO_NADRZE, TOOLTIP_ODVOD_VODY_Z_BUDOVY, poznamkaNepovinnychPoli,
} from '../kdeSaZadava';

/** Areál s pozemkom a budovou, aby sa počítali všetky zložky skóre. */
function vyplnenyAreal(): Areal {
  const areal = createEmptyAreal();
  areal.nazov = 'Test';
  const p = createEmptyPozemok();
  p.priepustnaPlochaCelkom = 300;
  p.spevnenaPlochaCelkom = 200;
  areal.pozemky = [p];
  areal.budovy[0].plochaPodorysu = 400;
  areal.budovy[0].strechaTyp = 1;
  return areal;
}

describe('Nepovinné polia (issue #303)', () => {
  it('povinný je len názov areálu – poznámka to hovorí v každom kroku 2 – 5', () => {
    expect(step1CanProceed({ nazov: 'X' })).toBe(true);
    for (const krok of [2, 3, 4, 5] as const) {
      const text = poznamkaNepovinnychPoli(krok);
      expect(text).toContain('nechajte pole prázdne');
      expect(text).toContain(`Povinný je len názov areálu v kroku ${NAZOV_KROKU_1}`);
    }
  });

  it('údaje kroku 5 nevstupujú do skóre, odporúčaní ani porovnania – ako tvrdí poznámka', () => {
    expect(poznamkaNepovinnychPoli(5)).toContain('nevstupujú');

    const bez = vyplnenyAreal();
    const s = vyplnenyAreal();
    s.id = bez.id;
    s.budovy[0].id = bez.budovy[0].id;
    s.pozemky[0].id = bez.pozemky[0].id;
    const o = createEmptyBGOpatrenie();
    Object.assign(o, {
      nazov: 'Akumulačná nádrž', naParcele: '2307', inaBudovaMimoUSK: 'nie',
      ochrannePasma: 'vodovod', potencialZnecistenia: 'parkovisko', hladinaPodzemnejVody: '2 m',
      vzdialenostVodnehoToku: 50, vplyvOchranaPredPovodniami: 'áno',
      vplyvZranitelneSkupiny: 'seniori', prekazky: 'žiadne',
    });
    s.bgOpatrenia = [o];

    expect(computeScore(s)).toEqual(computeScore(bez));
    expect(computeRecommendations(s)).toEqual(computeRecommendations(bez));
    expect(computeAreaComparisonScore(s)).toEqual(computeAreaComparisonScore(bez));
  });

  it.each([
    ['../../components/wizard/Step2_Pozemky.tsx', 2],
    ['../../components/wizard/Step3_Budovy.tsx', 3],
    ['../../components/wizard/Step4_IneStavby.tsx', 4],
    ['../../components/wizard/Step5_BGOpatrenia.tsx', 5],
  ])('%s zobrazuje spoločnú poznámku', (cesta, krok) => {
    const zdroj = readFileSync(new URL(cesta, import.meta.url), 'utf8');
    expect(zdroj).toContain(`<NepovinnePoznamka krok={${krok}} />`);
  });
});

describe('Podobné otázky pri rôznych objektoch (issue #302)', () => {
  const nazvy = WIZARD_STEPS.map((s) => s.nazov);

  it('každý odkaz menuje existujúci krok', () => {
    const odkazy = [
      ODKAZ_STRECHA_V_POZEMKOCH, ODKAZ_STRECHA_V_BUDOVACH, ODKAZ_NADRZE_V_POZEMKOCH,
      TOOLTIP_ODVOD_VODY_Z_BUDOVY, TOOLTIP_ODVOD_POZEMKU_DO_NADRZE,
    ];
    for (const text of odkazy) {
      const zaOdkazom = text.split(/[vV] kroku /).slice(1);
      expect(zaOdkazom.length).toBeGreaterThan(0);
      for (const zvysok of zaOdkazom) expect(nazvy.some((n) => zvysok.startsWith(n))).toBe(true);
    }
  });

  it('strecha: krok Pozemky odkazuje na Budovy a naopak', () => {
    expect(ODKAZ_STRECHA_V_POZEMKOCH).toContain('v kroku Budovy');
    expect(ODKAZ_STRECHA_V_BUDOVACH).toContain('v kroku Pozemky');
  });

  it('odvod vody: budova = voda zo strechy, okolie patrí do Pozemkov', () => {
    expect(TOOLTIP_ODVOD_VODY_Z_BUDOVY).toContain('zo strechy tejto budovy');
    expect(TOOLTIP_ODVOD_VODY_Z_BUDOVY).toContain('v kroku Pozemky');
    expect(TOOLTIP_ODVOD_POZEMKU_DO_NADRZE).toContain('Voda z plôch pozemku');
    expect(TOOLTIP_ODVOD_POZEMKU_DO_NADRZE).toContain('v kroku Budovy');
  });

  it('nádrže sa do hodnotenia berú z pozemku – preto sa zadávajú len tam', () => {
    const bez = vyplnenyAreal();
    const s = vyplnenyAreal();
    s.pozemky[0].podzemneNadobyObjem = 20;
    expect(computeScore(s)).not.toEqual(computeScore(bez));
    expect(ODKAZ_NADRZE_V_POZEMKOCH).toContain('Nádrže zadajte len tu');
  });
});
