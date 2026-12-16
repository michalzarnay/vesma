import { poznamkaNepovinnychPoli, type KrokSNepovinnymiPoliami } from '../../../utils/kdeSaZadava';

/**
 * Spoločná poznámka o nepovinných poliach v krokoch 2 – 5 (issue #303).
 * Text je v `kdeSaZadava.ts`, aby ho kroky nemali každý po svojom.
 */
export function NepovinnePoznamka({ krok }: { krok: KrokSNepovinnymiPoliami }) {
  return (
    <p className="text-xs text-gray-600" data-testid="nepovinne-polia">
      {poznamkaNepovinnychPoli(krok)}
    </p>
  );
}
