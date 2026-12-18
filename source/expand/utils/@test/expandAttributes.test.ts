/* Copyright ® 2020-2026 by 柏大衛. All rights reserved. */

import { ENTITY_ID, CONFORMANCE_VERSION, Problem } from '@tiramisu-xml/basic';
import { toSToken, STokenSource } from '@tiramisu-xml/basic';
import { GeneralEntityDeclarationPToken, GeneralEntityReferencePToken, TextPToken } from 'pToken';
import {
   GeneralEntityEndPToken,
   GeneralEntityStartPToken,
   ElidedEntityDeclarationPToken,
} from 'token';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WellFormedError, wellFormedErrorCodes } from 'wellformedness';

import { ExpandParams, RetrieveResults, AttributeValueResults } from '../../types';
import * as addProtoReplacementText from '../addProtoReplacementText';
import { EntityContextStack } from '../EntityContextStack';
import { EntityDetails } from '../EntityDetails';
import { expandAttributes } from '../expandAttributes';

const WFEID = wellFormedErrorCodes.id;

describe('expandAttributes() (unit)', () => {
   let entityDetails: EntityDetails;
   let params: ExpandParams;
   let textPToken: TextPToken;
   let text2PToken: TextPToken;
   let geRefPToken: GeneralEntityReferencePToken;

   beforeEach(() => {
      textPToken = new TextPToken({ text: toSToken('foo') });
      text2PToken = new TextPToken({ text: toSToken('two') });
      geRefPToken = new GeneralEntityReferencePToken({
         open: toSToken('&'),
         name: toSToken('ge1'),
      });

      entityDetails = new EntityDetails();
      entityDetails.addEntity(
         new GeneralEntityDeclarationPToken({
            open: toSToken('<!'),
            name: toSToken('ge1'),
            value: [text2PToken],
         }),
         [text2PToken],
         '',
      );

      params = {
         entityId: {
            type: ENTITY_ID,
            systemId: '',
         },
         confVer: {
            type: CONFORMANCE_VERSION,
            version: 1,
            edition: 5,
         },
         entityDetails,
         loadExternalEntities: true,
         utils: {
            parseBody: (): void => undefined,
            parseEntityValue: (sTokenSource, done): void => {
               done([textPToken]);
            },
            resolveEntityId: () => '',
            retrieveExternalEntity: (): RetrieveResults => {
               return {
                  sTokenSource: new STokenSource(),
                  getErrors: (): Array<Problem> => [],
               };
            },
            parseAttributeValue: (): void => {},
         },
      };
   });

   it('calls back with a copy of the set of attribute values when it contains no general entity references', () =>
      new Promise<void>((done) => {
         expandAttributes([{ value: [textPToken] }], params, new EntityContextStack(), (result) => {
            expect(result).toEqual([{ newValue: [textPToken], byproducts: [] }]);
            expect(result).not.toBe([{ newValue: [textPToken], byproducts: [] }]);
            done();
         });
      }));

   it('calls back with the original GE Ref when there is no declaration', () =>
      new Promise<void>((done) => {
         const bogus = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('bogus'),
         });

         expandAttributes(
            [{ value: [textPToken, bogus] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([textPToken, bogus]);
               done();
            },
         );
      }));

   it('calls back with multiple attribute values populated', () =>
      new Promise<void>((done) => {
         const bogus = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('bogus'),
         });

         expandAttributes(
            [{ value: [textPToken, bogus] }, { value: [textPToken, bogus] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([textPToken, bogus]);
               expect(result[1].newValue).toEqual([textPToken, bogus]);
               done();
            },
         );
      }));

   it('calls back with a predefined entity value even when that was not declared', () =>
      new Promise<void>((done) => {
         params.utils.parseAttributeValue = (
            sTokenSource: STokenSource,
            done: (results: AttributeValueResults) => void,
         ): void => {
            done({ newValue: [new TextPToken({ text: toSToken('<') })], errors: [] });
         };
         const ltRef = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('lt'),
         });

         expandAttributes(
            [{ value: [textPToken, ltRef] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([
                  textPToken,
                  new GeneralEntityStartPToken(ltRef),
                  new TextPToken({ text: toSToken('<') }),
                  new GeneralEntityEndPToken(ltRef),
               ]);
               done();
            },
         );
      }));

   it('calls back with the original GE Ref when the declaration is of an unparsed entity', () =>
      new Promise<void>((done) => {
         const unparsedRef = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('unparsed'),
         });
         entityDetails.addEntity(
            new GeneralEntityDeclarationPToken({
               open: toSToken('<!'),
               name: toSToken('unparsed'),
               nData: toSToken('NDATA'),
            }),
            undefined,
            '',
         );

         expandAttributes(
            [{ value: [textPToken, unparsedRef] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([textPToken, unparsedRef]);
               done();
            },
         );
      }));

   it('calls back with the original refernce if it can not be parsed for some reason', () =>
      new Promise<void>((done) => {
         params.utils.parseAttributeValue = (
            sTokenSource: STokenSource,
            done: (results: AttributeValueResults) => void,
         ): void => {
            done({ newValue: undefined, errors: [] });
         };

         expandAttributes(
            [{ value: [textPToken, geRefPToken] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([textPToken, geRefPToken]);
               done();
            },
         );
      }));

   it('calls back with the original refernce if it has no name', () =>
      new Promise<void>((done) => {
         const namlessGERef = new GeneralEntityReferencePToken({
            open: toSToken('&'),
         });

         expandAttributes(
            [{ value: [textPToken, namlessGERef] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([textPToken, namlessGERef]);
               done();
            },
         );
      }));

   it('calls back with the a copy of the general entity reference when there is a recursive call within the attribute itsel (§4.1.0)', () =>
      new Promise<void>((done) => {
         const firstGeRefPToken = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('ge2'),
         });
         const anotherGeRefPToken = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('ge2'),
         });
         const sourceToken = new TextPToken({ text: toSToken('&ge2;') });
         entityDetails.addEntity(
            new GeneralEntityDeclarationPToken({
               open: toSToken('<!'),
               name: toSToken('ge2'),
               value: [sourceToken],
            }),
            [sourceToken],
            '',
         );
         params.utils.parseAttributeValue = (
            sTokenSource: STokenSource,
            done: (results: AttributeValueResults) => void,
         ): void => {
            done({ newValue: [anotherGeRefPToken], errors: [] });
         };

         expandAttributes(
            [{ value: [textPToken, firstGeRefPToken] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([
                  textPToken,
                  new GeneralEntityStartPToken(firstGeRefPToken, [sourceToken]),
                  anotherGeRefPToken,
                  new GeneralEntityEndPToken(firstGeRefPToken, [sourceToken]),
               ]);
               done();
            },
         );
      }));

   it('calls back with the a copy of the general entity reference when there is recursive call from outside the attribute (§4.1.0)', () =>
      new Promise<void>((done) => {
         const anotherGeRefPToken = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('ge2'),
         });
         const sourceToken = new TextPToken({ text: toSToken('&ge2;') });
         entityDetails.addEntity(
            new GeneralEntityDeclarationPToken({
               open: toSToken('<!'),
               name: toSToken('ge2'),
               value: [sourceToken],
            }),
            [sourceToken],
            '',
         );

         expandAttributes(
            [{ value: [textPToken, anotherGeRefPToken] }],
            params,
            new EntityContextStack().cloneWithRef(anotherGeRefPToken, ''),
            (result) => {
               expect(result[0].newValue).toEqual([textPToken, anotherGeRefPToken]);
               done();
            },
         );
      }));

   it('calls back with the entity parsed as an attribute value when the general entity exists', () =>
      new Promise<void>((done) => {
         const pToken = new TextPToken({ text: toSToken('INNER PARSE') });
         params.utils.parseAttributeValue = (
            sTokenSource: STokenSource,
            done: (results: AttributeValueResults) => void,
         ): void => {
            done({ newValue: [pToken], errors: [] });
         };

         expandAttributes(
            [{ value: [textPToken, geRefPToken] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([
                  textPToken,
                  new GeneralEntityStartPToken(geRefPToken, [text2PToken]),
                  pToken,
                  new GeneralEntityEndPToken(geRefPToken, [text2PToken]),
               ]);
               done();
            },
         );
      }));

   it('calls back with the parsed contents when the entity can not be loaded', () =>
      new Promise<void>((done) => {
         const attrError = new WellFormedError(WFEID.XMLDECL_NO_PARAMS, []);
         const unloadable = new GeneralEntityReferencePToken({
            open: toSToken('&'),
            name: toSToken('unloadable'),
         });
         entityDetails.addEntity(
            new GeneralEntityDeclarationPToken({
               open: toSToken('<!'),
               name: toSToken('unloadable'),
            }),
            undefined,
            '',
         );
         const addProtoReplacementTextSpy = vi
            .spyOn(addProtoReplacementText, 'addProtoReplacementText')
            .mockImplementation(() => undefined);
         addProtoReplacementTextSpy.mockImplementation(
            (
               a: any,
               b: any,
               chain: any,
               callback: (result: {
                  byproducts: Array<Problem | ElidedEntityDeclarationPToken>;
               }) => void,
            ) => {
               callback({ byproducts: [attrError] } as any);
            },
         );

         expandAttributes(
            [{ value: [textPToken, unloadable] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result as any).toEqual([
                  {
                     newValue: [textPToken, unloadable],
                     byproducts: [attrError],
                  },
               ]);
               done();
            },
         );
      }));

   it('calls back with the entity parsed as an attribute value when the general entity is loaded', () =>
      new Promise<void>((done) => {
         const pToken = new TextPToken({ text: toSToken('INNER PARSE') });
         params.utils.parseAttributeValue = (
            sTokenSource: STokenSource,
            done: (results: AttributeValueResults) => void,
         ): void => {
            done({ newValue: [pToken], errors: [] });
         };

         expandAttributes(
            [{ value: [textPToken, geRefPToken] }],
            params,
            new EntityContextStack(),
            (result) => {
               expect(result[0].newValue).toEqual([
                  textPToken,
                  new GeneralEntityStartPToken(geRefPToken, [pToken]),
                  pToken,
                  new GeneralEntityEndPToken(geRefPToken, [pToken]),
               ]);
               done();
            },
         );
      }));

   describe('error reporting', () => {
      it('calls back with no errors when there is no declaration', () =>
         new Promise<void>((done) => {
            const bogus = new GeneralEntityReferencePToken({
               open: toSToken('&'),
               name: toSToken('bogus'),
            });

            expandAttributes(
               [{ value: [textPToken, bogus] }],
               params,
               new EntityContextStack(),
               (results) => {
                  expect(results[0].byproducts).toEqual([]);
                  done();
               },
            );
         }));

      it('calls back with errors from parsing the geref contents as an attribute value', () =>
         new Promise<void>((done) => {
            const attrError = new WellFormedError(WFEID.XMLDECL_NO_PARAMS, []);
            params.utils.parseAttributeValue = (
               sTokenSource: STokenSource,
               done: (results: AttributeValueResults) => void,
            ): void => {
               done({ newValue: [textPToken], errors: [attrError] } as any);
            };

            expandAttributes(
               [{ value: [textPToken, geRefPToken] }],
               params,
               new EntityContextStack(),
               (result) => {
                  expect(result[0].byproducts as any).toEqual([attrError]);
                  done();
               },
            );
         }));

      it('calls back with errors from loading an external entity', () =>
         new Promise<void>((done) => {
            const geExternalRefPToken = new GeneralEntityReferencePToken({
               open: toSToken('&'),
               name: toSToken('external'),
            });
            entityDetails.addEntity(
               new GeneralEntityDeclarationPToken({
                  open: toSToken('<!'),
                  name: toSToken('external'),
                  externalId: {} as any,
               }),
               undefined,
               '',
            );
            const loadingError = new WellFormedError(WFEID.INTERNAL_ERROR, ['foo']);
            const addProtoReplacementTextSpy = vi
               .spyOn(addProtoReplacementText, 'addProtoReplacementText')
               .mockImplementation(() => undefined);
            addProtoReplacementTextSpy.mockImplementation(
               (
                  a: any,
                  b: any,
                  chain: any,
                  callback: (result: {
                     byproducts: Array<Problem | ElidedEntityDeclarationPToken>;
                  }) => void,
               ) => {
                  callback({ byproducts: [loadingError] } as any);
               },
            );
            params.utils.parseAttributeValue = (
               sTokenSource: STokenSource,
               done: (results: AttributeValueResults) => void,
            ): void => {
               done({ newValue: [textPToken], errors: [] });
            };

            expandAttributes(
               [{ value: [textPToken, geExternalRefPToken] }],
               params,
               new EntityContextStack(),
               (results) => {
                  expect(results[0].byproducts as any).toEqual([loadingError]);
                  done();
               },
            );
         }));
   });

   it('calls back with errors from two levels of entity reference parsing and a loading error', () =>
      new Promise<void>((done) => {
         const attrError1 = new WellFormedError(WFEID.XMLDECL_NO_PARAMS, []);
         const attrError2 = new WellFormedError(WFEID.INTERNAL_ERROR, ['foo']);
         const loadingError = new WellFormedError(WFEID.TOKEN_INVALID_CONTEXT, ['foo']);
         const get2Decl = new GeneralEntityDeclarationPToken({
            open: toSToken('<!'),
            name: toSToken('ge2'),
         });
         const ge2Value = new TextPToken({ text: toSToken('ge2Value') });
         const ge2Ref = new GeneralEntityReferencePToken({
            open: toSToken('%'),
            name: toSToken('ge2'),
         });
         let ctr = 0;
         entityDetails.addEntity(get2Decl, undefined, '');
         const addProtoReplacementTextSpy = vi
            .spyOn(addProtoReplacementText, 'addProtoReplacementText')
            .mockImplementation(() => undefined);
         addProtoReplacementTextSpy.mockImplementation(
            (
               a: any,
               b: any,
               chain: any,
               callback: (result: {
                  byproducts: Array<Problem | ElidedEntityDeclarationPToken>;
               }) => void,
            ) => {
               entityDetails.updateDeclaredValue(get2Decl, [ge2Value], []);
               callback({ byproducts: [loadingError] } as any);
            },
         );
         params.utils.parseAttributeValue = (
            sTokenSource: STokenSource,
            done: (results: AttributeValueResults) => void,
         ): void => {
            if (ctr === 0) {
               ctr++;
               done({ newValue: [ge2Ref], errors: [attrError1] } as any);
               return;
            }
            done({ newValue: [textPToken], errors: [attrError2] } as any);
         };

         expandAttributes(
            [{ value: [textPToken, geRefPToken] }],
            params,
            new EntityContextStack(),
            (results) => {
               expect(results[0].byproducts as any).toEqual([attrError1, loadingError, attrError2]);
               done();
            },
         );
      }));
});
