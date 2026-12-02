import { describe, it, assert } from "vitest";
import { format } from "./index.js";

describe("format(obj)", function () {
  it("should format basic type", function () {
    const str = format({ type: "text/html" });
    assert.strictEqual(str, "text/html");
  });

  it("should format type with suffix", function () {
    const str = format({ type: "image/svg+xml" });
    assert.strictEqual(str, "image/svg+xml");
  });

  it("should keep type case", function () {
    const str = format({ type: "IMAGE/SVG+XML" });
    assert.strictEqual(str, "IMAGE/SVG+XML");
  });

  it("should keep parameter case", function () {
    const str = format({
      type: "text/html",
      parameters: { Charset: "utf-8" },
    });
    assert.strictEqual(str, "text/html; Charset=utf-8");
  });

  it("should keep duplicate parameters case", function () {
    const str = format({
      type: "text/html",
      parameters: { Charset: "utf-8", charset: "iso-8859-1" },
    });
    assert.strictEqual(str, "text/html; Charset=utf-8; charset=iso-8859-1");
  });

  it("should format type with parameter", function () {
    const str = format({
      type: "text/html",
      parameters: { charset: "utf-8" },
    });
    assert.strictEqual(str, "text/html; charset=utf-8");
  });

  it("should quote parameter value containing a space", function () {
    const str = format({
      type: "text/plain",
      parameters: { foo: "a b" },
    });
    assert.strictEqual(str, 'text/plain; foo="a b"');
  });

  it("should format type with parameter that needs quotes", function () {
    const str = format({
      type: "text/html",
      parameters: { foo: 'bar or "baz"' },
    });
    assert.strictEqual(str, 'text/html; foo="bar or \\"baz\\""');
  });

  it("should escape backslashes and quotes in parameter values", function () {
    const str = format({
      type: "text/html",
      parameters: { foo: String.raw`bar\"baz` },
    });
    assert.strictEqual(str, String.raw`text/html; foo="bar\\\"baz"`);
  });

  it("should format type with parameter with empty value", function () {
    const str = format({
      type: "text/html",
      parameters: { foo: "" },
    });
    assert.strictEqual(str, 'text/html; foo=""');
  });

  it("should format type with multiple parameters", function () {
    const str = format({
      type: "text/html",
      parameters: { charset: "utf-8", foo: "bar", bar: "baz" },
    });
    assert.strictEqual(str, "text/html; charset=utf-8; foo=bar; bar=baz");
  });

  it("should reject invalid type", function () {
    const obj = { type: "text/" };
    assert.throws(format.bind(null, obj), /Invalid type: text\//);
  });

  it("should reject invalid type with LWS", function () {
    const obj = { type: " text/html" };
    assert.throws(format.bind(null, obj), /Invalid type:  text\/html/);
  });

  it("should reject invalid parameter name", function () {
    const obj = { type: "image/svg", parameters: { "foo/": "bar" } };
    assert.throws(format.bind(null, obj), /Invalid parameter name: foo\//);
  });

  it("should reject invalid parameter value", function () {
    const obj = { type: "image/svg", parameters: { foo: "bar\u0000" } };
    assert.throws(format.bind(null, obj), /Invalid parameter value: bar\u0000/);
  });

  it("should quote parameter value containing HTAB", function () {
    const str = format({
      type: "text/html",
      parameters: { foo: "bar\tbaz" },
    });
    assert.strictEqual(str, 'text/html; foo="bar\tbaz"');
  });

  it("should reject parameter value containing vertical tab", function () {
    const obj = { type: "text/html", parameters: { foo: "bar\u000bbaz" } };
    assert.throws(format.bind(null, obj), /Invalid parameter value/);
  });

  it("should normalize charset values", function () {
    const cases = [
      ["UTF-8", "utf-8"],
      ["utf-8", "utf-8"],
      ["utf8", "utf-8"],
      ["UtF8", "utf-8"],
      ["UTF8", "utf-8"],
      ["ISO-8859-1", "iso-8859-1"],
      ["uS-aScIi", "us-ascii"],
    ];

    for (const [input, expected] of cases) {
      const str = format({
        type: "text/plain",
        parameters: { charset: input! },
      });
      assert.strictEqual(str, `text/plain; charset=${expected}`);
    }
  });

  it("should normalize charset values with parameter name case kept", function () {
    const str = format({
      type: "text/plain",
      parameters: { Charset: "UTF8" },
    });
    assert.strictEqual(str, "text/plain; Charset=utf-8");
  });

  it("should not normalize non-charset parameter values", function () {
    const str = format({
      type: "text/plain",
      parameters: { Charset: "UTF8", boundary: "UTF8", charset: "ISO-8859-1" },
    });
    assert.strictEqual(
      str,
      "text/plain; Charset=utf-8; boundary=UTF8; charset=iso-8859-1",
    );
  });

  it("should keep charset value that needs quotes as-is", function () {
    const str = format({
      type: "text/plain",
      parameters: { charset: "UTF 8" },
    });
    assert.strictEqual(str, 'text/plain; charset="UTF 8"');
  });

  it("should reject charset value containing newline", function () {
    const obj = { type: "text/plain", parameters: { charset: "UTF\n8" } };
    assert.throws(format.bind(null, obj), TypeError);
  });

  it("should format frozen parameters containing charset", function () {
    const parameters = Object.freeze({ charset: "UTF8" });
    const str = format({ type: "text/plain", parameters });
    assert.strictEqual(str, "text/plain; charset=utf-8");
    assert.strictEqual(parameters.charset, "UTF8");
  });
});
