/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ParameterEntityReferencePToken } from 'pToken';
import { ParameterEntityStartPToken } from 'token';
import { describe, expect, it } from 'vitest';

import {
   PARAMETER_ENTITY_START_XTOKEN,
   ParameterEntityStartXToken,
} from '../parameterEntityStartXToken';

describe('ParameterEntityStartXToken (unit)', () => {
   it('will create an xToken', () => {
      const pToken = new ParameterEntityStartPToken(
         new ParameterEntityReferencePToken({
            name: toSToken('foo'),
            open: toSToken('%'),
         }),
      );

      const token = new ParameterEntityStartXToken(pToken);

      expect(token).toEqual({
         name: 'foo',
         pToken,
         type: PARAMETER_ENTITY_START_XTOKEN,
      });
   });

   it('can be constructed with just a name', () => {
      const token = new ParameterEntityStartXToken('foo');

      expect(token.name).toEqual('foo');
   });

   it('has no pToken when constructed with just a name', () => {
      const token = new ParameterEntityStartXToken('foo');

      expect(token.pToken).toBeUndefined();
   });
});
