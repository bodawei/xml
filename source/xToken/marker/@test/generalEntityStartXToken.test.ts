/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { GeneralEntityReferencePToken } from 'pToken';
import { GeneralEntityStartPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { GeneralEntityStartXToken } from '../generalEntityStartXToken';

describe('GeneralEntityStartXToken (unit)', () => {
   it('takes the name it is constructed with', () => {
      const token = new GeneralEntityStartXToken('foo');

      expect(token.name).toEqual('foo');
   });

   it('has no pToken when constructed with a name', () => {
      const token = new GeneralEntityStartXToken('foo');

      expect(token.pToken).toBeUndefined();
   });

   it('takes its name from the PToken it is created from', () => {
      const token = new GeneralEntityStartPToken(
         new GeneralEntityReferencePToken({
            name: toSToken('foo'),
            open: toSToken('&'),
         }),
      );

      const result = new GeneralEntityStartXToken(token);

      expect(result.name).toEqual('foo');
   });

   it('keeps the PToken it is created from', () => {
      const token = new GeneralEntityStartPToken(
         new GeneralEntityReferencePToken({
            name: toSToken('foo'),
            open: toSToken('&'),
         }),
      );

      const result = new GeneralEntityStartXToken(token);

      expect(result.pToken).toEqual(token);
   });
});
