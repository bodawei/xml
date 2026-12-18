/* Copyright ® 2018-2026 by 柏大衛. All rights reserved. */

import { ConformanceVersion, ProblemCollector } from '@tiramisu-xml/basic';
import { STokenSource, toSToken } from '@tiramisu-xml/basic';
import { parseElementDeclaration } from 'pToken';
import { DeclarationStart } from 'token';

import { warningCodes } from '../../error/warningCodes';
import { wellFormedErrorCodes, WellFormedError } from '../../error/wellFormedError';
import { elementDeclarationCheck } from '../elementDeclarationCheck';

const WFEID = wellFormedErrorCodes.id;

describe('elementDeclarationCheck()', () => {
   let declarationStart: DeclarationStart;

   beforeEach(() => {
      declarationStart = {
         declType: toSToken('ELEMENT'),
         declTypeSpace: toSToken(' '),
         open: toSToken('<!'),
      };
   });

   it('calls checName() to report on invalid names', () =>
      new Promise<void>((done) => {
         const source = new STokenSource();
         source.addText('$foo ANY>');
         source.endText();

         parseElementDeclaration(source, declarationStart, (result) => {
            const collector = new ProblemCollector(result.open, WellFormedError);

            elementDeclarationCheck(result, collector, new ConformanceVersion());

            expect(collector.getProblems()[0].id).toEqual(WFEID.ELEMENTDECL_NAME_INVALID);
            done();
         });
      }));

   it('calls nameXmlCheck() to report on bad names', () =>
      new Promise<void>((done) => {
         const source = new STokenSource();
         source.addText('xmlOne ANY>');
         source.endText();

         parseElementDeclaration(source, declarationStart, (parsing) => {
            const collector = new ProblemCollector(toSToken('x'), WellFormedError);

            elementDeclarationCheck(parsing, collector, new ConformanceVersion());

            expect(collector.getProblems()[0].id).toEqual(
               warningCodes.id.ELEMENTDECL_NAME_XML_RESERVED,
            );
            done();
         });
      }));
});
