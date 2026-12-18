/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { STokenSource, toSToken } from '@tiramisu-xml/basic';
import { DeclarationPToken, DocTypeStartPToken, parseDocTypeStart } from 'token';
import { beforeEach, describe, expect, it } from 'vitest';

import { ExternalIdX } from '../../common/externalIdX';
import { DocTypeStartXToken } from '../docTypeStartXToken';

describe('docTypeStart (integration)', () => {
   let declaration: DeclarationPToken;

   beforeEach(() => {
      declaration = new DeclarationPToken('FOO', {
         declType: toSToken('DOCTYPE'),
         open: toSToken('<!'),
      });
   });

   function parse(text: string): Promise<DocTypeStartPToken> {
      const source = new STokenSource();
      source.addText(text);
      source.endText();

      return new Promise((resolve) => {
         parseDocTypeStart(source, declaration, resolve);
      });
   }

   it('takes its name from the PToken', async () => {
      const pToken = await parse('rootElement SYSTEM "sys.dtd" [');

      const token = new DocTypeStartXToken(pToken);

      expect(token.name).toEqual('rootElement');
   });

   it('takes its external ID from the PToken', async () => {
      const pToken = await parse('rootElement SYSTEM "sys.dtd" [');

      const token = new DocTypeStartXToken(pToken);

      expect(token.externalId).toEqual(new ExternalIdX('sys.dtd'));
   });

   it('keeps the declaration type of the PToken', async () => {
      const pToken = await parse('rootElement SYSTEM "sys.dtd" [');

      const token = new DocTypeStartXToken(pToken);

      expect(token.pToken!.declType).toEqual(declaration.declType);
   });
});
