// Highlight grammar for Ply v3. The Ply compiler accepts or rejects programs.
// Whitespace and newlines are free everywhere. `'` and `''` comment to the end
// of the line everywhere outside string literals. Top-level directives start
// with `.` (private: `.def`, `.data`, ...) or `..` (public: `..def`, `..data`,
// `..opaque`, ...) and end with `;`. Symbols (`.name`,
// `.Type`) name methods, record fields, variable targets, renames, and module
// aliases. `()` groups schemes and type applications, `[]` is a quotation or
// match block, `{}` is a record literal or update, and `<>` is an array or test
// picture. `name>>` / `Ctor>>` read a field or unpack a constructor; `>>name`
// replaces a field; `>>` applies a `{}` record update.

const DEC = /[0-9](?:_?[0-9])*/;
const BIN = /0[bB][01](?:_?[01])*/;
const OCT = /0[oO][0-7](?:_?[0-7])*/;
const HEX = /0[xX][0-9a-fA-F](?:_?[0-9a-fA-F])*/;

module.exports = grammar({
  name: "ply",

  extras: ($) => [/\s/, $.doc_comment, $.comment],

  rules: {
    source_file: ($) => repeat($._item),

    // Round parentheses group schemes and type applications.
    group: ($) => seq("(", repeat($._item), ")"),

    // `[]` is a quotation or match block.
    quotation: ($) => seq("[", repeat($._item), "]"),

    // `{}` is a record literal or multi-field update.
    record: ($) => seq("{", repeat($._item), "}"),

    // `<>` is an array or test picture.
    array: ($) => seq("<", repeat($._item), ">"),

    // `Alias/name`, `Alias/Type`, and `Alias/Ctor>>`.
    qualified: ($) =>
      prec(
        2,
        seq(
          field("qualifier", $.type_identifier),
          token.immediate("/"),
          field("name", choice($.field, $.type_identifier, $.identifier)),
        ),
      ),

    _item: ($) =>
      choice(
        $.string,
        $.integer,
        $.number,
        $.directive,
        $.stack_tail,
        $.type_symbol,
        $.symbol,
        $.field,
        $.boolean,
        $.unit,
        $.qualified,
        $.type_identifier,
        $.operator,
        $.rune,
        $.identifier,
        $.group,
        $.quotation,
        $.record,
        $.array,
        ",",
        ".",
      ),

    // `''` is a doc comment; `'` is an ordinary line comment. Both run to `\n`.
    doc_comment: ($) => token(prec(2, seq("''", /[^\n]*/))),

    comment: ($) => token(prec(1, seq("'", /[^\n]*/))),

    string: ($) => token(seq('"', repeat(choice(/[^"\\]/, /\\./)), '"')),

    // Decimal or based (`0b`, `0o`, `0x`) literals with optional `_` separators.
    // `n` marks an `Int` literal (`1n`, `-0x10n`, `1_000n`).
    integer: ($) => token(prec(2, seq(optional("-"), choice(BIN, OCT, HEX, DEC), "n"))),

    number: ($) =>
      token(
        prec(
          1,
          seq(
            optional("-"),
            choice(
              BIN,
              OCT,
              HEX,
              seq(DEC, optional(seq(".", DEC)), optional(seq(/[eE]/, optional(/[+-]/), DEC))),
            ),
          ),
        ),
      ),

    // Ply v3 top-level and local directives.
    directive: ($) =>
      token(
        prec(
          2,
          choice(
            "..use",
            "..def",
            "..val",
            "..var",
            "..data",
            "..newtype",
            "..opaque",
            "..alias",
            "..class",
            "..foreign",
            ".use",
            ".def",
            ".val",
            ".var",
            ".run",
            ".data",
            ".newtype",
            ".alias",
            ".class",
            ".impl",
            ".foreign",
            ".test",
            ".example",
            ".language",
          ),
        ),
      ),

    stack_tail: ($) => token(prec(2, /\.\.[a-z_][A-Za-z0-9_]*/)),

    // `.Maybe`, `.Ord`, `.M`, `.Alias/Type`
    type_symbol: ($) =>
      token(
        prec(
          2,
          choice(/\.[A-Z][A-Za-z0-9_]*\/[A-Z][A-Za-z0-9_]*/, /\.[A-Z][A-Za-z0-9_]*/),
        ),
      ),

    // `.inc`, `.counter`, `.lte`, `.name`, `.Alias/counter`
    symbol: ($) =>
      token(
        prec(
          2,
          choice(/\.[A-Z][A-Za-z0-9_]*\/[a-z_][A-Za-z0-9_]*/, /\.[a-z_][A-Za-z0-9_]*/),
        ),
      ),

    // `name>>` reads a field, `Ctor>>` unpacks a constructor, `>>name` replaces a field.
    field: ($) => token(prec(2, choice(/[A-Za-z_][A-Za-z0-9_]*>>/, />>[A-Za-z_][A-Za-z0-9_]*/))),

    boolean: ($) => token(prec(1, choice("true", "false"))),

    unit: ($) => token(prec(1, "unit")),

    type_identifier: ($) => token(/[A-Z][A-Za-z0-9_]*/),

    identifier: ($) => token(/[a-z_][A-Za-z0-9_]*/),

    operator: ($) => choice("--", "->", "=>", "..", "|"),

    rune: ($) => choice(";", "==", "=", ":", "*", ">>"),
  },
});
