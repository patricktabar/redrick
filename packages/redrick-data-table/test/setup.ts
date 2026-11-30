import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom keeps the previous tree between tests; without this, queries hit stale tables.
afterEach(cleanup);
