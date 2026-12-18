/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { EntityId, Range } from '@tiramisu-xml/basic';
import { SToken, STokenSource } from '@tiramisu-xml/basic';
import { describe, expect, it } from 'vitest';

import { parseSpace } from '../space';

describe('space (integration)', () => {
   describe('parse()', () => {
      it('does a simple parse', () =>
         new Promise<void>((done) => {
            const pToken = {
               type: 'SPACE_PTOKEN',
               text: new SToken(
                  ' \t\n\n',
                  ' \t\n\r\n',
                  new Range(new EntityId(), 0, 0, 0, 5, 2, 0),
               ),
            };
            const source = new STokenSource();
            source.addText(' \t\n\r\n');
            source.endText();

            parseSpace(source, (result) => {
               expect(result).toContainPTokenProps(pToken);
               done();
            });
         }));
   });
});
