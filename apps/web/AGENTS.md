<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project conventions

- **Handler props last:** In JSX, place handler props (`onClick`, `onChange`, `onValueChange`, etc.) after all other props.
- **Conditional/merged classes:** Always use the `cn()` helper from `src/lib/cn.ts` (`twMerge(clsx(...))`) for conditional classes and for merging an optional `className` prop with a component's base classes — never template literals like `` `${className ?? ""}` ``.
