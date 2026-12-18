/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { CharRefPToken } from 'pToken';
import { makeCharRef } from 'token-test';
import { describe, expect, it } from 'vitest';

import { CharRefXToken } from '../charRefXToken';

describe('CharRefXToken', () => {
   it('creates an XToken from a string', () => {
      const charRefPToken = makeCharRef();

      const xToken = new CharRefXToken(charRefPToken);

      expect(xToken).toEqual({
         char: String.fromCharCode(68),
         pToken: charRefPToken,
         type: 'CHARREF_XTOKEN',
      });
   });

   it('creates an XToken from a charRefPToken', () => {
      const xToken = new CharRefXToken('a');

      expect(xToken).toEqual({
         char: 'a',
         type: 'CHARREF_XTOKEN',
      });
   });

   it('creates an XToken when there are no digits in the charRef', () => {
      const xToken = new CharRefXToken(
         new CharRefPToken({
            charCode: 0,
            close: toSToken(';'),
            open: toSToken('&#'),
         }),
      );

      expect(xToken.char).toEqual('');
   });

   it('creates an XToken when the digits are hex', () => {
      const xToken = new CharRefXToken(
         new CharRefPToken({
            charCode: 65,
            close: toSToken(';'),
            digits: toSToken('41'), // A in hex, ) in decimal
            hexMarker: toSToken('X'),
            open: toSToken('&#'),
         }),
      );

      expect(xToken.char).toEqual('A');
   });

   it('creates an XToken from an astral plane character', () => {
      const xToken = new CharRefXToken(
         new CharRefPToken({
            charCode: 0x1f026,
            close: toSToken(';'),
            digits: toSToken('1F026'), // https://codepoints.net/U+1F026
            hexMarker: toSToken('X'),
            open: toSToken('&#'),
         }),
      );

      expect(xToken.char).toEqual('🀦'); // This is actually two entries in the utf8 array.
   });
});
