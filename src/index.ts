/*!
 * content-type
 * Copyright(c) 2015 Douglas Christopher Wilson
 * MIT Licensed
 */

const SP = 32; // " "
const HTAB = 9; // "\t"
const SEMI = 59; // ";"
const EQ = 61; // "="
const DQUOTE = 34; // '"'
const BSLASH = 92; // "\\"
const COMMA = 44; // ","

const LOWER_CASE = 1;
const OWS = 2;
const SEMI_FLAG = 4;
const COMMA_FLAG = 8;
const TOKEN_FLAG = 16;
const NON_ASCII = 0xff00;
const CASE_FLAGS = LOWER_CASE | NON_ASCII;

/**
 * Character flags used to normalize HTTP field values while scanning.
 * Out-of-range reads intentionally coerce to zero in bitwise expressions.
 */
const CHAR_MAP = new Uint8Array(0x100);

CHAR_MAP[HTAB] |= OWS;
CHAR_MAP[SP] |= OWS;
CHAR_MAP[SEMI] |= SEMI_FLAG;
CHAR_MAP[COMMA] |= COMMA_FLAG;
for (let code = 0x80 /* non-ASCII */; code <= 0xff; code++) {
  CHAR_MAP[code] |= LOWER_CASE;
}

for (const char of "!#$%&'*+-.^_`|~") {
  CHAR_MAP[char.charCodeAt(0)] |= TOKEN_FLAG;
}
for (let code = 0x30 /* 0 */; code <= 0x39 /* 9 */; code++) {
  CHAR_MAP[code] |= TOKEN_FLAG;
}
for (let code = 0x41 /* A */; code <= 0x5a /* Z */; code++) {
  CHAR_MAP[code] |= LOWER_CASE | TOKEN_FLAG;
}
for (let code = 0x61 /* a */; code <= 0x7a /* z */; code++) {
  CHAR_MAP[code] |= TOKEN_FLAG;
}

/**
 * Null object perf optimization. Faster than `Object.create(null)` and `{ __proto__: null }`.
 */
const NullObject = /* @__PURE__ */ (() => {
  const C = function () {};
  C.prototype = Object.create(null);
  return C;
})() as unknown as { new (): any };

/**
 * The content type object contains a type string and optional parameters.
 */
export interface ContentType {
  type: string;
  index: number;
  parameters: Record<string, string>;
}

/**
 * Validate a type string against RFC 9110.
 */
export function isTypeValid(
  type: string,
  start = 0,
  end = type.length,
): boolean {
  let hasSlash = false;

  for (let index = start; index < end; index++) {
    const code = type.charCodeAt(index);

    if (code === 47 /* / */) {
      if (hasSlash || index === start || index >= end - 1) return false;
      hasSlash = true;
    } else if (!isTokenCode(code)) {
      return false;
    }
  }

  return hasSlash;
}

/**
 * Validate a token against RFC 9110.
 */
export function isTokenValid(
  token: string,
  start = 0,
  end = token.length,
): boolean {
  if (start >= end) return false;

  for (let index = start; index < end; index++) {
    if (!isTokenCode(token.charCodeAt(index))) return false;
  }

  return true;
}

/**
 * Check whether a character code belongs to the token production in RFC 9110.
 */
function isTokenCode(code: number): boolean {
  return (CHAR_MAP[code] & TOKEN_FLAG) !== 0;
}

/**
 * Serialize a parameter value.
 */
function parameterValue(str: string): string {
  const len = str.length;
  if (len === 0) return '""';

  let index = 0;
  while (index < len && isTokenCode(str.charCodeAt(index))) index++;
  if (index === len) return str;

  let result = '"';
  let start = 0;

  while (index < len) {
    const code = str.charCodeAt(index);

    if (code !== HTAB && (code < SP || code === 127 || code > 255)) {
      throw new TypeError(`Invalid parameter value: ${str}`);
    }

    if (code === 34 /* " */ || code === 92 /* \\ */) {
      result += `${str.slice(start, index)}\\`;
      start = index;
    }

    index++;
  }

  return `${result}${str.slice(start)}"`;
}

/**
 * Format an object into a `Content-Type` header.
 */
export function format(obj: Partial<ContentType>): string {
  const { type, parameters } = obj;

  if (!type || !isTypeValid(type)) {
    throw new TypeError(`Invalid type: ${type}`);
  }

  let result = type;

  if (parameters) {
    for (const param of Object.keys(parameters)) {
      if (!isTokenValid(param)) {
        throw new TypeError(`Invalid parameter name: ${param}`);
      }

      let value = parameters[param];

      // Normalize the charset label so equivalent spellings serialize
      // identically. Values that need quoting keep their original spelling.
      if (
        param.length === 7 &&
        param.toLowerCase() === "charset" &&
        isTokenValid(value)
      ) {
        value = value.toLowerCase();
        if (value === "utf8") value = "utf-8";
      }

      result += `; ${param}=${parameterValue(value)}`;
    }
  }

  return result;
}

