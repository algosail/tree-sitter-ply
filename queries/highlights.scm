; Scan order when reading Ply v2. Loud marks are rare boundaries.
; Quotation brackets [] are the code/value boundary.
; -- -> => .. and | shape a scheme, a match arm, a constraint, or variants.
; Runes (@ ~ ; == - * & # :: ** : = ?) mark declarations, variables, and checks.
; Symbols (.name, .Type) name declarations, methods, fields, variables, and aliases.
; Parentheses, array angles, qualifier colons, commas, and dots stay quiet.

(doc_comment) @comment.doc
(comment) @comment
(string) @string
(number) @number
(integer) @number
(boolean) @boolean
(unit) @constant.builtin
(keyword) @keyword
(type_identifier) @type
(type_symbol) @type
(symbol) @function
(stack_tail) @variable.special
(field) @property
(operator) @operator
(rune) @keyword
(identifier) @variable

[
  "["
  "]"
] @punctuation.special

[
  "("
  ")"
  "<"
  ">"
  ","
  "."
] @punctuation

(qualified ":" @punctuation)
