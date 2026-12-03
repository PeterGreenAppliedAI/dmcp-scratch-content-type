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

  describe("charset normalization", function () {
    const cases = ["UTF-8", "utf-8", "utf8", "UtF8", "Utf-8", "UTF8", "uTf-8"];

    for (const charset of cases) {
      it(`should normalize charset ${charset} to utf-8`, function () {
        const str = format({
          type: "text/plain",
          parameters: { charset },
        });
        assert.strictEqual(str, "text/plain; charset=utf-8");
      });

      it(`should normalize parameter name with charset ${charset}`, function () {
        const str = format({
          type: "text/plain",
          parameters: { CharSet: charset },
        });
        assert.strictEqual(str, "text/plain; CharSet=utf-8");
      });
    }

    it("should normalize each charset parameter independently", function () {
      const str = format({
        type: "TEXT/PLAIN",
        parameters: { Charset: "UTF8", charset: "utf-8", label: "UTF8" },
      });
      assert.strictEqual(
        str,
        "TEXT/PLAIN; Charset=utf-8; charset=utf-8; label=UTF8",
      );
    });

    it("should leave other charset values untouched", function () {
      const str = format({
        type: "text/plain",
        parameters: { charset: "ISO-8859-1" },
      });
      assert.strictEqual(str, "text/plain; charset=ISO-8859-1");
    });

    it("should only normalize exact utf-8 values", function () {
      const str = format({
        type: "text/plain",
        parameters: { charset: "UTF8 extra" },
      });
      assert.strictEqual(str, 'text/plain; charset="UTF8 extra"');
    });

    it("should leave other parameter names untouched", function () {
      const str = format({
        type: "text/plain",
        parameters: { label: "UTF8", foo: "utf-8" },
      });
      assert.strictEqual(str, "text/plain; label=UTF8; foo=utf-8");
    });

    it("should reject charset value containing a newline", function () {
      const obj = { type: "text/plain", parameters: { charset: "UTF8\n" } };
      assert.throws(format.bind(null, obj), TypeError);
    });

    it("should not modify the input object", function () {
      const parameters = { charset: "UTF8" };
      const obj = { type: "text/plain", parameters };

      format(obj);

      assert.strictEqual(parameters.charset, "UTF8");
      assert.deepStrictEqual(parameters, { charset: "UTF8" });
    });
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
});
