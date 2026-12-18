/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { TextDeclarationPToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import { TextDeclarationXToken, TEXTDECL_XTOKEN } from '../textDeclarationXToken';

describe('TextDeclarationXToken()', () => {
   it('can be constructed with literal values', () => {
      const result = new TextDeclarationXToken(1.0, 'UTF-99');

      expect(result).toEqual({
         encoding: 'UTF-99',
         type: TEXTDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('sets all parameters using the input', () => {
      const textDeclPToken = new TextDeclarationPToken({
         close: toSToken('?>'),
         fields: [
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('version'),
               nameSpace: toSToken(' '),
               value: toSToken('1.0'),
            },
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('encoding'),
               nameSpace: toSToken(' '),
               value: toSToken('UTF-99'),
            },
         ],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new TextDeclarationXToken(textDeclPToken);

      expect(result).toEqual({
         encoding: 'UTF-99',
         pToken: textDeclPToken,
         type: TEXTDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('sets version to 1.1 if that is what is passed in', () => {
      const textDeclPToken = new TextDeclarationPToken({
         close: toSToken('?>'),
         fields: [
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('version'),
               nameSpace: toSToken(' '),
               value: toSToken('1.1'),
            },
         ],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new TextDeclarationXToken(textDeclPToken);

      expect(result).toEqual({
         encoding: 'utf-8',
         pToken: textDeclPToken,
         type: TEXTDECL_XTOKEN,
         version: 1.1,
      });
   });

   it('sets default parameters when input has none', () => {
      const textDeclPToken = new TextDeclarationPToken({
         close: toSToken('?>'),
         fields: [],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new TextDeclarationXToken(textDeclPToken);

      expect(result).toEqual({
         encoding: 'utf-8',
         pToken: textDeclPToken,
         type: TEXTDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('sets default values when input values are erronious', () => {
      const textDeclPToken = new TextDeclarationPToken({
         close: toSToken('?>'),
         fields: [
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('version'),
               nameSpace: toSToken(' '),
               value: toSToken('1.2'),
            },
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('encoding'),
               nameSpace: toSToken(' '),
               value: toSToken('some-encoding'),
            },
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('standalone'),
               nameSpace: toSToken(' '),
               value: toSToken('bogus'),
            },
         ],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new TextDeclarationXToken(textDeclPToken);

      expect(result).toEqual({
         encoding: 'some-encoding',
         pToken: textDeclPToken,
         type: TEXTDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('treats a mis-cased standalone as the correct case', () => {
      const textDeclPToken = new TextDeclarationPToken({
         close: toSToken('?>'),
         fields: [
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('version'),
               nameSpace: toSToken(' '),
               value: toSToken('1.2'),
            },
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('encoding'),
               nameSpace: toSToken(' '),
               value: toSToken('some-encoding'),
            },
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('standalone'),
               nameSpace: toSToken(' '),
               value: toSToken('YES'),
            },
         ],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new TextDeclarationXToken(textDeclPToken);

      expect(result).toEqual({
         encoding: 'some-encoding',
         pToken: textDeclPToken,
         type: TEXTDECL_XTOKEN,
         version: 1.0,
      });
   });
});
