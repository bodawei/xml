/* Copyright ® 2020-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { CharRefPToken, GeneralEntityReferencePToken, TextPToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import { externalIdToEntityId } from '../externalIdToEntityId';

describe('externalIdToEntityId', () => {
   it('converts to an EntityId', () => {
      const token = externalIdToEntityId({
         externalType: toSToken('PUBLIC'),
         system: {
            value: [
               new TextPToken({ text: toSToken('sys') }),
               new GeneralEntityReferencePToken({
                  open: toSToken('&'),
               }),
               new TextPToken({ text: toSToken('Foo') }),
            ],
         },
         public: {
            value: [new CharRefPToken({ open: toSToken('&'), digits: toSToken('97') })],
         },
      });

      expect(token).toEqual({
         type: 'ENTITY_ID',
         systemId: 'sysFoo',
         publicId: 'a',
      });
   });

   it('converts empty values to an EntityId with empty values', () => {
      const token = externalIdToEntityId({
         externalType: toSToken('PUBLIC'),
         system: {
            value: [],
         },
         public: undefined,
      });

      expect(token).toEqual({
         type: 'ENTITY_ID',
         systemId: '',
         publicId: '',
      });
   });
});
