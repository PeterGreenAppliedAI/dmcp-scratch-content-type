# content-type

[![NPM version][npm-image]][npm-url]
[![NPM downloads][downloads-image]][downloads-url]
[![Build status][build-image]][build-url]
[![Build coverage][coverage-image]][coverage-url]
[![License][license-image]][license-url]

Create and parse HTTP `Content-Type` header.

## Installation

```sh
npm install content-type
```

## API

```js
import * as contentType from "content-type";
```

### contentType.parse(string, options?)

```js
const obj = contentType.parse("image/svg+xml; charset=utf-8");
```

Parse a `Content-Type` header. This will return an object with the following properties (examples are shown for the string `'image/svg+xml; charset=utf-8'`):

- `type`: The media type (always lower case). Example: `'image/svg+xml'`.
- `parameters`: An object of the parameters in the media type (parameter name is always lower case). Example: `{charset: 'utf-8'}`.
- `index`: The index of the delimiter where parsing stopped, or the string length if the entire header was consumed. Example: `28`.

The parser is lenient and does not validate or throw on malformed input.

```js
contentType.parse("application/geo+json; charset=utf-8; v=1");
// => { type: "application/geo+json", index: 40, parameters: { charset: "utf-8", v: "1" } }
```

```js
contentType.parse("application/ld+json; charset=utf-8; v=2");
// => { type: "application/ld+json", index: 39, parameters: { charset: "utf-8", v: "2" } }
```

```js
contentType.parse("application/manifest+json; charset=utf-8; v=3");
// => { type: "application/manifest+json", index: 45, parameters: { charset: "utf-8", v: "3" } }
```

```js
contentType.parse("application/problem+json; charset=utf-8; v=4");
// => { type: "application/problem+json", index: 44, parameters: { charset: "utf-8", v: "4" } }
```

```js
contentType.parse("application/rss+xml; charset=utf-8; v=5");
// => { type: "application/rss+xml", index: 39, parameters: { charset: "utf-8", v: "5" } }
```

```js
contentType.parse("application/atom+xml; charset=utf-8; v=6");
// => { type: "application/atom+xml", index: 40, parameters: { charset: "utf-8", v: "6" } }
```

```js
contentType.parse("application/wasm; charset=utf-8; v=7");
// => { type: "application/wasm", index: 36, parameters: { charset: "utf-8", v: "7" } }
```

```js
contentType.parse("application/zip; charset=utf-8; v=8");
// => { type: "application/zip", index: 35, parameters: { charset: "utf-8", v: "8" } }
```

```js
contentType.parse("application/gzip; charset=utf-8; v=9");
// => { type: "application/gzip", index: 36, parameters: { charset: "utf-8", v: "9" } }
```

```js
contentType.parse("application/pdf; charset=utf-8; v=10");
// => { type: "application/pdf", index: 36, parameters: { charset: "utf-8", v: "10" } }
```

```js
contentType.parse("audio/ogg; charset=utf-8; v=11");
// => { type: "audio/ogg", index: 30, parameters: { charset: "utf-8", v: "11" } }
```

```js
contentType.parse("audio/webm; charset=utf-8; v=13");
// => { type: "audio/webm", index: 31, parameters: { charset: "utf-8", v: "13" } }
```

```js
contentType.parse("font/woff2; charset=utf-8; v=14");
// => { type: "font/woff2", index: 31, parameters: { charset: "utf-8", v: "14" } }
```

```js
contentType.parse("font/otf; charset=utf-8; v=15");
// => { type: "font/otf", index: 29, parameters: { charset: "utf-8", v: "15" } }
```

```js
contentType.parse("image/avif; charset=utf-8; v=16");
// => { type: "image/avif", index: 31, parameters: { charset: "utf-8", v: "16" } }
```

```js
contentType.parse("image/webp; charset=utf-8; v=17");
// => { type: "image/webp", index: 31, parameters: { charset: "utf-8", v: "17" } }
```

```js
contentType.parse("image/bmp; charset=utf-8; v=18");
// => { type: "image/bmp", index: 30, parameters: { charset: "utf-8", v: "18" } }
```

```js
contentType.parse("image/tiff; charset=utf-8; v=19");
// => { type: "image/tiff", index: 31, parameters: { charset: "utf-8", v: "19" } }
```

```js
contentType.parse("model/gltf+json; charset=utf-8; v=20");
// => { type: "model/gltf+json", index: 36, parameters: { charset: "utf-8", v: "20" } }
```

```js
contentType.parse("text/calendar; charset=utf-8; v=21");
// => { type: "text/calendar", index: 34, parameters: { charset: "utf-8", v: "21" } }
```

```js
contentType.parse("text/csv; charset=utf-8; v=22");
// => { type: "text/csv", index: 29, parameters: { charset: "utf-8", v: "22" } }
```

```js
contentType.parse("text/vcard; charset=utf-8; v=23");
// => { type: "text/vcard", index: 31, parameters: { charset: "utf-8", v: "23" } }
```

