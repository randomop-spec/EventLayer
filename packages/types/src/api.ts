// ============================================================================
// EventLayer — API Contract Types
// ============================================================================
// Defines the exact HTTP interface between server and UI.
// Both packages/server and packages/ui must conform to these types.
// Neither is allowed to invent their own request/response shapes.
// ============================================================================

import type { AlertRule, RawEvent, TrendPoint } from './index.js';

// ----------------------------------------------------------------------------
// POST /ingest/events
// ----------------------------------------------------------------------------

/** Request body for the event ingest endpoint. */
export interface IngestRequest {
  events: RawEvent[];
}

/** Response from the event ingest endpoint. */
export interface IngestResponse {
  /** Number of events successfully stored */
  received: number;
  /** Number of events skipped (e.g. duplicate IDs) */
  skipped: number;
}

// ----------------------------------------------------------------------------
// GET /api/events
// Query params: name?, from?, to?, where? (JSON string), limit?, offset?
// ----------------------------------------------------------------------------

/** Response from the events query endpoint. */
export interface GetEventsResponse {
  events: RawEvent[];
  total: number;
}

// ----------------------------------------------------------------------------
// GET /api/events/:name/trends
// Query params: from, to, groupBy ("hour" | "day")
// ----------------------------------------------------------------------------

/** Response from the event trends endpoint. */
export interface GetTrendsResponse {
  trends: TrendPoint[];
}

// ----------------------------------------------------------------------------
// GET /api/schema
// ----------------------------------------------------------------------------

/** Response from the schema discovery endpoint. */
export interface GetSchemaResponse {
  events: string[];
}

// ----------------------------------------------------------------------------
// GET /api/alerts
// ----------------------------------------------------------------------------

/** Response listing all alert rules. */
export interface GetAlertsResponse {
  rules: AlertRule[];
}

// ----------------------------------------------------------------------------
// POST /api/alerts
// ----------------------------------------------------------------------------

/** Request body for creating a new alert rule (id and createdAt are server-generated). */
export type CreateAlertRequest = Omit<AlertRule, 'id' | 'createdAt'>;

/** Response after creating an alert rule (includes generated id and createdAt). */
export type CreateAlertResponse = AlertRule;

// ----------------------------------------------------------------------------
// DELETE /api/alerts/:id
// ----------------------------------------------------------------------------

/** Response after deleting an alert rule. */
export interface DeleteAlertResponse {
  deleted: boolean;
}

// ----------------------------------------------------------------------------
// GET /health
// ----------------------------------------------------------------------------

/** Response from the health check endpoint. */
export interface ApiHealthResponse {
  status: 'ok' | 'degraded';
  uptime: number;
  version: string;
}

// ----------------------------------------------------------------------------
// Standard Error & Pagination
// ----------------------------------------------------------------------------

/** Standard error shape for all 4xx and 5xx responses. */
export interface ApiError {
  error: string;
  code: string;
}

/** Pagination convention — always this shape, never cursor-based. */
export interface PaginationParams {
  limit: number;
  offset: number;
}
