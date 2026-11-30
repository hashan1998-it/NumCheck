export type AgeBand = {
  readonly maxDays: number;
  readonly weight: number;
};

export const NEW_ACCOUNT_DAYS = 7;
export const MIN_REPORTS_FOR_RISK = 3;
export const NEW_ACCOUNT_WEIGHT = 0.5;
export const SPAM_WEIGHT = 0.5;
export const RISK_MEDIUM_AT = 1;
export const RISK_HIGH_AT = 3;

export const AGE_WEIGHTS = [
  { maxDays: 180, weight: 1 },
  { maxDays: 365, weight: 0.5 },
  { maxDays: Infinity, weight: 0.25 },
] as const satisfies readonly AgeBand[];

export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 500;
export const FEED_SIZE = 20;

export const REPORT_RATE_LIMIT = 10;
export const REPORT_RATE_WINDOW_HOURS = 24;
export const BRIGADING_REPORTS = 5;
export const BRIGADING_WINDOW_HOURS = 1;
export const FLAG_HOLD_COUNT = 3;
