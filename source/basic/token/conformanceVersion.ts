/* Copyright ® 2020-2026 by 柏大衛. All rights reserved. */

import {
   Xml10Edition,
   Xml11Edition,
   XmlEdition,
   XmlVersion,
   XmlVersionEdition,
} from '../type/version';

const CONFORMANCE_VERSION = 'CONFORMANCE_VERSION';

/*
 * Records what version and edition of the XML specification this processor
 * is using to process the document. In many cases this reflects the version
 * specified in the document. However, it may be set by the user of the
 * processor to a different value than that of the document.
 */
// Shares its name with the constructor below, as a class would, so `ConformanceVersion` is
// both the paired type and what `new` builds.
// oxlint-disable-next-line no-redeclare
type ConformanceVersion = XmlVersionEdition & { readonly type: typeof CONFORMANCE_VERSION };

interface ConformanceVersionConstructor {
   new (confVer?: ConformanceVersion | XmlVersionEdition): ConformanceVersion;
   new (version: XmlVersion): ConformanceVersion;
   new (version: 1, edition?: Xml10Edition): ConformanceVersion;
   new (version: 1.1, edition?: Xml11Edition): ConformanceVersion;
}

// The constructor's overloads only admit real pairs, but TypeScript cannot check that against
// its implementation, so the pairing is asserted here. The class keeps the name
// ConformanceVersion, which is what debuggers and snapshots show.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion, no-shadow
const ConformanceVersion = class ConformanceVersion {
   public readonly type: typeof CONFORMANCE_VERSION = CONFORMANCE_VERSION;

   public readonly version: XmlVersion;

   public readonly edition: XmlEdition;

   constructor(
      verOrConfVer?: XmlVersion | ConformanceVersion | XmlVersionEdition,
      edition?: XmlEdition,
   ) {
      if (typeof verOrConfVer === 'number' || verOrConfVer === undefined) {
         this.version = verOrConfVer ?? 1;
         this.edition = edition ?? (this.version === 1 ? 5 : 2);
      } else {
         this.version = verOrConfVer.version;
         this.edition = verOrConfVer.edition;
      }
   }
} as unknown as ConformanceVersionConstructor;

export { CONFORMANCE_VERSION, ConformanceVersion };
