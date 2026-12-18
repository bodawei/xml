/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { ConformanceVersion } from '@tiramisu-xml/basic';
import { STokenSource, SToken, toSToken } from '@tiramisu-xml/basic';
import { GeneralEntityDeclarationPToken, TextPToken } from 'pToken';
import { beforeEach, describe, expect, it } from 'vitest';

import { parseDeclaration } from '../declaration';

describe('declaration (integration)', () => {
   describe('parseDeclaration()', () => {
      let confVer: ConformanceVersion;
      let source: STokenSource;
      let start: SToken;

      beforeEach(() => {
         confVer = new ConformanceVersion();
         source = new STokenSource();
         start = toSToken('<!');
      });

      it('parses an Entity declaration', () =>
         new Promise<void>((done) => {
            source = new STokenSource();
            source.addText('ENTITY foo "theValue">');
            source.endText();

            parseDeclaration(source, start, (parsing) => {
               expect(parsing).toEqualRangeless(
                  new GeneralEntityDeclarationPToken({
                     open: start,
                     declType: toSToken('ENTITY'),
                     declTypeSpace: toSToken(' '),
                     name: toSToken('foo'),
                     nameSpace: toSToken(' '),
                     openQuote: toSToken('"'),
                     value: [new TextPToken({ text: toSToken('theValue') })],
                     closeQuote: toSToken('"'),
                     close: toSToken('>'),
                  }),
               );

               done();
            });
         }));
   });
});
