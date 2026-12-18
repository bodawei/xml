/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { GeneralEntityReferencePToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import {
   GeneralEntityReferenceXToken,
   GENERAL_ENTITY_REFERENCE_XTOKEN,
} from '../generalEntityReferenceXToken';

describe('ParameterEntityReferenceXToken()', () => {
   it('accepts a pToken as a constructor parameter', () => {
      const pePToken = new GeneralEntityReferencePToken({
         close: toSToken(';'),
         name: toSToken('entityName'),
         nameSpace: toSToken(' '),
         open: toSToken('&'),
         openSpace: toSToken(' '),
      });

      const result = new GeneralEntityReferenceXToken(pePToken);

      expect(result).toEqual({
         name: 'entityName',
         pToken: pePToken,
         type: GENERAL_ENTITY_REFERENCE_XTOKEN,
      });
   });

   it('can pass just a name to the constructor function', () => {
      const result = new GeneralEntityReferenceXToken('foo');

      expect(result).toEqual({
         name: 'foo',
         type: GENERAL_ENTITY_REFERENCE_XTOKEN,
      });
   });
});
