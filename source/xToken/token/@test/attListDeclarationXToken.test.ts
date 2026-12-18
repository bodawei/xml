/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { AttListDeclarationPToken, TextPToken } from 'pToken';
import { WordListPToken, WordListType } from 'token';
import { describe, expect, it } from 'vitest';

import {
   ATTLIST_DECLARATION_XTOKEN,
   AttListDeclarationXToken,
   AttDefaultType,
   AttDefinitionType,
} from '../attListDeclarationXToken';
import { TextXToken } from '../textXToken';

describe('attListDeclarationXToken', () => {
   let aldPToken: AttListDeclarationPToken;

   beforeEach(() => {
      aldPToken = new AttListDeclarationPToken({
         attDefs: [],
         close: toSToken('>'),
         declType: toSToken('ATTLIST'),
         elementName: toSToken('elementName'),
         elementNameSpace: toSToken(' '),
         open: toSToken('<!'),
      });
   });

   it('creates an XToken from a PToken', () => {
      const xToken = new AttListDeclarationXToken(aldPToken);

      expect(xToken).toEqual({
         attDefs: [],
         elementName: 'elementName',
         pToken: aldPToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('creates an XToken from a string and attribute definitions', () => {
      const xToken = new AttListDeclarationXToken('theName', [
         {
            defaultType: AttDefaultType.FIXED,
            enumeration: undefined,
            name: 'att1',
            type: AttDefinitionType.CDATA,
            value: [],
         },
         {
            defaultType: AttDefaultType.FIXED,
            enumeration: ['foo', 'bar'],
            name: 'att2',
            type: AttDefinitionType.CDATA,
            value: [],
         },
      ]);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: AttDefaultType.FIXED,
               name: 'att1',
               type: 'CDATA',
               value: [],
            },
            {
               defaultType: AttDefaultType.FIXED,
               enumeration: ['foo', 'bar'],
               name: 'att2',
               type: AttDefinitionType.CDATA,
               value: [],
            },
         ],
         elementName: 'theName',
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('creates an XToken with a blank name when pToken has no name', () => {
      const testToken = new AttListDeclarationPToken(aldPToken, {
         elementName: undefined,
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [],
         elementName: '',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('creates an XToken with the provided attributes', () => {
      const testToken = new AttListDeclarationPToken(aldPToken, {
         attDefs: [
            {
               defaultType: toSToken('#REQUIRED'),
               defaultTypeSpace: toSToken(' '),
               name: toSToken('att1'),
               nameSpace: toSToken(' '),
               type: toSToken('CDATA'),
               typeSpace: toSToken(' '),
               value: [],
            },
            {
               closeQuote: toSToken('"'),
               defaultType: toSToken('#FIXED'),
               name: toSToken('attr2'),
               openQuote: toSToken('"'),
               type: toSToken('bogus'),
               value: [new TextPToken({ text: toSToken('x') })],
            },
         ],
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: 'REQUIRED',
               enumeration: undefined,
               name: 'att1',
               type: 'CDATA',
               value: [],
            },
            {
               defaultType: 'FIXED',
               enumeration: undefined,
               name: 'attr2',
               type: 'CDATA',
               value: [new TextXToken(new TextPToken({ text: toSToken('x') }))],
            },
         ],
         elementName: 'elementName',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('hands off to nameList if there is an enumerated value', () => {
      const enumeration = new WordListPToken(WordListType.NOTATION, { open: toSToken('(') });
      const testToken = new AttListDeclarationPToken(aldPToken, {
         attDefs: [
            {
               defaultType: toSToken('#IMPLIED'),
               defaultTypeSpace: toSToken(' '),
               enumeration,
               name: toSToken('att1'),
               nameSpace: toSToken(' '),
               type: toSToken('CDATA'),
               typeSpace: toSToken(' '),
               value: [],
            },
         ],
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: 'IMPLIED',
               enumeration: [],
               name: 'att1',
               type: 'CDATA',
               value: [],
            },
         ],
         elementName: 'elementName',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('adds an ENUMERATION type value if there is no type already specified', () => {
      const enumeration = new WordListPToken(WordListType.NOTATION, { open: toSToken('(') });
      const testToken = new AttListDeclarationPToken(aldPToken, {
         attDefs: [
            {
               defaultType: toSToken('#REQUIRED'),
               defaultTypeSpace: toSToken(' '),
               enumeration,
               name: toSToken('att1'),
               nameSpace: toSToken(' '),
               type: undefined,
               typeSpace: toSToken(' '),
               value: [],
            },
         ],
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: 'REQUIRED',
               enumeration: [],
               name: 'att1',
               type: 'ENUMERATION',
               value: [],
            },
         ],
         elementName: 'elementName',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('replaces a missing type with a default value', () => {
      const testToken = new AttListDeclarationPToken(aldPToken, {
         attDefs: [
            {
               defaultType: toSToken('#REQUIRED'),
               defaultTypeSpace: toSToken(' '),
               name: toSToken('att1'),
               nameSpace: toSToken(' '),
               value: [],
            },
         ],
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: 'REQUIRED',
               enumeration: undefined,
               name: 'att1',
               type: 'CDATA',
               value: [],
            },
         ],
         elementName: 'elementName',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('replaces a flawed defaultType with a default value', () => {
      const testToken = new AttListDeclarationPToken(aldPToken, {
         attDefs: [
            {
               defaultType: toSToken('#BOGUS'),
               defaultTypeSpace: toSToken(' '),
               name: toSToken('att1'),
               nameSpace: toSToken(' '),
               type: toSToken('CDATA'),
               value: [],
            },
         ],
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: undefined,
               enumeration: undefined,
               name: 'att1',
               type: 'CDATA',
               value: [],
            },
         ],
         elementName: 'elementName',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('converts all types', () => {
      const testToken = new AttListDeclarationPToken(aldPToken, {
         attDefs: [
            {
               name: toSToken('1'),
               type: toSToken('ID'),
               value: [],
            },
            {
               name: toSToken('2'),
               type: toSToken('IDREF'),
               value: [],
            },
            {
               name: toSToken('3'),
               type: toSToken('IDREFS'),
               value: [],
            },
            {
               name: toSToken('4'),
               type: toSToken('ENTITY'),
               value: [],
            },
            {
               name: toSToken('5'),
               type: toSToken('ENTITIES'),
               value: [],
            },
            {
               name: toSToken('6'),
               type: toSToken('NMTOKEN'),
               value: [],
            },
            {
               name: toSToken('7'),
               type: toSToken('NMTOKENS'),
               value: [],
            },
            {
               name: toSToken('8'),
               type: toSToken('NOTATION'),
               value: [],
            },
            {
               name: toSToken('9'),
               type: toSToken('CDATA'),
               value: [],
            },
         ],
      });

      const xToken = new AttListDeclarationXToken(testToken);

      expect(xToken).toEqual({
         attDefs: [
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '1',
               type: 'ID',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '2',
               type: 'IDREF',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '3',
               type: 'IDREFS',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '4',
               type: 'ENTITY',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '5',
               type: 'ENTITIES',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '6',
               type: 'NMTOKEN',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '7',
               type: 'NMTOKENS',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '8',
               type: 'NOTATION',
               value: [],
            },
            {
               defaultType: undefined,
               enumeration: undefined,
               name: '9',
               type: 'CDATA',
               value: [],
            },
         ],
         elementName: 'elementName',
         pToken: testToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });
});
