// ============================================================================
// EventLayer — Shared Types
// ============================================================================
// This is the single source of truth for every type used across the SDK,
// server, and UI packages. All packages import from @eventlayer/types.
// ============================================================================

// ----------------------------------------------------------------------------
// Schema Definition Types
// ----------------------------------------------------------------------------

/**
 * The primitive field types supported in an EventLayer schema.
 * Every field in every event must be one of these three types.
 */
export type FieldType = 'string' | 'number' | 'boolean';

/**
 * An EventSchema is a record mapping event names to their field definitions.
 * Each field definition maps a field name to its FieldType.
 *
 * @example
 * const schema = {
 *   payment_failed: { userId: 'string', amount: 'number' },
 *   user_signup: { email: 'string', referral: 'boolean' },
 * } satisfies EventSchema;
 */
export type EventSchema = Record<string, Record<string, FieldType>>;

/**
 * Maps a FieldType string to its corresponding TypeScript type.
 */
type FieldTypeToTS = {
  string: string;
  number: number;
  boolean: boolean;
};

/**
 * Given a schema S and an event name E, produces the typed payload object.
 * String fields become `string`, number fields become `number`, etc.
 *
 * @example
 * type Schema = { payment_failed: { userId: 'string', amount: 'number' } };
 * type Payload = InferPayload<Schema, 'payment_failed'>;
 * // => { userId: string; amount: number }
 */
export type InferPayload<S extends EventSchema, E extends keyof S> = {
  [K in keyof S[E]]: FieldTypeToTS[S[E][K]];
};

// ----------------------------------------------------------------------------
// Wire Format Types
// ----------------------------------------------------------------------------

/**
 * The wire format of an event after the SDK enriches it.
 * This is what gets sent over HTTP to the ingest endpoint and stored in the DB.
 */
export interface RawEvent {
  /** Unique identifier (UUID v4) */
  id: string;
  /** Event name from the schema */
  name: string;
  /** ISO 8601 timestamp of when the event occurred */
  timestamp: string;
  /** Semver version of the schema used to emit this event */
  schemaVersion: string;
  /** Hostname or custom identifier of the event source */
  source: string;
  /** The structured event payload, validated against the schema */
  payload: Record<string, string | number | boolean>;
  /** Optional untyped metadata for infra context (trace IDs, git SHA, etc.) */
  metadata?: Record<string, string>;
  /** Optional server version that processed this event (set server-side) */
  serverVersion?: string;
}

// ----------------------------------------------------------------------------
// Query Types
// ----------------------------------------------------------------------------

/** Operators available for filtering event fields. */
export type FilterOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains';

/**
 * Filter object used by the query API to search and paginate events.
 */
export interface EventFilter {
  /** Filter by event name */
  name?: string;
  /** ISO 8601 start of time range (inclusive) */
  from?: string;
  /** ISO 8601 end of time range (inclusive) */
  to?: string;
  /** Field-level conditions */
  where?: Array<{
    field: string;
    operator: FilterOperator;
    value: string | number | boolean;
  }>;
  /** Maximum number of events to return */
  limit?: number;
  /** Number of events to skip (for pagination) */
  offset?: number;
}

// ----------------------------------------------------------------------------
// Analytics Types
// ----------------------------------------------------------------------------

/**
 * A single data point in a trend chart — represents the count of events
 * within a time bucket.
 */
export interface TrendPoint {
  /** ISO 8601 timestamp of the bucket start */
  timestamp: string;
  /** Number of events in this bucket */
  count: number;
}

// ----------------------------------------------------------------------------
// Alert Types
// ----------------------------------------------------------------------------

/**
 * An alert rule that triggers when conditions are met within a time window.
 */
export interface AlertRule {
  /** Unique identifier */
  id: string;
  /** Which event to monitor */
  eventName: string;
  /** The condition that triggers the alert */
  condition: {
    /** Optional field to evaluate (omit for count-based alerts) */
    field?: string;
    /** The comparison operator */
    operator: 'count_exceeds';
    /** Threshold value */
    value: number;
  };
  /** Time window in seconds to evaluate the condition over */
  windowSeconds: number;
  /** Webhook URL to POST when the alert fires */
  webhookUrl: string;
  /** ISO 8601 timestamp of when this rule was created */
  createdAt: string;
}

// ----------------------------------------------------------------------------
// Storage Adapter Interface
// ----------------------------------------------------------------------------

/**
 * Abstract storage interface. The server uses this to read/write events.
 * Implementations can be swapped (SQLite, Postgres, etc.) without changing
 * any other code. All methods are async to support any backend.
 */
export interface StorageAdapter {
  /** Persist one or more events. Must be idempotent on event.id. */
  writeEvents(events: RawEvent[]): Promise<void>;

  /** Query events with filtering, pagination, and field conditions. */
  queryEvents(filter: EventFilter): Promise<{ events: RawEvent[]; total: number }>;

  /** Get aggregated event counts bucketed by hour or day. */
  getEventTrends(
    name: string,
    groupBy: 'hour' | 'day',
    from: string,
    to: string,
  ): Promise<TrendPoint[]>;

  /** Return the list of known event names from stored data. */
  getSchema(): Promise<string[]>;

  /** Create or update an alert rule. Upsert by rule.id. */
  upsertAlertRule(rule: AlertRule): Promise<void>;

  /** Return all configured alert rules. */
  getAlertRules(): Promise<AlertRule[]>;

  /** Delete an alert rule by ID. Returns true if deleted, false if not found. */
  deleteAlertRule(id: string): Promise<boolean>;
}

// ----------------------------------------------------------------------------
// Re-export API contract types
// ----------------------------------------------------------------------------

export * from './api.js';
