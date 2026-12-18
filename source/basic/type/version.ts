/* Copyright ® 2022-2026 by 柏大衛. All rights reserved. */

type Xml10Edition = 1 | 2 | 3 | 4 | 5 | 6;
type Xml11Edition = 1 | 2 | 3;

type XmlVersion = 1 | 1.1;
type XmlEdition = Xml10Edition | Xml11Edition;

type XmlVersionEdition =
   | { readonly version: 1; readonly edition: Xml10Edition }
   | { readonly version: 1.1; readonly edition: Xml11Edition };

export { Xml10Edition, Xml11Edition, XmlEdition, XmlVersion, XmlVersionEdition };
