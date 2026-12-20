# Release contract: PeterGreenAppliedAI/dmcp-scratch-content-type

## Release

- **Target stage:** mvp
- **Risk profile:** Node.js applications using `content-type` depend on correct HTTP header handling. Failures can cause incorrect media type interpretation, malformed response headers or selection of a representation the client explicitly rejected.

## Core workflows

| ID  | Workflow                          | Mandatory steps                                                                                                                     | Business outcome                                                                                                                                                                                    | Surfaces    | Test                     | Break    |
| --- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------ | -------- |
| W1  | Parse a `Content-Type` header     | Call `parse`, normalize the media type and parameter names, decode quoted values, honor parsing options                             | Returns lowercase `type` and parameter names, preserves the first duplicate value and reports the stopping `index` without throwing on malformed input                                              | Library API | `src/parse.spec.ts`      | none yet |
| W2  | Format a `Content-Type` header    | Call `format` with a media type and optional parameters, validate inputs, quote and escape values as needed                         | Returns the correctly serialized header with original case preserved and rejects invalid types, parameter names and prohibited value characters                                                     | Library API | `src/format.spec.ts`     | none yet |
| W3  | Validate media types and tokens   | Call `isTypeValid` or `isTokenValid` on a complete string or specified substring                                                    | Returns the correct boolean for valid and invalid RFC 9110 media types and tokens within the requested bounds                                                                                       | Library API | `src/validation.spec.ts` | none yet |
| W4  | Parse an `Accept` header          | Call `parseAccept`, separate media ranges, extract the first case-insensitive `q`, discard invalid ranges and sort preferences      | Returns ranges ordered by quality, specificity, parameter count and header order, with default quality 1, explicit zero retained and `q` removed from parameters                                    | Library API | `src/accept.spec.ts`     | none yet |
| W5  | Negotiate an available media type | Call `negotiate` with an `Accept` header and available types, match ranges and parameters, apply the most specific matching quality | Returns the first available type with the highest positive quality or `undefined` when none qualifies. Explicit exclusions override broader wildcards, and missing or empty headers accept any type | Library API | `src/accept.spec.ts`     | none yet |

## Boundary paths

- `src/index.ts`: Defines the public functions, TypeScript interfaces, parsing behavior, validation rules, header serialization and content negotiation semantics that consumers depend on.
- `package.json`: Controls package identity, public entry points, Node.js compatibility, dependencies, build and test commands, published files and the 1.6 kB size limit.
- `package-lock.json`: Pins the dependency tree used to build, test and release the package.
- `tsconfig.json`: Controls compilation targets, module resolution and runtime compatibility.
- `tsconfig.build.json`: Controls which source files enter the published build.
- `.github/workflows/ci.yml`: Controls testing on Node.js 22 and latest, and coverage reporting.
- `.github/workflows/codeql.yml`: Controls static security analysis and security reporting permissions.
- `.github/workflows/scorecard.yml`: Controls supply-chain security checks, reporting and workflow permissions.

## Always required

The safety floor (stored data lost or corrupted, or data exposed to someone the product doesn't allow, through a reachable path) blocks; security requirements and architecture boundaries hold.

- Preserve lenient parsing of malformed header strings and strict validation when formatting headers.
- Reject prohibited control characters in formatted parameter values.
- Preserve the ES module entry point, TypeScript declarations, Node.js 22 minimum and absence of runtime dependencies.
- Pass `npm test` on Node.js 22 and latest, including the configured 1.6 kB size limit for `dist/index.js`.

## Deferred

- Performance benchmarking with `src/index.bench.ts`. The repository provides `npm run bench` separately from the CI test command and specifies no benchmark threshold.
- Whether a more parameter-specific `Accept` range overrides a higher-quality range when both match the same media type remains undecided in this version.
