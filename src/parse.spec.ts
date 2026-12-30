import { describe, it, assert } from "vitest";
import { parse } from "./index.js";

const invalidTypes = [
  " ",
  "null",
  "undefined",
  "/",
  "text / plain",
  'text/"plain"',
  "text/p£ain",
  "text/(plain)",
  "text/@plain",
  "text/plain,wrong",
];

describe("parse(string)", function () {
  it("should parse empty string", function () {
    const type = parse("");
    assert.deepEqual(type, {
      type: "",
      index: 0,
      parameters: {},
    });
  });

  it("should parse basic type", function () {
    const type = parse("text/html");
    assert.deepEqual(type, {
      type: "text/html",
      index: 9,
      parameters: {},
    });
  });

  it.each(invalidTypes)("should accept invalid types: %s", function (str) {
    assert.deepEqual(parse(str), {
      type: str.trim().toLowerCase(),
      index: str.length,
      parameters: {},
    });
  });

  it("should parse with suffix", function () {
    const type = parse("image/svg+xml");
    assert.deepEqual(type, {
      type: "image/svg+xml",
      index: 13,
      parameters: {},
    });
  });

  it("should parse GeoJSON with parameters", function () {
    const type = parse("application/geo+json; charset=utf-8; v=1");
    assert.deepEqual(type, {
      type: "application/geo+json",
      index: 40,
      parameters: {
        charset: "utf-8",
        v: "1",
      },
    });
  });

  it("should parse JSON-LD with parameters", function () {
    const type = parse("application/ld+json; charset=utf-8; v=2");
    assert.deepEqual(type, {
      type: "application/ld+json",
      index: 39,
      parameters: {
        charset: "utf-8",
        v: "2",
      },
    });
  });

  it("should parse web app manifest with parameters", function () {
    const type = parse("application/manifest+json; charset=utf-8; v=3");
    assert.deepEqual(type, {
      type: "application/manifest+json",
      index: 45,
      parameters: {
        charset: "utf-8",
        v: "3",
      },
    });
  });

  it("should parse application/problem+json with parameters", function () {
    const type = parse("application/problem+json; charset=utf-8; v=4");
    assert.deepEqual(type, {
      type: "application/problem+json",
      index: 44,
      parameters: {
        charset: "utf-8",
        v: "4",
      },
    });
  });

  it("should parse application/rss+xml with parameters", function () {
    const type = parse("application/rss+xml; charset=utf-8; v=5");
    assert.deepEqual(type, {
      type: "application/rss+xml",
      index: 39,
      parameters: {
        charset: "utf-8",
        v: "5",
      },
    });
  });

  it("should parse application/atom+xml with parameters", function () {
    const type = parse("application/atom+xml; charset=utf-8; v=6");
    assert.deepEqual(type, {
      type: "application/atom+xml",
      index: 40,
      parameters: {
        charset: "utf-8",
        v: "6",
      },
    });
  });

  it("should parse application/wasm with parameters", function () {
    const type = parse("application/wasm; charset=utf-8; v=7");
    assert.deepEqual(type, {
      type: "application/wasm",
      index: 36,
      parameters: {
        charset: "utf-8",
        v: "7",
      },
    });
  });

  it("should parse application/zip with parameters", function () {
    const type = parse("application/zip; charset=utf-8; v=8");
    assert.deepEqual(type, {
      type: "application/zip",
      index: 35,
      parameters: {
        charset: "utf-8",
        v: "8",
      },
    });
  });

  it("should parse application/gzip with parameters", function () {
    const type = parse("application/gzip; charset=utf-8; v=9");
    assert.deepEqual(type, {
      type: "application/gzip",
      index: 36,
      parameters: {
        charset: "utf-8",
        v: "9",
      },
    });
  });

  it("should parse application/pdf with parameters", function () {
    const type = parse("application/pdf; charset=utf-8; v=10");
    assert.deepEqual(type, {
      type: "application/pdf",
      index: 36,
      parameters: {
        charset: "utf-8",
        v: "10",
      },
    });
  });

  it("should parse audio/ogg with parameters", function () {
    const type = parse("audio/ogg; charset=utf-8; v=11");
    assert.deepEqual(type, {
      type: "audio/ogg",
      index: 30,
      parameters: {
        charset: "utf-8",
        v: "11",
      },
    });
  });

  it("should parse audio/webm with parameters", function () {
    const type = parse("audio/webm; charset=utf-8; v=13");
    assert.deepEqual(type, {
      type: "audio/webm",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "13",
      },
    });
  });

  it("should parse font/woff2 with parameters", function () {
    const type = parse("font/woff2; charset=utf-8; v=14");
    assert.deepEqual(type, {
      type: "font/woff2",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "14",
      },
    });
  });

  it("should parse font/otf with parameters", function () {
    const type = parse("font/otf; charset=utf-8; v=15");
    assert.deepEqual(type, {
      type: "font/otf",
      index: 29,
      parameters: {
        charset: "utf-8",
        v: "15",
      },
    });
  });

  it("should parse image/avif with parameters", function () {
    const type = parse("image/avif; charset=utf-8; v=16");
    assert.deepEqual(type, {
      type: "image/avif",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "16",
      },
    });
  });

  it("should parse image/webp with parameters", function () {
    const type = parse("image/webp; charset=utf-8; v=17");
    assert.deepEqual(type, {
      type: "image/webp",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "17",
      },
    });
  });

  it("should parse image/bmp with parameters", function () {
    const type = parse("image/bmp; charset=utf-8; v=18");
    assert.deepEqual(type, {
      type: "image/bmp",
      index: 30,
      parameters: {
        charset: "utf-8",
        v: "18",
      },
    });
  });

  it("should parse image/tiff with parameters", function () {
    const type = parse("image/tiff; charset=utf-8; v=19");
    assert.deepEqual(type, {
      type: "image/tiff",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "19",
      },
    });
  });

  it("should parse model/gltf+json with parameters", function () {
    const type = parse("model/gltf+json; charset=utf-8; v=20");
    assert.deepEqual(type, {
      type: "model/gltf+json",
      index: 36,
      parameters: {
        charset: "utf-8",
        v: "20",
      },
    });
  });

  it("should parse text/calendar with parameters", function () {
    const type = parse("text/calendar; charset=utf-8; v=21");
    assert.deepEqual(type, {
      type: "text/calendar",
      index: 34,
      parameters: {
        charset: "utf-8",
        v: "21",
      },
    });
  });

  it("should parse text/csv with parameters", function () {
    const type = parse("text/csv; charset=utf-8; v=22");
    assert.deepEqual(type, {
      type: "text/csv",
      index: 29,
      parameters: {
        charset: "utf-8",
        v: "22",
      },
    });
  });

  it("should parse text/vcard with parameters", function () {
    const type = parse("text/vcard; charset=utf-8; v=23");
    assert.deepEqual(type, {
      type: "text/vcard",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "23",
      },
    });
  });

  it("should parse text/vtt with parameters", function () {
    const type = parse("text/vtt; charset=utf-8; v=24");
    assert.deepEqual(type, {
      type: "text/vtt",
      index: 29,
      parameters: {
        charset: "utf-8",
        v: "24",
      },
    });
  });

  it("should parse video/mp4 with parameters", function () {
    const type = parse("video/mp4; charset=utf-8; v=25");
    assert.deepEqual(type, {
      type: "video/mp4",
      index: 30,
      parameters: {
        charset: "utf-8",
        v: "25",
      },
    });
  });

  it("should parse video/webm with parameters", function () {
    const type = parse("video/webm; charset=utf-8; v=26");
    assert.deepEqual(type, {
      type: "video/webm",
      index: 31,
      parameters: {
        charset: "utf-8",
        v: "26",
      },
    });
  });

  it("should parse video/ogg with parameters", function () {
    const type = parse("video/ogg; charset=utf-8; v=27");
    assert.deepEqual(type, {
      type: "video/ogg",
      index: 30,
      parameters: {
        charset: "utf-8",
        v: "27",
      },
    });
  });

  it("should parse multipart/mixed with parameters", function () {
    const type = parse("multipart/mixed; charset=utf-8; v=28");
    assert.deepEqual(type, {
      type: "multipart/mixed",
      index: 36,
      parameters: {
        charset: "utf-8",
        v: "28",
      },
    });
  });

  it("should parse multipart/related with parameters", function () {
    const type = parse("multipart/related; charset=utf-8; v=29");
    assert.deepEqual(type, {
      type: "multipart/related",
      index: 38,
      parameters: {
        charset: "utf-8",
        v: "29",
      },
    });
  });

  it("should accept token punctuation", function () {
    assert.deepEqual(parse("text/$plain"), {
      type: "text/$plain",
      index: 11,
      parameters: {},
    });
  });

  it("should parse basic type with surrounding OWS", function () {
    const type = parse(" text/html ");
    assert.deepEqual(type, {
      type: "text/html",
      index: 11,
      parameters: {},
    });
  });

  it("should parse parameters", function () {
    const type = parse("text/html; charset=utf-8; foo=bar");
    assert.deepEqual(type, {
      type: "text/html",
      index: 33,
      parameters: {
        charset: "utf-8",
        foo: "bar",
      },
    });
  });

  it("should parse parameters with extra LWS", function () {
    const type = parse("text/html ; charset=utf-8 ; foo=bar");
    assert.deepEqual(type, {
      type: "text/html",
      index: 35,
      parameters: {
        charset: "utf-8",
        foo: "bar",
      },
    });
  });

  it("should parse empty parameter value", function () {
    const type = parse("text/html; charset=");
    assert.deepEqual(type, {
      type: "text/html",
      index: 19,
      parameters: {
        charset: "",
      },
    });
  });

  it("should parse empty parameter value with quotes", function () {
    const type = parse('text/html; charset=""');
    assert.deepEqual(type, {
      type: "text/html",
      index: 21,
      parameters: {
        charset: "",
      },
    });
  });

  it("should parse empty parameter value with OWS", function () {
    const type = parse("text/html; charset= ");
    assert.deepEqual(type, {
      type: "text/html",
      index: 20,
      parameters: {
        charset: "",
      },
    });
  });

  it("should parse parameters with OWS around equals", function () {
    const type = parse("text/html; charset = utf-8");
    assert.deepEqual(type, {
      type: "text/html",
      index: 26,
      parameters: {
        charset: "utf-8",
      },
    });
  });

  it("should trim trailing whitespace after invalid parameter name whitespace", function () {
    const type = parse("text/plain; foo bar =baz");
    assert.deepEqual(type, {
      type: "text/plain",
      index: 24,
      parameters: {
        "foo bar": "baz",
      },
    });
  });

  it("should lower-case type", function () {
    const type = parse("IMAGE/SVG+XML");
    assert.deepEqual(type, {
      type: "image/svg+xml",
      index: 13,
      parameters: {},
    });
  });

  it("should lower-case non-ASCII type", function () {
    const type = parse("TEXT/PLÄIN");
    assert.deepEqual(type, {
      type: "text/pläin",
      index: 10,
      parameters: {},
    });
  });

  it("should lower-case parameter names", function () {
    const type = parse("text/html; Charset=UTF-8");
    assert.deepEqual(type, {
      type: "text/html",
      index: 24,
      parameters: {
        charset: "UTF-8",
      },
    });
  });

  it("should lower-case non-ASCII parameter names", function () {
    const type = parse("text/plain; FÖÖ=bar");
    assert.deepEqual(type, {
      type: "text/plain",
      index: 19,
      parameters: {
        föö: "bar",
      },
    });
  });

  it("should unquote parameter values", function () {
    const type = parse('text/html; charset="UTF-8"');
    assert.deepEqual(type, {
      type: "text/html",
      index: 26,
      parameters: {
        charset: "UTF-8",
      },
    });
  });

  it("should unquote parameter values with escapes", function () {
    const type = parse('text/html; charset = "UT\\F-\\\\\\"8\\""');
    assert.deepEqual(type, {
      type: "text/html",
      index: 35,
      parameters: {
        charset: 'UTF-\\"8"',
      },
    });
  });

  it("should handle balanced quotes", function () {
    const type = parse(
      'text/html; param="charset=\\"utf-8\\"; foo=bar"; bar=foo',
    );
    assert.deepEqual(type, {
      type: "text/html",
      index: 54,
      parameters: {
        param: 'charset="utf-8"; foo=bar',
        bar: "foo",
      },
    });
  });

  it("should ignore extra semicolons", function () {
    const type = parse("text/html;;;; charset=utf-8;; foo=bar;");
    assert.deepEqual(type, {
      type: "text/html",
      index: 38,
      parameters: {
        charset: "utf-8",
        foo: "bar",
      },
    });
  });

  it("should ignore unterminated quoted parameter", function () {
    assert.deepEqual(parse('text/plain; foo="bar'), {
      type: "text/plain",
      index: 20,
      parameters: {},
    });
  });

  it("should ignore unterminated quoted parameter with backslash", function () {
    assert.deepEqual(parse('text/plain; foo="bar\\'), {
      type: "text/plain",
      index: 21,
      parameters: {},
    });
  });

  it("should parse and ignore non-OWS after closing quote", function () {
    assert.deepEqual(parse('text/plain; foo="bar"baz'), {
      type: "text/plain",
      index: 24,
      parameters: {
        foo: "bar",
      },
    });
  });

  it("should continue parsing after non-OWS", function () {
    const type = parse('text/plain; foo="bar"baz; charset=utf-8');
    assert.deepEqual(type, {
      type: "text/plain",
      index: 39,
      parameters: {
        foo: "bar",
        charset: "utf-8",
      },
    });
  });

  it("should allow quotes in unquoted parameter values", function () {
    const type = parse('text/plain; foo=bar"baz');
    assert.deepEqual(type, {
      type: "text/plain",
      index: 23,
      parameters: {
        foo: 'bar"baz',
      },
    });
  });

  it("should allow equals in unquoted parameter values", function () {
    const type = parse("text/plain; foo=bar=baz");
    assert.deepEqual(type, {
      type: "text/plain",
      index: 23,
      parameters: {
        foo: "bar=baz",
      },
    });
  });

  it("should trim trailing whitespace after invalid internal whitespace", function () {
    const type = parse("text/plain; foo=bar baz ");
    assert.deepEqual(type, {
      type: "text/plain",
      index: 24,
      parameters: {
        foo: "bar baz",
      },
    });
  });

  it("should ignore duplicate parameters", function () {
    const type = parse("text/html; charset=utf-8; charset=iso-8859-1");
    assert.deepEqual(type, {
      type: "text/html",
      index: 44,
      parameters: {
        charset: "utf-8",
      },
    });
  });

  it("should ignore duplicate parameters with different case", function () {
    const type = parse("text/html; Charset=utf-8; charset=iso-8859-1");
    assert.deepEqual(type, {
      type: "text/html",
      index: 44,
      parameters: {
        charset: "utf-8",
      },
    });
  });

  it("should ignore duplicate parameters with quotes", function () {
    const type = parse('text/html; Charset="utf-8"; charset="iso-8859-1"');
    assert.deepEqual(type, {
      type: "text/html",
      index: 48,
      parameters: {
        charset: "utf-8",
      },
    });
  });

  it("should skip parsing parameters when options.parameters is false", function () {
    const type = parse("text/html; charset=utf-8; foo=bar", {
      parameters: false,
    });
    assert.deepEqual(type, {
      type: "text/html",
      index: 9,
      parameters: {},
    });
  });

  it("should start parsing at options.start", function () {
    const type = parse("ignored, text/html; charset=utf-8", { start: 9 });
    assert.deepEqual(type, {
      type: "text/html",
      index: 33,
      parameters: {
        charset: "utf-8",
      },
    });
  });

  it("should parse successive values in an Accept header", function () {
    const header = "text/html, application/json;q=0.9, */*;q=0.8";

    assert.deepEqual(parse(header, { comma: true }), {
      type: "text/html",
      index: 9,
      parameters: {},
    });
    assert.deepEqual(parse(header, { comma: true, start: 10 }), {
      type: "application/json",
      index: 33,
      parameters: {
        q: "0.9",
      },
    });
    assert.deepEqual(parse(header, { comma: true, start: 34 }), {
      type: "*/*",
      index: 44,
      parameters: {
        q: "0.8",
      },
    });
  });

  it("should exit early on a comma when options.comma is true", function () {
    const type = parse("text/html, application/json", { comma: true });
    assert.deepEqual(type, {
      type: "text/html",
      index: 9,
      parameters: {},
    });
  });

  it("should exit early after parameters when options.comma is true", function () {
    const type = parse(
      "text/html; charset=utf-8, application/json; charset=utf-16",
      { comma: true },
    );
    assert.deepEqual(type, {
      type: "text/html",
      index: 24,
      parameters: {
        charset: "utf-8",
      },
    });
  });

  it("should exit early after an invalid parameter when options.comma is true", function () {
    const type = parse("text/html; invalid, application/json", {
      comma: true,
    });
    assert.deepEqual(type, {
      type: "text/html",
      index: 18,
      parameters: {},
    });
  });

  it("should not exit on a comma inside quotes", function () {
    const type = parse(
      'text/html; profile="compact,print"; charset=utf-8, application/json',
      { comma: true },
    );
    assert.deepEqual(type, {
      type: "text/html",
      index: 49,
      parameters: {
        profile: "compact,print",
        charset: "utf-8",
      },
    });
  });

  it("should preserve commas by default", function () {
    const type = parse("text/html, application/json");
    assert.deepEqual(type, {
      type: "text/html, application/json",
      index: 27,
      parameters: {},
    });
  });
});
