import { describe, it, assert } from "vitest";
import { parseAccept, negotiate } from "./index.js";

describe("parseAccept(string)", function () {
  it("should order ranges by quality", function () {
    const ranges = parseAccept("text/html;q=0.8, application/json");

    assert.deepEqual(ranges, [
      { type: "application/json", parameters: {}, q: 1 },
      { type: "text/html", parameters: {}, q: 0.8 },
    ]);

    for (const range of ranges) {
      assert.deepEqual(Object.keys(range).sort(), ["parameters", "q", "type"]);
    }
  });

  it("should order equal qualities by specificity, then parameters", function () {
    const ranges = parseAccept("*/*, text/*, text/plain, text/plain;level=1");

    assert.deepEqual(ranges, [
      { type: "text/plain", parameters: { level: "1" }, q: 1 },
      { type: "text/plain", parameters: {}, q: 1 },
      { type: "text/*", parameters: {}, q: 1 },
      { type: "*/*", parameters: {}, q: 1 },
    ]);
  });

  it("should preserve header order for tied exact types", function () {
    const ranges = parseAccept("application/json, text/html");

    assert.deepEqual(ranges, [
      { type: "application/json", parameters: {}, q: 1 },
      { type: "text/html", parameters: {}, q: 1 },
    ]);
  });

  it("should keep quoted commas inside parameter values", function () {
    const ranges = parseAccept('text/plain; foo="a,b", image/png');

    assert.equal(ranges.length, 2);
    assert.equal(ranges[0].type, "text/plain");
    assert.equal(ranges[0].parameters.foo, "a,b");
    assert.equal(ranges[1].type, "image/png");
    assert.deepEqual(ranges[1].parameters, {});
  });

  it.each(["1.5", "-1", "0.1234", "abc", ""])(
    "should skip only the entry with invalid q %j",
    function (value) {
      assert.deepEqual(parseAccept(`text/html;q=${value}, text/plain`), [
        { type: "text/plain", parameters: {}, q: 1 },
      ]);
    },
  );

  it.each([
    ["0", 0],
    ["0.", 0],
    ["0.001", 0.001],
    ["1.", 1],
    ["1.000", 1],
  ])("should parse q=%j as %d", function (value, expected) {
    assert.deepEqual(parseAccept(`text/html;q=${value}`), [
      { type: "text/html", parameters: {}, q: expected },
    ]);
  });

  it("should keep entries with q=0", function () {
    assert.deepEqual(parseAccept("text/html;q=0"), [
      { type: "text/html", parameters: {}, q: 0 },
    ]);
  });

  it("should use the first q parameter, any case, and remove it", function () {
    const ranges = parseAccept("text/html; Q=0.5;q=0");

    assert.deepEqual(ranges, [{ type: "text/html", parameters: {}, q: 0.5 }]);
    assert.equal(Object.keys(ranges[0].parameters).length, 0);
  });

  it("should skip invalid and empty entries", function () {
    assert.deepEqual(parseAccept("*/json,,text, ,text/plain,,"), [
      { type: "text/plain", parameters: {}, q: 1 },
    ]);
  });

  it("should keep a wildcard subtype whose type is not bare *", function () {
    // `*vendor/*` is a valid type/* range, while `*/json` is not a valid type.
    assert.deepEqual(parseAccept("*vendor/*, */json"), [
      { type: "*vendor/*", parameters: {}, q: 1 },
    ]);
    assert.deepEqual(parseAccept("*/json, *vendor/*, */*"), [
      { type: "*vendor/*", parameters: {}, q: 1 },
      { type: "*/*", parameters: {}, q: 1 },
    ]);
    assert.deepEqual(parseAccept("*/json"), []);
    assert.deepEqual(parseAccept("*/*"), [
      { type: "*/*", parameters: {}, q: 1 },
    ]);
  });

  it("should return empty array for empty input", function () {
    assert.deepEqual(parseAccept(""), []);
    assert.deepEqual(parseAccept(",,"), []);
  });

  it("should never throw for malformed input", function () {
    const inputs = [
      "",
      ",",
      ";",
      'text/plain; foo="bar',
      'text/plain; foo="bar\\',
      "\u0000",
      "text/\u0000html",
      "text/html; q=\u0000",
      'text/html; charset="\\',
      "\u0000,\u0000",
      "*",
      "*/*",
      "*/",
      "text/html;;;;;",
    ];

    for (const input of inputs) {
      assert.isArray(parseAccept(input));
    }
  });
});

describe("negotiate(string, array)", function () {
  it("should pick the highest quality offer", function () {
    assert.equal(
      negotiate("text/html;q=0.5, application/json", [
        "text/html",
        "application/json",
      ]),
      "application/json",
    );
  });

  it("should let an exact q=0 exclude a wildcard match", function () {
    assert.equal(
      negotiate("text/*;q=0.5, text/html;q=0", ["text/html", "text/plain"]),
      "text/plain",
    );

    assert.isUndefined(negotiate("text/*;q=0.5, text/html;q=0", ["text/html"]));
  });

  it("should treat missing or empty header as */*", function () {
    assert.equal(negotiate(undefined, ["a/b", "c/d"]), "a/b");
    assert.equal(negotiate("", ["a/b", "c/d"]), "a/b");
    assert.equal(negotiate("*/*", ["a/b", "c/d"]), "a/b");
  });

  it("should return undefined when nothing matches", function () {
    assert.isUndefined(negotiate("*/*", []));
    assert.isUndefined(negotiate("image/*", ["text/html"]));
  });

  it("should require range parameters to equal offer parameters", function () {
    assert.isUndefined(negotiate("text/html;level=1", ["text/html"]));
    assert.equal(
      negotiate("text/html;level=1", ["text/html;level=1"]),
      "text/html;level=1",
    );
  });

  it("should match parameter names case-insensitively and values exactly", function () {
    assert.isUndefined(
      negotiate("text/html;profile=A", ["text/html;PROFILE=a"]),
    );
    assert.equal(
      negotiate("text/html;profile=A", ["TEXT/HTML;PROFILE=A"]),
      "TEXT/HTML;PROFILE=A",
    );
  });

  it("should return the first offer on a tie", function () {
    assert.equal(negotiate("*/*", ["a/b", "c/d"]), "a/b");
  });

  it("should rank a wildcard subtype above */* for the same offer", function () {
    assert.equal(
      negotiate("*/*;q=0.1, text/*;q=0.9", ["text/plain"]),
      "text/plain",
    );
    assert.isUndefined(negotiate("*/*;q=0.9, text/*;q=0", ["text/plain"]));
  });

  it("should never throw for malformed input", function () {
    const headers = [
      undefined,
      "",
      ",",
      'text/plain; foo="bar',
      "\u0000",
      "text/html; q=",
    ];
    const offers = [
      [],
      [""],
      ["text/\u0000"],
      ['text/html;foo="bar'],
      ["\u0000/b"],
      ["text/html;level=1"],
    ];

    for (const header of headers) {
      for (const available of offers) {
        const result = negotiate(header, available);
        assert.isTrue(result === undefined || typeof result === "string");
      }
    }
  });
});
