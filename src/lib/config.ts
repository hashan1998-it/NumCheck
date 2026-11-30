/**
 * One age band: a report up to `maxDays` old counts with `weight`.
 * `maxDays` is inclusive, so a report exactly 180 days old is in the
 * `maxDays: 180` band.
 */
export type AgeBand = {
  readonly maxDays: number;
  readonly weight: number;
};

/**
 * An account younger than 7 days is a new account. Reports from new accounts
 * count less, so someone cannot make fresh accounts to push a number to High.
 */
export const NEW_ACCOUNT_DAYS = 7;

/**
 * A number with fewer than 3 visible reports shows Unverified, so one or two
 * reports (possibly from one angry person) cannot label a number as risky.
 */
export const MIN_REPORTS_FOR_RISK = 3;

/** A report from a new account counts 0.5 instead of 1 (FR-RISK-02). */
export const NEW_ACCOUNT_WEIGHT = 0.5;

/**
 * A `spam` report counts half, because marketing calls are annoying but not
 * as harmful as a scam (FR-RISK-04).
 */
export const SPAM_WEIGHT = 0.5;

/** Net score 1 or more shows Medium (FR-RISK-06). */
export const RISK_MEDIUM_AT = 1;

/** Net score 3 or more shows High (FR-RISK-06). */
export const RISK_HIGH_AT = 3;

/**
 * Older reports count less: up to 180 days 1, up to 365 days 0.5, older 0.25
 * (FR-RISK-03). Numbers get passed to new owners, so a scam report from two
 * years ago says little about who has the number today. The last band is
 * `Infinity`, so every age, however old, falls into some band.
 */
export const AGE_WEIGHTS = [
  { maxDays: 180, weight: 1 },
  { maxDays: 365, weight: 0.5 },
  { maxDays: Infinity, weight: 0.25 },
] as const satisfies readonly AgeBand[];

/**
 * A report description must be 10 to 500 characters (FR-REPORT-02).
 * Under 10 says nothing useful ("scam"); over 500 is hard to read on a phone.
 */
export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 500;

/** The home page feed shows the 20 most recent reports. */
export const FEED_SIZE = 20;

/**
 * Copies of values that database triggers enforce, kept here only for UI text
 * such as "You can submit 10 reports per day". The trigger is the real rule.
 * If a value changes, change it in the migration SQL too, or the text
 * will promise a limit the database does not apply.
 */
export const REPORT_RATE_LIMIT = 10;
export const REPORT_RATE_WINDOW_HOURS = 24;
export const BRIGADING_REPORTS = 5;
export const BRIGADING_WINDOW_HOURS = 1;
export const FLAG_HOLD_COUNT = 3;
