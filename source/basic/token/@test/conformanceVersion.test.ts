/* Copyright ® 2020-2026 by 柏大衛. All rights reserved. */

import { describe, expect, it } from 'vitest';

import { CONFORMANCE_VERSION, ConformanceVersion } from '../conformanceVersion';

describe('conformanceVersion (unit)', () => {
   it('exports the CONFORMANCE_VERSION token type', () => {
      expect(CONFORMANCE_VERSION).toBe('CONFORMANCE_VERSION');
   });

   it('defaults to the 5th edition of XML 1.0', () => {
      const confVer = new ConformanceVersion();

      expect(confVer).toEqual({ edition: 5, type: CONFORMANCE_VERSION, version: 1 });
   });

   it('defaults XML 1.0 to its 5th edition', () => {
      const confVer = new ConformanceVersion(1);

      expect(confVer).toEqual({ edition: 5, type: CONFORMANCE_VERSION, version: 1 });
   });

   it('defaults XML 1.1 to its 2nd edition', () => {
      const confVer = new ConformanceVersion(1.1);

      expect(confVer).toEqual({ edition: 2, type: CONFORMANCE_VERSION, version: 1.1 });
   });

   it('takes a version and an edition', () => {
      const confVer = new ConformanceVersion(1.1, 3);

      expect(confVer).toEqual({ edition: 3, type: CONFORMANCE_VERSION, version: 1.1 });
   });

   it('takes a version and edition pair', () => {
      const confVer = new ConformanceVersion({ edition: 6, version: 1 });

      expect(confVer).toEqual({ edition: 6, type: CONFORMANCE_VERSION, version: 1 });
   });

   it('copies another instance', () => {
      const original = new ConformanceVersion(1, 4);

      const copy = new ConformanceVersion(original);

      expect(copy).toEqual({ edition: 4, type: CONFORMANCE_VERSION, version: 1 });
   });
});
