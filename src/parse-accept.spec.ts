import { assert, describe, it } from "vitest";
import { parseAccept, type MediaRange } from "./index.js";

describe("parseAccept(header)", function () {
  it("should return an empty list for empty input", function () {
    assert.deepEqual(parseAccept(""), []);
  });

  it("should return an empty list for whitespace-only input", function () {
    assert.deepEqual(parseAccept("   \t "), []);
  });

  it("should return an empty list for a list of empty members", function () {
    assert.deepEqual(parseAccept(", , ,"), []);
    assert.deepEqual(parseAccept("text/html,,,"), [
      { type: "text/html", parameters: {}, quality: 1 },
    ]);
  });

  it("should parse the README example", function () {
    const ranges = parseAccept(
      "text/*;q=0.8, APPLICATION/JSON;Q=1;Charset=UTF-8",
    );

    assert.deepEqual(ranges, [
      {
        type: "application/json",
        parameters: { charset: "UTF-8" },
        quality: 1,
      },
      { type: "text/*", parameters: {}, quality: 0.8 },
    ]);
  });

  it("should preserve quoted commas as a single parameter value", function () {
    const ranges = parseAccept('text/plain;profile="a,b;c", image/png');

    assert.strictEqual(ranges.length, 2);
    assert.deepEqual(ranges, [
      {
        type: "text/plain",
        parameters: { profile: "a,b;c" },
        quality: 1,
      },
      { type: "image/png", parameters: {}, quality: 1 },
    ]);
  });

  it("should keep zero-quality ranges, ordered last", function () {
    const ranges = parseAccept("text/html;q=0, */*;q=0.125, image/png");

    assert.deepEqual(ranges, [
      { type: "image/png", parameters: {}, quality: 1 },
      { type: "*/*", parameters: {}, quality: 0.125 },
      { type: "text/html", parameters: {}, quality: 0 },
    ]);
  });

  it("should order ties by specificity then parameter count", function () {
    const ranges = parseAccept(
      "*/*, text/*, image/png, text/plain, text/plain;level=1",
    );

    assert.deepEqual(
      ranges.map((range) => range.type),
      ["text/plain", "image/png", "text/plain", "text/*", "*/*"],
    );
    assert.deepEqual(ranges[0].parameters, { level: "1" });
    assert.deepEqual(ranges[2].parameters, {});
  });

  it.each([
    "invalid",
    "*/json",
    "text/plain;q=",
    "text/plain;q=0.5x",
    "text/plain;q=1.1",
    "text/plain;q=0.1234",
  ])("should skip malformed entry %j", function (entry) {
    const ranges = parseAccept(`text/html, ${entry}, image/png`);

    assert.deepEqual(
      ranges.map((range) => range.type),
      ["text/html", "image/png"],
    );
  });

  it("should drop only the range with an invalid weight", function () {
    assert.deepEqual(parseAccept("text/plain;q=2, image/png"), [
      { type: "image/png", parameters: {}, quality: 1 },
    ]);
    assert.deepEqual(parseAccept("text/plain;q=abc"), []);
  });

  it("should accept a quoted weight", function () {
    assert.deepEqual(parseAccept('text/plain;q="0.4"'), [
      { type: "text/plain", parameters: {}, quality: 0.4 },
    ]);
  });

  it("should keep duplicate ranges and ignore later weights", function () {
    const ranges = parseAccept('text/plain;q="0.4";Q=0.9, text/plain;broken');

    assert.deepEqual(ranges, [
      { type: "text/plain", parameters: {}, quality: 1 },
      { type: "text/plain", parameters: {}, quality: 0.4 },
    ]);
  });

  it("should consume an unterminated quoted value to the end", function () {
    const ranges = parseAccept(
      'image/png, text/plain;profile="unfinished,image/jpeg',
    );

    assert.strictEqual(ranges.length, 2);
    assert.deepEqual(ranges, [
      { type: "image/png", parameters: {}, quality: 1 },
      { type: "text/plain", parameters: {}, quality: 1 },
    ]);
  });

  it("should return MediaRange objects", function () {
    const ranges: MediaRange[] = parseAccept("text/html; charset=utf-8");

    assert.deepEqual(ranges, [
      { type: "text/html", parameters: { charset: "utf-8" }, quality: 1 },
    ]);
  });
});
