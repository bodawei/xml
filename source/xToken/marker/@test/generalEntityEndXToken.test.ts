/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { GeneralEntityReferencePToken } from 'pToken';
import { GeneralEntityEndPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { GeneralEntityEndXToken } from '../generalEntityEndXToken';

describe('GeneralEntityEndXToken (unit)', () => {
   it('takes the name it is constructed with', () => {
      const token = new GeneralEntityEndXToken('foo');

      expect(token.name).toEqual('foo');
   });

   it('has no pToken when constructed with a name', () => {
      const token = new GeneralEntityEndXToken('foo');

      expect(token.pToken).toBeUndefined();
   });

   it('takes its name from the PToken it is constructed from', () => {
      const ref = new GeneralEntityReferencePToken({
         name: toSToken('refName'),
         open: toSToken('&'),
      });
      const pToken = new GeneralEntityEndPToken(ref);

      const token = new GeneralEntityEndXToken(pToken);

      expect(token.name).toEqual('refName');
   });

   it('keeps the PToken it is constructed from', () => {
      const ref = new GeneralEntityReferencePToken({
         name: toSToken('refName'),
         open: toSToken('&'),
      });
      const pToken = new GeneralEntityEndPToken(ref);

      const token = new GeneralEntityEndXToken(pToken);

      expect(token.pToken).toEqual(pToken);
   });
});
