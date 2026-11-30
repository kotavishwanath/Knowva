export const REGIONS = ["UK", "US", "AU", "IN"] as const;
export type Region = (typeof REGIONS)[number];

export interface RegionInfo {
  id: Region;
  name: string;
  flag: string;
  frameworks: string;
  currency: string;
  locale: string;
}

export const REGION_INFO: Record<Region, RegionInfo> = {
  UK: {
    id: "UK",
    name: "United Kingdom",
    flag: "🇬🇧",
    frameworks: "EYFS · KS1–KS4 · GCSE",
    currency: "GBP",
    locale: "en-GB",
  },
  US: {
    id: "US",
    name: "United States",
    flag: "🇺🇸",
    frameworks: "Pre-K–Grade 10 · Common Core · NGSS",
    currency: "USD",
    locale: "en-US",
  },
  AU: {
    id: "AU",
    name: "Australia",
    flag: "🇦🇺",
    frameworks: "ACARA F–10",
    currency: "AUD",
    locale: "en-AU",
  },
  IN: {
    id: "IN",
    name: "India",
    flag: "🇮🇳",
    frameworks: "NEP 2020 · CBSE · ICSE",
    currency: "INR",
    locale: "en-IN",
  },
};

export function formatMoney(amount: number, region: Region): string {
  const info = REGION_INFO[region];
  return new Intl.NumberFormat(info.locale, {
    style: "currency",
    currency: info.currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
