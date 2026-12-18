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
class ConformanceVersion {
   public readonly type: typeof CONFORMANCE_VERSION = CONFORMANCE_VERSION;

   public readonly version: XmlVersion;

   public readonly edition: XmlEdition;

   constructor(confVer?: ConformanceVersion | XmlVersionEdition);
   constructor(version: XmlVersion);
   constructor(version: 1, edition?: Xml10Edition);
   constructor(version: 1.1, edition?: Xml11Edition);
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
}

export { CONFORMANCE_VERSION, ConformanceVersion };
