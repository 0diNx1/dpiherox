import { countryName, flag } from "@/lib/countries";

export function CountryBadge({ code, full = false }: { code?: string | null; full?: boolean }) {
  if (!code || !/^[A-Z]{2}$/.test(code)) return null;
  return (
    <span title={countryName(code)} className="inline-flex items-center gap-1 rounded border border-line px-1.5 align-middle text-[11px] leading-4">
      <span aria-hidden>{flag(code)}</span>{full ? countryName(code) : code}
    </span>
  );
}
