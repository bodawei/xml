/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ParameterEntityReferencePToken } from 'pToken';
import { ParameterEntityEndPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { PARAMETER_ENTITY_END_XTOKEN, ParameterEntityEndXToken } from '../parameterEntityEndXToken';

describe('ParameterEntityEndXToken (unit)', () => {
   it('will create an xToken from a PToken', () => {
      const pToken = new ParameterEntityEndPToken(
         new ParameterEntityReferencePToken({
            name: toSToken('foo'),
            open: toSToken('%'),
         }),
      );

      const token = new ParameterEntityEndXToken(pToken);

      expect(token).toEqual({
         name: 'foo',
         pToken,
         type: PARAMETER_ENTITY_END_XTOKEN,
      });
   });

   it('can be constructed with just a name', () => {
      const token = new ParameterEntityEndXToken('foo');

      expect(token.name).toEqual('foo');
   });

   it('has no pToken when constructed with just a name', () => {
      const token = new ParameterEntityEndXToken('foo');

      expect(token.pToken).toBeUndefined();
   });
});
