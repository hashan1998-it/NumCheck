/**
 * This describes one age band: a report up to `maxDays` days old counts with
 * `weight`. The limit is inclusive, so a report exactly 180 days old belongs to
 * the band with `maxDays: 180`. `AGE_WEIGHTS` is a list of these bands, and the
 * risk calculation picks the first band that the report's age fits into.
 */
export type AgeBand = {
  readonly maxDays: number;
  readonly weight: number;
};

/**
 * This is how many days an account counts as new after it is created. Reports
 * from new accounts count less, so that someone cannot create fresh accounts to
 * push an innocent number to High.
 */
export const NEW_ACCOUNT_DAYS = 7;

/**
 * This is the smallest number of reports a number needs before it gets a risk
 * level. With fewer than 3 reports the number shows as Unverified, so one or
 * two reports, possibly from one angry person, cannot label a number as risky.
 */
export const MIN_REPORTS_FOR_RISK = 3;

/**
 * This is how much a report from a new account counts, compared to 1 for a
 * report from an older account. At half weight a new account can still warn
 * others, but it takes many new accounts to have the effect of a few real ones.
 */
export const NEW_ACCOUNT_WEIGHT = 0.5;

/**
 * This is how much a spam report counts compared to a scam report. Marketing
 * calls are annoying but not as harmful as a scam, so a number that only gets
 * spam reports rises to High more slowly.
 */
export const SPAM_WEIGHT = 0.5;

/**
 * This is the net score at which a number becomes Medium risk. A number with a
 * lower score is Low risk.
 */
export const RISK_MEDIUM_AT = 1;

/**
 * This is the net score at which a number becomes High risk. For example, 3
 * scam reports from older accounts in the last 180 days give exactly this
 * score.
 */
export const RISK_HIGH_AT = 3;

/**
 * These are the age bands. A report counts 1 if it is up to 180 days old, 0.5
 * if it is up to 365 days old, and 0.25 if it is older. Old reports count less
 * because phone numbers get passed on to new owners, so an old report may be
 * about someone who no longer has the number. The last band has no upper limit,
 * so every report fits into some band however old it is.
 */
export const AGE_WEIGHTS = [
  { maxDays: 180, weight: 1 },
  { maxDays: 365, weight: 0.5 },
  { maxDays: Infinity, weight: 0.25 },
] as const satisfies readonly AgeBand[];

/**
 * This is the shortest allowed report description, in characters. A description
 * shorter than this, such as "scam", tells other people nothing about what
 * happened.
 */
export const DESCRIPTION_MIN = 10;

/**
 * This is the longest allowed report description, in characters. A longer
 * description is hard to read on a phone, where most people will see it.
 */
export const DESCRIPTION_MAX = 500;

/**
 * This is how many of the most recent reports the home page feed shows, so
 * visitors can see what is being reported right now.
 */
export const FEED_SIZE = 20;

/**
 * This is how many reports one user can submit within
 * `REPORT_RATE_WINDOW_HOURS`. The real limit is enforced by a database trigger,
 * and this copy is only used for text such as "You can submit 10 reports per
 * day". If the limit changes, it must be changed in the migration SQL too, or
 * the text will promise a limit the database does not apply.
 */
export const REPORT_RATE_LIMIT = 10;

/**
 * This is the length of the report rate limit window, in hours. It is a copy of
 * the value in the database trigger, so a change here must also be made there.
 */
export const REPORT_RATE_WINDOW_HOURS = 24;

/**
 * This is how many reports from new accounts within `BRIGADING_WINDOW_HOURS`
 * make the database hold those reports for review. Many new accounts reporting
 * one number in a short time usually means a planned attack on that number. It
 * is a copy of the value in the database trigger, so a change here must also be
 * made there.
 */
export const BRIGADING_REPORTS = 5;

/**
 * This is the length of the brigading window, in hours. It is a copy of the
 * value in the database trigger, so a change here must also be made there.
 */
export const BRIGADING_WINDOW_HOURS = 1;

/**
 * This is how many flags from other users make the database hold a report for
 * review. A report that many people call false should not stay public while it
 * waits for a moderator. It is a copy of the value in the database trigger, so
 * a change here must also be made there.
 */
export const FLAG_HOLD_COUNT = 3;
