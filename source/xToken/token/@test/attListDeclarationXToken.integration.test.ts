/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { STokenSource, toSToken } from 'basic';
import { parseAttListDeclaration } from 'pToken';
import { DeclarationStart } from 'token';
import { describe, expect, it } from 'vitest';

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

   it('converts to the expected xtoken', () =>
      new Promise<void>((done) => {
         const source = new STokenSource();
         source.addText('foo>');
         source.endText();

         parseAttListDeclaration(source, declarationStart, (pToken) => {
            const token = new AttListDeclarationXToken(pToken);

            expect(token).toEqual({
               attDefs: [],
               elementName: 'foo',
               pToken,
               type: ATTLIST_DECLARATION_XTOKEN,
            });
            done();
         });
      }));

   it('includes an ENUMERATED type', () =>
      new Promise<void>((done) => {
         const source = new STokenSource();
         source.addText('elName attrName ( one |  | two ) #REQUIRED>');
         source.endText();

         parseAttListDeclaration(source, declarationStart, (pToken) => {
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

            done();
         });
      }));

   it('includes an NOTATION type', () =>
      new Promise<void>((done) => {
         const source = new STokenSource();
         source.addText('elName attrName NOTATION ( one | two ) #REQUIRED>');
         source.endText();

         parseAttListDeclaration(source, declarationStart, (pToken) => {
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

            done();
         });
      }));
});
