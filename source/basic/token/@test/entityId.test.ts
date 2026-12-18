/* Copyright ® 2020-2026 by 柏大衛. All rights reserved. */

import { describe, expect, it } from 'vitest';

import { ENTITY_ID, EntityId } from '../entityId';

describe('entityId (unit)', () => {
   it('exports the ENTITY_ID token type', () => {
      expect(ENTITY_ID).toBe('ENTITY_ID');
   });

   it('takes a system and a public identifier', () => {
      const entityId = new EntityId('foo.xml', '-//FOO//EN');

      expect(entityId).toEqual({ publicId: '-//FOO//EN', systemId: 'foo.xml', type: ENTITY_ID });
   });

   it('takes only a system identifier', () => {
      const entityId = new EntityId('foo.xml');

      expect(entityId).toEqual({ publicId: undefined, systemId: 'foo.xml', type: ENTITY_ID });
   });

   it('defaults the system identifier to an empty string', () => {
      const entityId = new EntityId();

      expect(entityId).toEqual({ publicId: undefined, systemId: '', type: ENTITY_ID });
   });
});
