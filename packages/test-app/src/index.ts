// ============================================================================
// EventLayer Test App — Entry Point
// ============================================================================
// A fake app that uses the SDK and emits dummy events on a timer.
// Used for local development only.
// ============================================================================

import { createEventLayer } from '@eventlayer/sdk';

const _client = createEventLayer();

// eslint-disable-next-line no-console
console.log('test app ready');
