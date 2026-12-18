/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { CharDataPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { CHARDATA_XTOKEN, CharDataXToken } from '../charDataXToken';

describe('charDataXToken (unit)', () => {
   it('constructs from a text value', () => {
      const result = new CharDataXToken('foo');

      expect(result).toEqual({
         text: 'foo',
         type: CHARDATA_XTOKEN,
      });
   });

   it('constructs from a CharDataXToken value', () => {
      const result = new CharDataXToken(
         new CharDataPToken({
            text: toSToken('test text'),
         }),
      );

      expect(result).toEqual({
         pToken: new CharDataPToken({
            text: toSToken('test text'),
         }),
         text: 'test text',
         type: CHARDATA_XTOKEN,
      });
   });
});
