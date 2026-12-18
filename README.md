# ShopEasy — GitUni Demo Project (HIDDEN-ISSUES)

**ShopEasy** is a feature-modular Next.js 15 + TypeScript + Supabase e-commerce demo repository built for [GitUni](https://github.com/) architecture analysis.

> **Intentional Demo Repository:** This codebase has clean folders and **zero classic layer-matrix violations**, yet intentionally embeds hidden architectural issues — cross-feature internal leaks (`F1`–`F5`), circular dependencies (`X1`, barrel cycle `X2`), a client component importing `server-only` code (`S1`), direct browser Supabase access (`B1`), a mixed-responsibility checkout handler (`H1`), unresolved/mismatched API calls (`A1`, `A2`), and dead files (`D1`, `D2`). Every intentional violation is marked with a `// DEMO-VIOLATION <ID>:` comment.

See [PROJECT_SPEC.md](./PROJECT_SPEC.md) for the complete architecture specification, file manifest, and expected GitUni diagnostics.
