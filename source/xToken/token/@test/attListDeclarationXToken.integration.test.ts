/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { STokenSource, toSToken } from '@tiramisu-xml/basic';
import { AttListDeclarationPToken, parseAttListDeclaration } from 'pToken';
import { DeclarationStart } from 'token';
import { beforeEach, describe, expect, it } from 'vitest';

import { AttListDeclarationXToken, ATTLIST_DECLARATION_XTOKEN } from '../attListDeclarationXToken';

describe('attListDeclarationXToken (integration)', () => {
   let declarationStart: DeclarationStart;

   beforeEach(() => {
      declarationStart = {
         declType: toSToken('ATTLIST'),
         declTypeSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      };
   });

   function parse(source: STokenSource): Promise<AttListDeclarationPToken> {
      return new Promise((resolve) => {
         parseAttListDeclaration(source, declarationStart, resolve);
      });
   }

   it('converts to the expected xtoken', async () => {
      const source = new STokenSource();
      source.addText('foo>');
      source.endText();
      const pToken = await parse(source);

      const token = new AttListDeclarationXToken(pToken);

      expect(token).toEqual({
         attDefs: [],
         elementName: 'foo',
         pToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('includes an ENUMERATED type', async () => {
      const source = new STokenSource();
      source.addText('elName attrName ( one |  | two ) #REQUIRED>');
      source.endText();
      const pToken = await parse(source);

      const token = new AttListDeclarationXToken(pToken);

      expect(token).toEqual({
         attDefs: [
            {
               defaultType: 'REQUIRED',
               enumeration: ['one', 'two'],
               name: 'attrName',
               type: 'ENUMERATION',
               value: [],
            },
         ],
         elementName: 'elName',
         pToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });

   it('includes an NOTATION type', async () => {
      const source = new STokenSource();
      source.addText('elName attrName NOTATION ( one | two ) #REQUIRED>');
      source.endText();
      const pToken = await parse(source);

      const token = new AttListDeclarationXToken(pToken);

      expect(token).toEqual({
         attDefs: [
            {
               defaultType: 'REQUIRED',
               enumeration: ['one', 'two'],
               name: 'attrName',
               type: 'NOTATION',
               value: [],
            },
         ],
         elementName: 'elName',
         pToken,
         type: ATTLIST_DECLARATION_XTOKEN,
      });
   });
});
