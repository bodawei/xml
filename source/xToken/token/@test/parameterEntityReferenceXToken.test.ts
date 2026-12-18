/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ParameterEntityReferencePToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import {
   PARAMETER_ENTITY_REFERENCE_XTOKEN,
   ParameterEntityReferenceXToken,
} from '../parameterEntityReferenceXToken';

describe('ParameterEntityReferenceXToken', () => {
   it('returns a ParameterEntityReferenceXToken when constructed with a string', () => {
      const token = new ParameterEntityReferenceXToken('entityName');

      expect(token.name).toEqual('entityName');
   });

   it('returns an entity reference token with a blank name when the name could not be found', () => {
      const pePToken = new ParameterEntityReferencePToken({
         close: toSToken(';'),
         open: toSToken('%'),
      });

      const token = new ParameterEntityReferenceXToken(pePToken);

      expect(token.name).toEqual('');
   });

   it('returns an entity reference token populated from a PToken', () => {
      const pePToken = new ParameterEntityReferencePToken({
         close: toSToken(';'),
         name: toSToken('testing'),
         nameSpace: toSToken('   '),
         open: toSToken('%'),
         openSpace: toSToken('   '),
      });

      const token = new ParameterEntityReferenceXToken(pePToken);

      expect(token).toEqual({
         name: 'testing',
         pToken: pePToken,
         type: PARAMETER_ENTITY_REFERENCE_XTOKEN,
      });
   });
});
