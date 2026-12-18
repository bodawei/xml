/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { CommentPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { COMMENT_XTOKEN, CommentXToken } from '../commentXToken';

describe('comment (unit)', () => {
   let commentPToken: CommentPToken;

   beforeEach(() => {
      commentPToken = new CommentPToken({
         close: toSToken('-->'),
         open: toSToken('<!--'),
         text: [toSToken('commentText')],
      });
   });

   it('can be constructed with a string', () => {
      const token = new CommentXToken('string text -- whee');

      expect(token.text).toEqual('string text -- whee');
   });

   it('returns comment with the text of the comment', () => {
      const token = new CommentXToken(commentPToken);

      expect(token.text).toEqual('commentText');
   });

   it('returns the text as an empty string when no text values present', () => {
      commentPToken = new CommentPToken({
         close: toSToken('-->'),
         open: toSToken('<!--'),
         text: [],
      });

      const token = new CommentXToken(commentPToken);

      expect(token.text).toEqual('');
   });

   it('returns a comment token with all the expected values', () => {
      const token = new CommentXToken(commentPToken);

      expect(token).toEqual({
         pToken: commentPToken,
         text: 'commentText',
         type: COMMENT_XTOKEN,
      });
   });

   it('returns a comment token from a PToken with all STokens', () => {
      const pToken = new CommentPToken({
         close: toSToken('-->'),
         open: toSToken('<!--'),
         text: [toSToken('part1'), toSToken('--')],
      });

      const token = new CommentXToken(pToken);

      expect(token).toEqual({
         pToken: pToken,
         text: 'part1--',
         type: COMMENT_XTOKEN,
      });
   });
});
