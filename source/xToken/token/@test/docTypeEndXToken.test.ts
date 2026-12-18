/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { DocTypeEndPToken, DocTypeStartPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { DocTypeEndXToken, DOCTYPE_END_XTOKEN } from '../docTypeEndXToken';

describe('DocTypeEndXToken (unit)', () => {
   let docTypeEndPToken: DocTypeEndPToken;

   beforeEach(() => {
      docTypeEndPToken = new DocTypeEndPToken({
         close: toSToken('>'),
         closeSubset: toSToken(']'),
         closeSubsetSpace: undefined,
         docTypeStartPToken: new DocTypeStartPToken({ open: toSToken('<!') }),
      });
   });

   it('returns a token given PToken', () => {
      const token = new DocTypeEndXToken(docTypeEndPToken);

      expect(token).toEqual({
         pToken: docTypeEndPToken,
         type: DOCTYPE_END_XTOKEN,
      });
   });

   it('returns a token given no parameter', () => {
      const token = new DocTypeEndXToken();

      expect(token).toEqual({
         type: DOCTYPE_END_XTOKEN,
      });
   });
});
