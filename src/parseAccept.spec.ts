import { assert, describe, it } from "vitest";
import { parseAccept } from "./index.js";

describe("parseAccept(string)", function () {
  it("should parse a quality value and normalize the type", function () {
    assert.deepEqual(
      parseAccept("TEXT/HTML; Q=0.750; Charset=UTF-8, application/json"),
      [
        { type: "application/json", parameters: {}, quality: 1 },
        { type: "text/html", parameters: { charset: "UTF-8" }, quality: 0.75 },
      ],
    );
  });

  it("should parse quoted parameter values with commas and escapes", function () {
    const ranges = parseAccept(
      'text/plain; note="a,b;\\"c"; NOTE=other, image/png',
    );

    assert.strictEqual(ranges.length, 2);
    assert.deepEqual(ranges[0].parameters, { note: 'a,b;"c' });
    assert.strictEqual(ranges[1].type, "image/png");
  });

  it("should order by quality, then specificity, then parameter count", function () {
    assert.deepEqual(
      parseAccept(
        "*/*, text/*, image/png, text/plain, text/plain;level=1, application/json;q=0.9",
      ).map(
        (range) =>
          range.type +
          (range.parameters.level ? `;level=${range.parameters.level}` : ""),
      ),
      [
        "text/plain;level=1",
        "image/png",
        "text/plain",
        "text/*",
        "*/*",
        "application/json",
      ],
    );
  });

  it.each(["0", "0.", "0.001", "1", "1.000"])(
    "should accept a valid quality value: %s",
    function (q) {
      const ranges = parseAccept(`image/png;q=${q}, text/html`);

      assert.deepEqual(ranges.map((range) => range.type).sort(), [
        "image/png",
        "text/html",
      ]);

      const png = ranges.find((range) => range.type === "image/png");
      assert.deepEqual(png?.parameters, {});
      assert.strictEqual(png?.quality, Number(q));
    },
  );

  it.each(["", ".5", "-1", "1.001", "0.1234", "0.5x"])(
    "should drop only the range with an invalid quality value: %s",
    function (q) {
      assert.deepEqual(parseAccept(`image/png;q=${q}, text/html`), [
        { type: "text/html", parameters: {}, quality: 1 },
      ]);
    },
  );

  it("should keep the first quality value and drop it from parameters", function () {
    assert.deepEqual(parseAccept("image/png;q=0;Q=1, text/html"), [
      { type: "text/html", parameters: {}, quality: 1 },
      { type: "image/png", parameters: {}, quality: 0 },
    ]);
  });

  it("should skip malformed entries and wildcards", function () {
    assert.deepEqual(
      parseAccept(", bad, */json, text/pl*, text/plain; broken, ,"),
      [{ type: "text/plain", parameters: {}, quality: 1 }],
    );
  });

  it.each(["", "   ", ",,,", ", , ,"])(
    "should return an empty array for %q",
    function (header) {
      assert.deepEqual(parseAccept(header), []);
    },
  );

  it("should drop an unterminated quoted parameter value", function () {
    assert.deepEqual(parseAccept('image/png, text/plain;note="unfinished'), [
      { type: "image/png", parameters: {}, quality: 1 },
      { type: "text/plain", parameters: {}, quality: 1 },
    ]);
  });
});
