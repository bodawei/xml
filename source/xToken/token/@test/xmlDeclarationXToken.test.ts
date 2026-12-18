/* Copyright ® 2016-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { XmlDeclarationPToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import { XmlDeclarationXToken, XMLDECL_XTOKEN } from '../xmlDeclarationXToken';

describe('XmlDeclarationXToken()', () => {
   it('can be constructed with literal values', () => {
      const result = new XmlDeclarationXToken(1.0, 'UTF-99', true);

      expect(result).toEqual({
         encoding: 'UTF-99',
         standalone: true,
         type: XMLDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('sets all parameters using the input', () => {
      const xmlDeclPToken = new XmlDeclarationPToken({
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
            {
               equal: toSToken('='),
               equalSpace: toSToken(' '),
               name: toSToken('standalone'),
               nameSpace: toSToken(' '),
               value: toSToken('yes'),
            },
         ],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new XmlDeclarationXToken(xmlDeclPToken);

      expect(result).toEqual({
         encoding: 'UTF-99',
         pToken: xmlDeclPToken,
         standalone: true,
         type: XMLDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('sets version to 1.1 if that is what is passed in', () => {
      const xmlDeclPToken = new XmlDeclarationPToken({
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

      const result = new XmlDeclarationXToken(xmlDeclPToken);

      expect(result).toEqual({
         encoding: 'utf-8',
         pToken: xmlDeclPToken,
         standalone: false,
         type: XMLDECL_XTOKEN,
         version: 1.1,
      });
   });

   it('sets default parameters when input has none', () => {
      const xmlDeclPToken = new XmlDeclarationPToken({
         close: toSToken('?>'),
         fields: [],
         open: toSToken('<?'),
         openSpace: toSToken(' '),
         target: toSToken('xml'),
         targetSpace: toSToken(' '),
      });

      const result = new XmlDeclarationXToken(xmlDeclPToken);

      expect(result).toEqual({
         encoding: 'utf-8',
         pToken: xmlDeclPToken,
         standalone: false,
         type: XMLDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('sets default values when input values are erronious', () => {
      const xmlDeclPToken = new XmlDeclarationPToken({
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

      const result = new XmlDeclarationXToken(xmlDeclPToken);

      expect(result).toEqual({
         encoding: 'some-encoding',
         pToken: xmlDeclPToken,
         standalone: false,
         type: XMLDECL_XTOKEN,
         version: 1.0,
      });
   });

   it('treats a mis-cased standalone as the correct case', () => {
      const xmlDeclPToken = new XmlDeclarationPToken({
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

      const result = new XmlDeclarationXToken(xmlDeclPToken);

      expect(result).toEqual({
         encoding: 'some-encoding',
         pToken: xmlDeclPToken,
         standalone: true,
         type: XMLDECL_XTOKEN,
         version: 1.0,
      });
   });
});
