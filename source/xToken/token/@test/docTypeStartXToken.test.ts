/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { TextPToken } from 'pToken';
import { DocTypeStartPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { ExternalIdX } from '../../common/externalIdX';
import { DOCTYPE_START_XTOKEN, DocTypeStartXToken } from '../docTypeStartXToken';

describe('docTypeStart (unit)', () => {
   let docTypeStartPToken: DocTypeStartPToken;

   it('returns a token when constructed with a string and an ExternalIdX', () => {
      const token = new DocTypeStartXToken('foo', new ExternalIdX('system', 'public'));

      expect(token).toEqual({
         externalId: {
            publicId: 'public',
            systemId: 'system',
         },
         name: 'foo',
         type: DOCTYPE_START_XTOKEN,
      });
   });

   it('returns a token with an empty string if no name was found', () => {
      docTypeStartPToken = new DocTypeStartPToken({
         externalId: {},
         externalIdSpace: toSToken(' '),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSubset: toSToken('['),
      });

      const token = new DocTypeStartXToken(docTypeStartPToken);

      expect(token.name).toEqual('');
   });

   it('returns a token with an external Id', () => {
      docTypeStartPToken = new DocTypeStartPToken({
         externalId: {
            public: {
               value: [new TextPToken({ text: toSToken('- // public') })],
            },
            system: {
               value: [new TextPToken({ text: toSToken('system.xml') })],
            },
         },
         externalIdSpace: toSToken(' '),
         name: toSToken('rootElement'),
         nameSpace: toSToken(' '),
         open: toSToken('<!'),
         openSubset: toSToken('['),
      });

      const token = new DocTypeStartXToken(docTypeStartPToken);

      expect(token.externalId).toEqual(new ExternalIdX('system.xml', '- // public'));
   });
});
