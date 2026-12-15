---
"vscode-apollo": patch
---

- Fix GraphQL highlighting for whitespace before colons, compact and multiline defaults, and escaped or unfinished strings.
- Highlight all forms of `extend` and preserve the next definition after an extension without a body.
- Recognize union members across directives, leading pipes, comments and line breaks.
- Give integers a separate TextMate scope from floats.
