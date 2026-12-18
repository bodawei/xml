/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { TextPToken, NotationDeclarationPToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import { ExternalIdX } from '../../common/externalIdX';
import {
   NOTATION_DECLARATION_XTOKEN,
   NotationDeclarationXToken,
} from '../notationDeclarationXToken';

describe('NotationDeclarationXToken', () => {
   it('returns notation declaration token built from a PToken', () => {
      const notationPToken = new NotationDeclarationPToken({
         close: toSToken('>'),
         declType: toSToken('NOTATION'),
         declTypeSpace: toSToken(' '),
         externalId: {
            public: {
               value: [new TextPToken({ text: toSToken('- // public') })],
            },
            system: {
               value: [new TextPToken({ text: toSToken('system.xml') })],
            },
         },
         externalIdSpace: toSToken(' '),
         name: toSToken('notationName'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new NotationDeclarationXToken(notationPToken);

      expect(result).toEqual({
         externalId: new ExternalIdX('system.xml', '- // public'),
         name: 'notationName',
         pToken: notationPToken,
         type: NOTATION_DECLARATION_XTOKEN,
      });
   });

   it('returns a notation declaration with a blank name if there is no name', () => {
      const notationPToken = new NotationDeclarationPToken({
         close: toSToken('>'),
         declType: toSToken('NOTATION'),
         declTypeSpace: toSToken(' '),
         externalId: undefined,
         externalIdSpace: toSToken(' '),
         name: undefined,
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSpace: undefined,
      });

      const result = new NotationDeclarationXToken(notationPToken);

      expect(result).toEqual({
         externalId: undefined,
         name: '',
         pToken: notationPToken,
         type: NOTATION_DECLARATION_XTOKEN,
      });
   });

   it('returns a notation declaration when provided with specific parameters', () => {
      const externalId = new ExternalIdX('system.xml', '- // public');

      const result = new NotationDeclarationXToken('one', externalId);

      expect(result).toEqual({
         externalId,
         name: 'one',
         type: NOTATION_DECLARATION_XTOKEN,
      });
   });
});
