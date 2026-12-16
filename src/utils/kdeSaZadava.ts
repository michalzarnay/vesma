import { NAZOV_KROKU_1, WIZARD_STEPS } from '../types/wizard';

/**
 * Texty, ktoré mapérovi hovoria, čo musí vyplniť a kde sa zadáva ktorý údaj.
 *
 * - Nepovinné polia (issue #303): povinný je len názov areálu (`step1CanProceed`
 *   v `stepValidation.ts`). Kroky 2 – 5 to hovoria jedným spoločným textom,
 *   aby mapér nemal pocit, že bez údaja, ktorý obec bežne nemá, nemôže ísť ďalej.
 * - Podobné otázky pri rôznych objektoch (issue #302): strecha, odvod dažďovej
 *   vody a nádrže sa pýtajú v kroku Pozemky aj Budovy, ale vždy o inom objekte.
 *   Každá dvojica odkazuje na krok, kde sa pýta tá druhá.
 *
 * Názvy krokov sa berú z `WIZARD_STEPS`, aby odkazy nezastarali pri premenovaní.
 */

function nazovKroku(id: number): string {
  const krok = WIZARD_STEPS.find((s) => s.id === id);
  if (!krok) throw new Error(`Neznámy krok ${id}`);
  return krok.nazov;
}

export const KROK_POZEMKY = nazovKroku(2);
export const KROK_BUDOVY = nazovKroku(3);
export const KROK_INE_STAVBY = nazovKroku(4);
export const KROK_OPATRENIA = nazovKroku(5);

/** Kroky, ktoré zobrazujú poznámku o nepovinných poliach. */
export type KrokSNepovinnymiPoliami = 2 | 3 | 4 | 5;

/**
 * Poznámka o nepovinných poliach pre krok 2 – 5. Pri kroku 5 dodá, že jeho
 * údaje do hodnotenia nevstupujú — overuje to test v `kdeSaZadava.test.ts`.
 */
export function poznamkaNepovinnychPoli(krok: KrokSNepovinnymiPoliami): string {
  const zaklad =
    'Ak údaj nepoznáte, nechajte pole prázdne – netreba ho dohľadávať ani odhadovať nasilu. ' +
    `Povinný je len názov areálu v kroku ${NAZOV_KROKU_1}.`;
  if (krok === 5) {
    return (
      zaklad +
      ' Údaje o zamýšľaných opatreniach do skóre ani do porovnania areálov nevstupujú, idú len do exportu ako podklad' +
      ' – napr. hladinu podzemnej vody vyplňte, len ak ju poznáte.'
    );
  }
  return zaklad + ' Čím menej údajov zadáte, tým je výsledok orientačnejší.';
}

/** Krok Pozemky, blok vegetačnej strechy: o ktorú strechu ide a prečo iné hranice sklonu. */
export const ODKAZ_STRECHA_V_POZEMKOCH =
  `Strechu budov (typ, sklon, zateplenie) zadávate v kroku ${KROK_BUDOVY}. Sem patrí len vegetačná strecha ` +
  `na drobných stavbách bez základov z kroku ${KROK_INE_STAVBY} (altánok, prístrešok). Typy sú tu rozdelené ` +
  'podľa metodiky Klimasken, preto sa hranica sklonu líši od typu strechy budovy.';

/** Krok Budovy, sekcia Strecha: o ktorú strechu ide. */
export const ODKAZ_STRECHA_V_BUDOVACH =
  `Tu zadávate strechu tejto budovy. Vegetačnú strechu na altánku či prístrešku (krok ${KROK_INE_STAVBY}) ` +
  `zadávate v kroku ${KROK_POZEMKY}.`;

/**
 * Krok Budovy, odvod vody z budovy. Výpočet ho prepočítava na plochu pôdorysu
 * (`useScoring.ts`, `mziKlimasken.ts` „Zo strechy na pozemok“), ide teda o vodu
 * zo strechy, nie z okolia budovy.
 */
export const TOOLTIP_ODVOD_VODY_Z_BUDOVY =
  'Kam odteká dažďová voda zo strechy tejto budovy? Rozdeľte 100 %. Vodu z nezastavaného okolia ' +
  `(dvor, chodníky, trávnik) zadávate v kroku ${KROK_POZEMKY} pri odvode vody z pozemku.`;

/** Krok Pozemky, odvod vody z pozemku do retenčnej nádrže. */
export const TOOLTIP_ODVOD_POZEMKU_DO_NADRZE =
  'Voda z plôch pozemku sa zachytáva v zásobníku (napr. podzemná betónová nádrž, plastový kontajner) a neskôr ' +
  `využíva na závlahu alebo úžitkovú vodu. Vodu zo striech budov rozdeľujete v kroku ${KROK_BUDOVY}.`;

/**
 * Krok Pozemky, nádrže na dažďovú vodu. Objem nádrží sa do hodnotenia berie len
 * z pozemkov (`mziKlimasken.ts`, `useScoring.ts`), preto sa zadáva len tu.
 */
export const ODKAZ_NADRZE_V_POZEMKOCH =
  'Nádrže zadajte len tu, aj keď do nich tečie voda zo striech budov – objem nádrží sa do hodnotenia berie ' +
  `len odtiaľto. V kroku ${KROK_BUDOVY} pri odvode vody zo strechy už len uvediete podiel „do retenčnej nádrže“.`;
