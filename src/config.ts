/**
 * Every tunable number of the engine, each with the rule or decision it comes from.
 * Change a value here, never inline in a module.
 */

// Storage names (ARC-02, ARC-05, S9): every name carries the learn-spanish- prefix.
export const DB_NAME = 'learn-spanish-data';
/** The preview's own database and its flag in sessionStorage (S51). */
export const PREVIEW_DB_NAME = 'learn-spanish-preview';
export const PREVIEW_KEY = 'learn-spanish-preview';
export const DB_VERSION = 1;
/** Event schema version stamped on every event (ARC-06). Bump with a migration step in src/store/migrations.ts. */
export const EVENT_SCHEMA = 1 as const;
export const PREFS_KEY = 'learn-spanish-prefs';
/** localStorage holds UI preferences only, under 4 KiB (ARC-05). */
export const PREFS_MAX_BYTES = 4096;
export const CACHE_SHELL_PREFIX = 'learn-spanish-shell-';
export const CACHE_UNITS = 'learn-spanish-units';
export const CACHE_MEDIA = 'learn-spanish-media';

// Scheduling day (MEM-24): the day starts at 04:00 local time.
export const DAY_START_HOUR = 4;

// FSRS parameters (MEM-02 to MEM-04). ts-fsrs stays on 5.4.2 (MEM-02, ARC-14).
export const RETENTION_DEFAULT = 0.9;
export const RETENTION_MIN = 0.8;
export const RETENTION_MAX = 0.95;
export const MAXIMUM_INTERVAL = 36500;
export const ENABLE_FUZZ = true;
export const ENABLE_SHORT_TERM = true;
export const LEARNING_STEPS = ['1m', '10m'] as const;
export const RELEARNING_STEPS = ['10m'] as const;

// Review forecast (S17, MEM-03).
export const FORECAST_DAYS = 7;
export const FORECAST_DEFAULT_REVIEW_SECONDS = 10;
export const FORECAST_FEEDBACK_SECONDS = 4;
export const FORECAST_MEDIAN_WINDOW = 200;
/** Share of the daily goal the 7-day review forecast may reach before new material is held (S17, provisional). */
export const REVIEW_BUDGET_SHARE = 0.4;

// Cards and unlocks (MEM-25, VOC-07, MTH-08).
/** Productive core: lemmas at or under this frequency rank always get an en_es_typed card (VOC-07). */
export const PRODUCTIVE_CORE_RANK = 1000;
/** Correct meaning recalls needed before form recall unlocks (VOC-07). */
export const UNLOCK_MEANING_RECALLS = 2;

// Answer checker (ARC-25, ARC-26).
/** A typo is accepted only when the folded target has at least this many letters (ARC-26). */
export const TYPO_MIN_LETTERS = 5;
/** English meaning recall accepts distance 1 only on alternatives of at least this many letters. */
export const MEANING_TYPO_MIN_LETTERS = 5;

// Backup and recordings (ARC-10 to ARC-12, SPE-17).
export const SNAPSHOT_DAYS = 7;
export const RECORDING_RETENTION_DAYS = 30;
/** A recording stops at 30 seconds with a note; no timer is shown (mechanics, speak). */
export const RECORD_MAX_MS = 30_000;
/** Model clips are normalised to this RMS by the audio pipeline (audio.md); Compare matches the learner to it (SPE-17). */
export const MODEL_RMS_DBFS = -20;
/** Compare's learner gain stays within this many dB, so a near-silent take is not blown up into noise. */
export const RECORD_GAIN_MAX_DB = 20;
/** Blocks above this level count as voiced for the matched RMS and the voiced duration. */
export const RECORD_VOICE_GATE_DBFS = -45;
/** Analysis PCM rate (SPE-15); the recorder falls back to the device rate where a 16 kHz context is refused. */
export const RECORD_ANALYSIS_RATE = 16_000;
export const BACKUP_FORMAT = 'learn-spanish-backup';
export const BACKUP_FORMAT_VERSION = 1;
/** A restore link is offered only when the payload is at most this many characters (ARC-11). */
export const RESTORE_LINK_MAX = 32_768;
/** Backup reminder at every session end from this active day while storage is not persisted (synthesis, failure mode 8). */
export const BACKUP_REMINDER_FROM_DAY = 3;
/** With persisted storage, remind this many days after the last backup. */
export const BACKUP_PERSISTED_DAYS = 30;
/** While storage is not persisted: days a backup, or a "Not now", keeps the offer away (S73) */
export const BACKUP_UNPERSISTED_DAYS = 7;
/** iOS Safari tab notice at most weekly (ARC-09). */
export const IOS_NOTICE_DAYS = 7;