/**
 * Options for parsing a `Content-Type` header.
 */
export interface ParseOptions {
  /**
   * Whether to parse parameters after the media type. Set to `false` to exit
   * early on the first semicolon, returning only the type.
   *
   * @default true
   */
  parameters?: boolean;
  /**
   * Exits early on a comma, returning the first value and parameters.
   * This is useful for parsing `Accept` headers.
   *
   * @default false
   */
  comma?: boolean;
  /**
   * The index to start parsing from.
   *
   * @default 0
   */
  start?: number;
}

/**
 * Parse a `Content-Type` header.
 */
export function parse(header: string, options?: ParseOptions): ContentType {
  const stopFlags = SEMI_FLAG | (options?.comma === true ? COMMA_FLAG : 0);
  const len = header.length;
  let valueStart = options?.start ?? 0;
  while ((CHAR_MAP[header.charCodeAt(valueStart)] & OWS) !== 0) {
    valueStart++;
  }

  let index = valueStart;
  let typeFlags = 0;
  let whitespace = -1;
  let stop = options?.parameters === false ? COMMA_FLAG : 0;
  while (index < len) {
    const code = header.charCodeAt(index);
    const flags = CHAR_MAP[code];
    if ((flags & stopFlags) !== 0) {
      stop |= flags & COMMA_FLAG;
      break;
    }

    if ((flags & OWS) !== 0) {
      if (whitespace === -1) whitespace = index;
    } else {
      whitespace = -1;
    }

    typeFlags |= (code & NON_ASCII) | flags;
    index++;
  }
  const valueEnd = whitespace === -1 ? index : whitespace;
  const value = header.slice(valueStart, valueEnd);
  const type = (typeFlags & CASE_FLAGS) === 0 ? value : value.toLowerCase();

  if (index === len || stop !== 0) {
    return { type, index, parameters: new NullObject() };
  }

  return parseParameters(header, type, index, len, stopFlags);
}

/**
 * Parses the parameters of a `Content-Type` header starting at the given index.
 */
function parseParameters(
  header: string,
  type: string,
  index: number,
  len: number,
  stopFlags: number,
): ContentType {
  const parameters: Record<string, string> = new NullObject();

  parameter: while (index < len) {
    index++; // Skip over ;
    while ((CHAR_MAP[header.charCodeAt(index)] & OWS) !== 0) {
      index++;
    }

    const keyStart = index;
    let keyFlags = 0;
    let keyWhitespace = -1;

    while (index < len) {
      const code = header.charCodeAt(index);
      const flags = CHAR_MAP[code];
      if ((flags & stopFlags) !== 0) {
        if ((flags & COMMA_FLAG) !== 0) break parameter;
        continue parameter;
      }

      if (code === EQ) {
        const keyEnd = keyWhitespace === -1 ? index : keyWhitespace;
        const value = header.slice(keyStart, keyEnd);
        const key = (keyFlags & CASE_FLAGS) === 0 ? value : value.toLowerCase();

        index++;
        while ((CHAR_MAP[header.charCodeAt(index)] & OWS) !== 0) {
          index++;
        }

        if (index < len && header.charCodeAt(index) === DQUOTE) {
          const quotedStart = ++index;
          let escaped = false;

          while (index < len) {
            const code = header.charCodeAt(index);
            if (code === DQUOTE) {
              if (parameters[key] === undefined) {
                parameters[key] = escaped
                  ? unescapeQuotedPairs(header, quotedStart, index)
                  : header.slice(quotedStart, index);
              }

              index++;
              let stop = 0;

              // Discard characters between quote and delimiter.
              while (index < len) {
                const code = header.charCodeAt(index);
                const flags = CHAR_MAP[code];
                if ((flags & stopFlags) !== 0) {
                  stop = flags & COMMA_FLAG;
                  break;
                }
                index++;
              }

              if (stop !== 0) break parameter;
              continue parameter;
            }

            if (code === BSLASH && index + 1 < len) {
              escaped = true;
              index += 2;
              continue;
            }

            index++;
          }

          continue parameter;
        }

        const valueStart = index;
        let stop = 0;
        let valueWhitespace = -1;
        while (index < len) {
          const code = header.charCodeAt(index);
          const flags = CHAR_MAP[code];
          if ((flags & stopFlags) !== 0) {
            stop = flags & COMMA_FLAG;
            break;
          }

          if ((flags & OWS) !== 0) {
            if (valueWhitespace === -1) valueWhitespace = index;
          } else {
            valueWhitespace = -1;
          }

          index++;
        }

        if (parameters[key] === undefined) {
          const valueEnd = valueWhitespace === -1 ? index : valueWhitespace;
          parameters[key] = header.slice(valueStart, valueEnd);
        }

        if (stop !== 0) break parameter;
        continue parameter;
      }

      if ((flags & OWS) !== 0) {
        if (keyWhitespace === -1) keyWhitespace = index;
      } else {
        keyWhitespace = -1;
      }

      keyFlags |= (code & NON_ASCII) | flags;
      index++;
    }
  }

  return { type, index, parameters };
}

