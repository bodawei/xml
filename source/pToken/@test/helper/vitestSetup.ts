/* Copyright ® 2026 by 柏大衛. All rights reserved. */

import { expect } from 'vitest';

import { toContainPTokenProps, toEqualRangeless } from './matchers';

expect.extend({ toContainPTokenProps, toEqualRangeless });