// Planner: session sizes (MEM-28, MOT-07, MOT-08, MEM-27, MOT-28).
/** S25: 25 minutes, from the load simulation (15 fitted about a third of the v1 sessions in 90 days). */
export const DAILY_MINUTES_DEFAULT = 25;
/** Minutes of a sitting after which a classic lesson offers a clean stop (S74; attention and SLA-18 argue for short sittings) */
export const SITTING_MINUTES = 12;
/** The stop is offered only while more than this many authored minutes of the lesson are left */
export const SITTING_MIN_REST_MINUTES = 5;
export const SHORT_SESSION_MINUTES = 5;
export const MINIMUM_SESSION_REVIEWS = 10;
/** Welcome back after this many missed scheduling days (MOT-08). */
export const WELCOME_GAP_DAYS = 2;
export const WELCOME_MINUTES = 5;
export const WELCOME_WARMUP_TRIALS = 3;
export const WELCOME_WARMUP_R = 0.85;
export const EXTRA_MAX_TRIALS = 10;
export const EXTRA_EXCLUDE_MINUTES = 60;
/** Fresh start after this many days away (MOT-09). */
export const FRESH_START_GAP_DAYS = 7;
/** Skip-ahead test (S45): no unit starts after this much answering; one answer counts for at most a minute. */
export const SKIP_LIMIT_MINUTES = 13;
export const SKIP_ANSWER_MAX_MS = 60_000;
/** Misses the block of Pre-A1 core questions allows (10 of 12 pass). */
export const SKIP_BLOCK_MISSES = 2;
/** An unfinished test can be continued for this many days; after that its answers are old. */
export const SKIP_OPEN_DAYS = 7;
/** The first sessions skip the review block so each reaches its task dialogue (APP-14). */
export const FIRST_SESSIONS_NO_REVIEW = 3;

// Planner: review cap (MEM-13) and accuracy band (MEM-23, MOT-22).
export const REVIEW_CAP_DEFAULT = 60;
export const REVIEW_CAP_WINDOW_DAYS = 14;
export const REVIEW_CAP_MIN_ACTIVE_DAYS = 5;
export const ACCURACY_WINDOW = 20;
export const ACCURACY_LOW = 0.75;
export const ACCURACY_HIGH = 0.92;
export const ACCURACY_HIGH_WINDOW = 40;
export const STRUGGLE_WINDOW = 10;
export const STRUGGLE_BELOW = 0.6;
export const STRUGGLE_EASY_TRIALS = 2;
/** Spacer and easy trials have at least this retrievability (MEM-09, MOT-22). */
export const EASY_R = 0.9;

// Teacher voice (S26).
/** A grammar point passes at this first-attempt accuracy over its last trials; its note then shows collapsed (MEM-20, DEN-19). */
export const GRAMMAR_PASS_ACCURACY = 0.9;
export const GRAMMAR_PASS_TRIALS = 10;
/** An earned-achievement line shows at most once per this many trials (VOI-06). */
export const ACHIEVEMENT_GAP = 10;

// Planner: queue constraints (MEM-07, MEM-09 to MEM-11, MEM-16, MTH-02, VOC-13).
export const QUEUE_MIN_GAP = 4;
export const REQUEUE_MIN = 4;
export const REQUEUE_MAX = 10;
/** Re-queues of one failed trial before it gives up (the model is shown each time). */
export const MAX_REQUEUES = 3;
export const SESSION_MAX_CORRECT = 3;
export const REPROMPT_GAPS = [4, 8, 16] as const;
export const CATEGORY_RUN_MAX = 3;
export const RECALL_SHARE_MIN = 0.7;
export const CONFUSION_PAIR_LIMIT = 2;

// Introduction sequence (MEM-14, VOC-06, VOC-08, MTH-08).
export const INTRO_BATCH = 4;
export const INTRO_AUDIO_PLAYS = 2;
/** Silence between a new word's two plays, so they sound like the word said twice, not a loop (live-test 2026-12-14). */
export const INTRO_AUDIO_GAP_MS = 900;
/** The line saying why a new word plays twice shows until the learner has met this many new words. */
export const INTRO_TWICE_NOTE_UNTIL = 3;
export const INTRO_OPTIONS = 4;