```js
contentType.parse("text/vtt; charset=utf-8; v=24");
// => { type: "text/vtt", index: 29, parameters: { charset: "utf-8", v: "24" } }
```

```js
contentType.parse("video/mp4; charset=utf-8; v=25");
// => { type: "video/mp4", index: 30, parameters: { charset: "utf-8", v: "25" } }
```

```js
contentType.parse("video/webm; charset=utf-8; v=26");
// => { type: "video/webm", index: 31, parameters: { charset: "utf-8", v: "26" } }
```

```js
contentType.parse("video/ogg; charset=utf-8; v=27");
// => { type: "video/ogg", index: 30, parameters: { charset: "utf-8", v: "27" } }
```

```js
contentType.parse("multipart/mixed; charset=utf-8; v=28");
// => { type: "multipart/mixed", index: 36, parameters: { charset: "utf-8", v: "28" } }
```

```js
contentType.parse("multipart/related; charset=utf-8; v=29");
// => { type: "multipart/related", index: 38, parameters: { charset: "utf-8", v: "29" } }
```

#### Options

- `parameters` (default: `true`): Set to `false` to skip parameters.
- `comma` (default: `false`): Set to `true` to stop on a comma. This can be used to parse the media range in an `Accept` header.
- `start` (default: `0`): Set index to start parsing from.

### contentType.format(obj)

```js
const str = contentType.format({
  type: "image/svg+xml",
  parameters: { charset: "utf-8" },
});
```

Parameter values that are not valid tokens, such as one containing a space, are quoted:

```js
const str = contentType.format({
  type: "text/plain",
  parameters: { foo: "a b" },
});
// => 'text/plain; foo="a b"'
```

Format an object into a `Content-Type` header. This will return a string of the content type for the given object with the following properties (examples are shown that produce the string `'image/svg+xml; charset=utf-8'`):

- `type`: The media type. Example: `'image/svg+xml'`.
- `parameters`: An optional object of the parameters in the media type. Example: `{charset: 'utf-8'}`.

Throws a `TypeError` if the object contains an invalid type or parameter names.

### Validation

This package exposes the validation functions used by `format`:

- `isTypeValid(str, start?, end?)` Validates the MIME type against RFC 9110.
- `isTokenValid(str, start?, end?)` Validates a token against RFC 9110 (used for the parameter name).

Passing `start` and `end` allows for validating a subset of a string, instead of using `str#slice`.

### Content negotiation

```ts
function parseAccept(header: string): MediaRange[];
function negotiate(
  header: string | undefined,
  available: string[],
): string | undefined;
```

Each `MediaRange` has `type` (lower case, e.g. `'text/*'` or `'*/*'`), `parameters` (the parsed parameters, without `q`) and `q` (a number from 0 to 1, default `1`).

#### Parse an `Accept` header

```js
contentType.parseAccept("text/html;q=0.8, application/json");
// => [
//   { type: "application/json", parameters: {}, q: 1 },
//   { type: "text/html", parameters: {}, q: 0.8 },
// ]
```

Ranges are returned in preference order:

- Highest `q` first.
- Ties go to the more specific type: exact type, then `type/*`, then `*/*`.
- Remaining ties go to the range with more parameters, then to header order.

The rules for the `q` parameter:

- The first `q` parameter wins, matched case-insensitively (`Q=0.5;q=0` gives `0.5`).
- When `q` is absent it defaults to `1`.
- A valid `q` is exactly `0` or `1`, optionally followed by `.` and up to three digits (so `0`, `0.`, `0.001`, `1.`, `1.000` and `0.8` are all valid, but `1.5`, `-1`, `0.1234` and `abc` are not), and the value may not exceed `1`.
- An invalid `q` drops only that range; the rest of the header is still parsed.
- A range with `q=0` is kept in the result (`q` is never treated as "absent"), so it can exclude a type.
- `q` is removed from `parameters`, which holds only the remaining media type parameters.

#### Choose from available types

```js
contentType.negotiate("text/html;q=0.5, application/json", [
  "text/html",
  "application/json",
]);
// => 'application/json'
```

- An undefined or empty header is treated as `*/*`.
- Each available type takes its quality from the most specific range that matches it; a range's parameters must all equal the offered type's parameters.
- The first available type with the highest positive quality is returned, or `undefined` when nothing matches.

## License

[MIT](LICENSE)

[npm-image]: https://img.shields.io/npm/v/content-type
[npm-url]: https://npmjs.org/package/content-type
[downloads-image]: https://img.shields.io/npm/dm/content-type
[downloads-url]: https://npmjs.org/package/content-type
[build-image]: https://img.shields.io/github/actions/workflow/status/jshttp/content-type/ci.yml?branch=master
[build-url]: https://github.com/jshttp/content-type/actions/workflows/ci.yml?query=branch%3Amaster
[coverage-image]: https://img.shields.io/codecov/c/gh/jshttp/content-type
[coverage-url]: https://codecov.io/gh/jshttp/content-type
[license-image]: http://img.shields.io/npm/l/content-type.svg?style=flat
[license-url]: LICENSE
