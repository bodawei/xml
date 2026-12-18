/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { CdataPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { CDATA_SECTION_XTOKEN, CdataXToken } from '../cdataXToken';

describe('cdataXToken (unit)', () => {
   it('constructs from a text value', () => {
      const result = new CdataXToken('foo');

      expect(result).toEqual({
         text: 'foo',
         type: CDATA_SECTION_XTOKEN,
      });
   });

   it('constructs from a CDataPToken value', () => {
      const result = new CdataXToken(
         new CdataPToken({
            bracket: toSToken('['),
            close: toSToken(']]>'),
            open: toSToken('<!['),
            sectionType: toSToken('CDATA'),
            text: toSToken('test text'),
         }),
      );

      expect(result).toEqual({
         pToken: new CdataPToken({
            bracket: toSToken('['),
            close: toSToken(']]>'),
            open: toSToken('<!['),
            sectionType: toSToken('CDATA'),
            text: toSToken('test text'),
         }),
         text: 'test text',
         type: CDATA_SECTION_XTOKEN,
      });
   });
});