// Re-encounters and delayed checks (MEM-12, GAM-16, ASM-30).
/** Re-encounter windows start at +1, +5 and +21 days (MEM-12: +1, +5 to 7, +21 to 35). */
export const REENCOUNTER_DAYS = [1, 5, 21] as const;
/** S36: re-encounters one session holds; the rest wait for a later session (MOT-17, MOT-08). */
export const REENCOUNTERS_PER_SESSION = 3;
export const EPISODE_CHECK_HOURS = 24;
export const EPISODE_CHECK_ITEMS = 2;
export const UNIT_PROBE_FROM = 21;
export const UNIT_PROBE_TO = 35;
export const UNIT_PROBE_ITEMS = 10;
/** S36: delayed checks one session holds; the rest stay due. */
export const UNIT_PROBES_PER_SESSION = 1;
export const EPISODE_PROBES_PER_SESSION = 2;

// Story player (GAM-10, GAM-11, LIS-23).
/** A wrong prediction's carriers join the echo of sessions started within this many hours (GAM-11). */
export const CARRIER_ECHO_HOURS = 24;
/** Gap between story lines played in sequence */
export const LINE_GAP_MS = 400;
/**
 * Playback watchdog (SPE-05 kept: it never starts audio). A clip that has not reported its end this long after its
 * own length (at the rate in use) counts as done, so a sequence or an auto-advancing dialogue line cannot wait
 * forever on an `ended` event a device never fires. Clips without a known length get the fallback.
 */
export const PLAY_GRACE_MS = 4000;
export const PLAY_FALLBACK_MS = 20_000;

// Place-out (APP-18, S15, S46).
export const PLACEOUT_PASS = 0.9;
/** S46: words of skipped units that come back per scheduling day, over all skipped units (set by tests/sim/placed.test.ts:
 * at 2, about 1 lesson in 6 is lost to them in the first 30 days; at 3, about 1 in 3). */
export const PLACEOUT_DAILY = 2;

// Four strands (SLA-01, S18, MTH-27).
export const STRAND_MIN = 0.15;
export const STRAND_MAX = 0.35;
export const LANGUAGE_MAX = 0.4;
export const STRAND_ONLY_DAYS = 7;

// Dialogue engine (SPK-17, SPK-16, SLA-13).
export const LEARNER_NAME_DEFAULT = 'Sam';
export const SCRIPTED_DISTRACTORS = 2;
/** Unclear submissions on one turn: hints appear at the second, the recast at the third. */
export const UNCLEAR_HINTS_AT = 2;
export const UNCLEAR_RECAST_AT = 3;
export const SLOT_MAX_TOKENS = 3;
export const CHECK_REHEARSALS = 2;

// Learner model (S15, ASM-07, MEM-01, ARC-15, VOC-25).
export const KNOWN_AFTER_DAYS = 7;
export const KNOWN_MIN_DAYS = 3;
/** "Words that stayed" (S76): a word counts when first met this many days before it was asked */
export const STAYED_MET_DAYS = 21;
/** and when it had rested this many days since its last answer */
export const STAYED_REST_DAYS = 7;
/** Under this many such words in a week the number is not shown */
export const STAYED_MIN_WORDS = 10;
export const SKILL_EMA_ALPHA = 0.3;
export const SKILL_THRESHOLD = 0.85;
export const CALIBRATION_DAYS = 7;

// Habits (MOT-06, MOT-07, MOT-11, MOT-16).
/** Weekly target of active days, learner-chosen from 1 to 7 (MOT-06). */
export const WEEKLY_TARGET_DEFAULT = 5;
export const WEEKLY_TARGET_MIN = 1;
export const WEEKLY_TARGET_MAX = 7;
/** A day is active after this many graded reviews of the due ones (all of them when fewer were due, MOT-07). */
export const ACTIVE_DAY_REVIEWS = 10;
/** Daily minutes the learner can pick (MOT-16; the 15-minute default is open as S25). */
export const DAILY_MINUTES_CHOICES = [5, 10, 15, 20, 25, 30, 45, 60] as const;
/** The plan review prompt comes after this many days since the first active day, and after 2 weeks below target (MOT-11). */
export const PLAN_REVIEW_AFTER_DAYS = 14;
export const PLAN_REVIEW_WEEKS_BELOW = 2;
/** Default reminder time for the .ics file (MOT-12). */
export const REMINDER_TIME_DEFAULT = '19:00';
/** Vision scenes (MOT-24): 1 to 3 scenes, each mapped to at least 2 can-do statements. */
export const VISION_SCENES_MAX = 3;
export const VISION_CANDOS_MIN = 2;
/** Setup offers at a session's end (S32): after this many "Not now" taps an offer rests, then shows once more. */
export const OFFER_NOT_NOW_REST = 2;
export const OFFER_REST_DAYS = 14;
