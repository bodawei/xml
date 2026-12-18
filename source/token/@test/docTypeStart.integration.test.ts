/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { STokenSource, toSToken } from '@tiramisu-xml/basic';
import { TextPToken } from 'pToken';
import { beforeEach, describe, expect, it } from 'vitest';

import { DocTypeStartPToken, parseDocTypeStart } from '../docTypeStart';

describe('docTypeStart (integration)', () => {
   let docTypeStartPToken: DocTypeStartPToken;

   beforeEach(() => {
      docTypeStartPToken = new DocTypeStartPToken({
         open: toSToken('<!'),
         name: toSToken('rootElement'),
         nameSpace: toSToken(' '),
         externalId: {
            externalType: toSToken('SYSTEM'),
            externalTypeSpace: toSToken(' '),
            system: {
               openQuote: toSToken('"'),
               value: [new TextPToken({ text: toSToken('sys.dtd') })],
               closeQuote: toSToken('"'),
            },
         },
         externalIdSpace: toSToken(' '),
         openSubset: toSToken('['),
      });
   });

   describe('parse()', () => {
      it('parses the doctype start', () =>
         new Promise<void>((done) => {
            const source = new STokenSource();
            source.addText('rootElement SYSTEM "sys.dtd" [');
            source.endText();

            parseDocTypeStart(source, { open: toSToken('<!') } as any, (parsing) => {
               expect(parsing).toEqualRangeless(docTypeStartPToken);
               done();
            });
         }));
   });
});
