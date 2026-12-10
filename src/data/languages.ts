import type { CodeLanguageName } from "../contract.ts";
import { version } from "./app.ts";

/** The places of the library in one code language. */
export interface LanguageLinks {
  /** The documented version, for the install instructions. */
  version: string;
  /** The API reference. */
  api: string;
  /** The package page in the registry of the language (for Swift, the Swift Package Index). */
  package?: string;
  /** The source code, when it has its own repository (otherwise the JavaScript one is shown). */
  repository?: string;
}

/**
 * The library in each code language. Typed by `CodeLanguageName`, so adding a language to `CodeLanguage` in
 * `contract.ts` fails the build until its entry is here.
 */
export const languages: Readonly<Record<CodeLanguageName, Readonly<LanguageLinks>>> = {
  javascript: {
    version,
    // TypeDoc, published by the staquia-js repository
    api: "https://nona9614.github.io/staquia-js/api/index.html",
    package: "https://www.npmjs.com/package/staquia",
    repository: "https://github.com/Nona9614/staquia-js",
  },
  rust: {
    // `rust/Cargo.toml`; docs.rs and crates.io answer once the crate is published
    version: "0.6.0",
    api: "https://docs.rs/staquia",
    package: "https://crates.io/crates/staquia",
    repository: "https://github.com/Nona9614/staquia-rust",
  },
  python: {
    // `python/src/staquia/__init__.py`; pdoc, published by the staquia-python repository
    version: "0.2.1",
    api: "https://nona9614.github.io/staquia-python/staquia.html",
    package: "https://pypi.org/project/staquia/",
    repository: "https://github.com/Nona9614/staquia-python",
  },
  csharp: {
    // `csharp/src/Staquia/Staquia.csproj`; DocFX, published by the staquia-csharp repository
    version: "0.4.0",
    api: "https://nona9614.github.io/staquia-csharp/api/Nona.Staquia.html",
    package: "https://www.nuget.org/packages/Staquia",
    repository: "https://github.com/Nona9614/staquia-csharp",
  },
  java: {
    // `java/pom.xml`; javadoc, published by the staquia-java repository
    version: "0.3.0",
    api: "https://nona9614.github.io/staquia-java/",
    package: "https://central.sonatype.com/artifact/io.github.nona9614/staquia",
    repository: "https://github.com/Nona9614/staquia-java",
  },
  swift: {
    // `swift/CHANGELOG.md`; released as git tags (0.2.1), listed in the Swift Package Index (2026-12-10). The README is
    // the reference until the index has built the DocC docs (.spi.yml): then /documentation/staquia
    version: "0.2.1",
    api: "https://github.com/Nona9614/staquia-swift#readme",
    package: "https://swiftpackageindex.com/Nona9614/staquia-swift",
    repository: "https://github.com/Nona9614/staquia-swift",
  },
  go: {
    // `go/CHANGELOG.md`; released as git tags (v0.1.0), pkg.go.dev reads the godoc from them
    version: "0.1.0",
    api: "https://pkg.go.dev/github.com/Nona9614/staquia-go",
    package: "https://pkg.go.dev/github.com/Nona9614/staquia-go",
    repository: "https://github.com/Nona9614/staquia-go",
  },
};