/**
 * Remove backslashes from quoted pairs in a known-terminated quoted string body.
 */
function unescapeQuotedPairs(str: string, start: number, end: number): string {
  let result = "";

  for (let index = start; index < end; index++) {
    if (str.charCodeAt(index) === BSLASH) {
      result += str.slice(start, index);
      start = ++index;
    }
  }

  return result + str.slice(start, end);
}

/**
 * A parsed media range from an `Accept` header.
 */
export interface MediaRange {
  type: string;
  parameters: Record<string, string>;
  q: number;
}

/**
 * Parse a decimal quality value, returning -1 when it is not a valid `q`.
 */
function parseQuality(value: string): number {
  const len = value.length;
  if (len === 0 || len > 5) return -1;

  const first = value.charCodeAt(0);
  if (first !== 48 && first !== 49) return -1;
  if (len === 1) return first - 48;
  if (value.charCodeAt(1) !== 46) return -1;

  let digits = 0;
  for (let index = 2; index < len; index++) {
    const code = value.charCodeAt(index);
    if (code < 48 || code > 57) return -1;
    digits = digits * 10 + (code - 48);
  }

  const q = first - 48 + digits / 10 ** (len - 2);
  return q > 1 ? -1 : q;
}

/**
 * Rank an accepted type: 2 for an exact type, 1 for a wildcard subtype,
 * 0 for the full wildcard.
 */
function specificity(type: string): number {
  if (type === "*/*") return 0;
  return type.endsWith("/*") ? 1 : 2;
}

/**
 * Parse an `Accept` header into media ranges in preference order.
 */
export function parseAccept(header: string): MediaRange[] {
  const ranges: MediaRange[] = [];
  const len = header.length;
  let start = 0;

  while (start < len) {
    const parsed = parse(header, { comma: true, start });
    start = parsed.index + 1;

    const type = parsed.type;
    if (!isTypeValid(type)) continue;
    // `*/*` and `*vendor/*` are valid, but `*/subtype` (a bare `*` type) is not.
    if (type.startsWith("*/") && type !== "*/*") continue;

    const parameters = parsed.parameters;
    let q = 1;

    if (parameters.q !== undefined) {
      q = parseQuality(parameters.q);
      delete parameters.q;
      if (q < 0) continue;
    }

    ranges.push({ type: type, parameters: parameters, q: q });
  }

  ranges.sort(function (a, b) {
    if (a.q !== b.q) return b.q - a.q;

    const rank = specificity(b.type) - specificity(a.type);
    if (rank !== 0) return rank;

    return Object.keys(b.parameters).length - Object.keys(a.parameters).length;
  });

  return ranges;
}

/**
 * Select the best matching type from a list of available types.
 */
export function negotiate(
  header: string | undefined,
  available: string[],
): string | undefined {
  const ranges = parseAccept(header || "*/*");
  let best: string | undefined;
  let bestQuality = 0;

  for (const offer of available) {
    const parsed = parse(offer);
    const type = parsed.type;
    const slash = type.indexOf("/");
    if (slash < 1 || !isTypeValid(type)) continue;

    const wildcard = type.slice(0, slash) + "/*";
    const parameters = parsed.parameters;
    let quality = 0;
    let rank = -1;

    for (const range of ranges) {
      if (
        range.type !== type &&
        range.type !== wildcard &&
        range.type !== "*/*"
      ) {
        continue;
      }

      const rangeRank = specificity(range.type);
      if (rangeRank <= rank) continue;

      let matched = true;
      for (const key in range.parameters) {
        if (range.parameters[key] !== parameters[key]) {
          matched = false;
          break;
        }
      }

      if (matched) {
        rank = rangeRank;
        quality = range.q;
      }
    }

    if (quality > bestQuality) {
      bestQuality = quality;
      best = offer;
    }
  }

  return best;
}
