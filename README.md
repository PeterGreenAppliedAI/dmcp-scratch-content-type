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

### contentType.parseAccept(header)

```js
const ranges = contentType.parseAccept(
  "text/*;q=0.8, APPLICATION/JSON;Q=1;Charset=UTF-8",
);
// => [
//   { type: 'application/json', parameters: { charset: 'UTF-8' }, quality: 1 },
//   { type: 'text/*', parameters: {}, quality: 0.8 },
// ]
```

Parse an `Accept` header into its media ranges, ordered by preference. Returns an array of objects with the following properties:

- `type`: The media type or media range (always lower case). Example: `'text/*'`.
- `parameters`: An object of the parameters, excluding the `q` weight (parameter name is always lower case).
- `quality`: The weight as a number between `0` and `1`. Defaults to `1` when no `q` is present.

Ranges are sorted by descending `quality`, then exact types before `type/*` before `*/*`, then by descending count of non-`q` parameters; remaining ties keep header order.

Recovery policy: empty members, invalid types (such as `invalid` or `*/json`), and members whose `q` value is not a valid RFC 9110 qvalue (such as `q=` or `q=1.1`) are skipped, while their neighbours are still parsed. A quoted weight (`q="0.4"`) is accepted. Ranges with `q=0` are kept in the result, last, so callers can treat them as explicit exclusions. An empty header returns `[]`.

### Validation

This package exposes the validation functions used by `format`:

- `isTypeValid(str, start?, end?)` Validates the MIME type against RFC 9110.
- `isTokenValid(str, start?, end?)` Validates a token against RFC 9110 (used for the parameter name).

Passing `start` and `end` allows for validating a subset of a string, instead of using `str#slice`.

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
