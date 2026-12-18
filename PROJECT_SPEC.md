# Project 4 — ShopEasy (OUR CHOICE) · E-commerce · "Pretty folders, hidden problems"

> **Grade: HIDDEN-ISSUES** — a *feature-modular* shop with clean folders and **zero classic layer-matrix violations**, yet it contains **feature-boundary leaks, two circular dependencies (one through barrels), a client file importing `server-only` code, a client file calling Supabase directly, a mixed-responsibility handler, unresolved API calls and dead files.**
> Repo name: `gituni-demo-shop-easy-hidden` · Shared rules: [00_COMMON_BLUEPRINT.md](../00_COMMON_BLUEPRINT.md)

---

## 1. Why this project (our choice)

Projects 1–3 differ by *how many layer arrows are wrong*. Real teams often have the opposite problem: the layers look fine, but the **features** (catalog, cart, orders, payments) reach into each other's internals and form **loops**. This is the most common long-term decay in modular monoliths, and a "layers only" review misses it. ShopEasy lets us show recruiters that GitUni sees:

1. **Module / component diagram (DG-03):** red arrows *between features*.
2. **Circular dependency diagram (DG-10):** a 2-file loop and a barrel loop.
3. **Server/client boundary (DG-11):** red client files.
4. **Backend-as-a-Service misuse** (Supabase), a very popular modern stack.

**Story:** an online shop where **Customers** browse a **Catalog**, fill a **Cart**, place **Orders** and pay (**Payments**). Each feature has its own folder, public `index.ts`, components, hooks, services and repositories — exactly what the tutorials recommend. Then deadlines hit: Cart reads Catalog's repository directly, Orders reads Cart's repository, Payments and Orders call each other, and a client component talks to Supabase.

**Message:** "Good folders and good layers are necessary but **not sufficient**. Boundaries and cycles decide whether the system stays maintainable."

---

## 2. Tech & eligibility
Next.js 15 · TypeScript · **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) instead of Prisma · zod. **41 source files**, 100 % TypeScript.
Policy in `package.json`: `{"gituni":{"architecture":{"serverComponentData":"forbid","featureBoundaries":"strict"}}}` (strict ⇒ cross-feature findings are *certain*, not "estimated").
Schema evidence for the ER diagram: `supabase/migrations/001_shop.sql` (`products`, `cart_items`, `orders`, `order_items`).

---

## 3. Folder structure (DG-01) — looks perfect

```
shop-easy/
├─ package.json · tsconfig.json · next.config.ts · README.md
├─ supabase/migrations/001_shop.sql
└─ src/
   ├─ app/
   │  ├─ layout.tsx · page.tsx
   │  ├─ products/page.tsx · cart/page.tsx · checkout/page.tsx · orders/page.tsx
   │  └─ api/{products,cart,orders,orders/[id],checkout}/route.ts
   ├─ features/                                ← one folder per business feature
   │  ├─ catalog/   index.ts · types.ts
   │  │             components/{ProductGrid,ProductCard}.tsx
   │  │             hooks/{useProducts,useWishlist}.ts
   │  │             services/{catalogService,inventoryService}.ts
   │  │             repositories/productRepository.ts
   │  ├─ cart/      index.ts · types.ts · components/CartView.tsx · hooks/useCart.ts
   │  │             services/cartService.ts · repositories/cartRepository.ts
   │  ├─ orders/    index.ts · types.ts · components/OrderList.tsx · hooks/useOrders.ts
   │  │             services/orderService.ts · repositories/orderRepository.ts
   │  └─ payments/  index.ts · types.ts · components/PaymentForm.tsx · services/paymentService.ts
   ├─ lib/supabaseServer.ts                    ← imports "server-only"
   └─ shared/
      ├─ BaseRepository.ts
      ├─ types/common.ts
      └─ utils/{money,legacyPricing}.ts
```
**Folder message:** nothing wrong here — *that is the point*. The problem is invisible in the tree and only visible in the dependency graph.

---

## 4. File manifest

Legend: ⚠ = intentional issue (IDs in §10). Barrels (`index.ts`) contain **only** `export … from` lines for **services and types** (no components, so barrels never point "up" to presentation).

| # | Path | Role | Layer | Zone | Internal imports | Pkg |
|---|------|------|-------|------|------------------|-----|
| 1 | `src/app/layout.tsx` | layout | presentation | S | — | |
| 2 | `src/app/page.tsx` | page | presentation | S | `catalog/components/ProductGrid` | |
| 3 | `src/app/products/page.tsx` | page | presentation | S | `ProductGrid` | |
| 4 | `src/app/cart/page.tsx` | page | presentation | S | `cart/components/CartView` | |
| 5 | `src/app/checkout/page.tsx` | page | presentation | S | `CartView`, `payments/components/PaymentForm` *(composition page — allowed)* | |
| 6 | `src/app/orders/page.tsx` | page | presentation | S | `orders/components/OrderList` | |
| 7 | `src/app/api/products/route.ts` `GET` | route | api | S | `@/features/catalog` (barrel) | next/server |
| 8 | `src/app/api/cart/route.ts` `GET,POST` | route | api | S | `@/features/cart` (barrel) | next/server |
| 9 | `src/app/api/orders/route.ts` `GET,POST` | route | api | S | `@/features/orders` (barrel) | next/server |
| 10 | `src/app/api/orders/[id]/route.ts` `GET` | route | api | S | `@/features/orders` (barrel) | next/server |
| 11 | `src/app/api/checkout/route.ts` `POST` | route | api | S | `lib/supabaseServer` — **no feature/logic import**, cc ≥ 10 ⚠**H1** | zod, next/server |
| 12 | `catalog/index.ts` | barrel | logic | S | re-exports `catalogService`, `type Product` | |
| 13 | `catalog/types.ts` | types | shared | S/C | — | |
| 14 | `catalog/components/ProductGrid.tsx` | component | presentation | C | `ProductCard`, `catalog/hooks/useProducts` | |
| 15 | `catalog/components/ProductCard.tsx` | component | presentation | C | `catalog/types` *(type)*, `shared/utils/money` | |
| 16 | `catalog/hooks/useProducts.ts` | hook | state | C | `catalog/types` *(type)* — `fetch GET /api/products` | react |
| 17 | `catalog/hooks/useWishlist.ts` | hook | state | — | `catalog/types` *(type)* — **imported by nobody** ⚠**D1** | react |
| 18 | `catalog/services/catalogService.ts` | service | logic | S | `productRepository`, `catalog/types` | |
| 19 | `catalog/services/inventoryService.ts` | service | logic | S | `productRepository`, **`cart/services/cartService`** ⚠**F3** (cycle **X1**) | |
| 20 | `catalog/repositories/productRepository.ts` | repository | data | S | `shared/BaseRepository`, `lib/supabaseServer`, `catalog/types` | |
| 21 | `cart/index.ts` | barrel | logic | S | re-exports `cartService`, `type CartItem` | |
| 22 | `cart/types.ts` | types | shared | S/C | — | |
| 23 | `cart/components/CartView.tsx` | component | presentation | C | `cart/hooks/useCart`, `shared/utils/money`, **`lib/supabaseServer`** ⚠**S1** | |
| 24 | `cart/hooks/useCart.ts` | hook | state | C | `cart/types` *(type)* — `fetch GET/POST /api/cart`, `fetch("/api/cart/items")` ⚠**A1** | react |
| 25 | `cart/services/cartService.ts` | service | logic | S | `cartRepository`, **`catalog/repositories/productRepository`** ⚠**F1**, **`catalog/services/inventoryService`** ⚠**F2** (cycle **X1**), `cart/types` | |
| 26 | `cart/repositories/cartRepository.ts` | repository | data | S | `shared/BaseRepository`, `lib/supabaseServer`, `cart/types` | |
| 27 | `orders/index.ts` | barrel | logic | S | re-exports `orderService`, `getOrderTotal`, `createOrder`, `type Order` | |
| 28 | `orders/types.ts` | types | shared | S/C | — | |
| 29 | `orders/components/OrderList.tsx` | component | presentation | C | `orders/hooks/useOrders`, **`catalog/components/ProductCard`** ⚠**F5**; inline `createClient(...).from("orders")` ⚠**B1** | @supabase/supabase-js |
| 30 | `orders/hooks/useOrders.ts` | hook | state | C | `orders/types` *(type)* — `fetch GET /api/orders` ✅, `fetch PATCH /api/orders` ⚠**A2** | react |
| 31 | `orders/services/orderService.ts` | service | logic | S | `orderRepository`, **`cart/repositories/cartRepository`** ⚠**F4**, **`@/features/payments`** barrel (cycle **X2**), `orders/types` | |
| 32 | `orders/repositories/orderRepository.ts` | repository | data | S | `shared/BaseRepository`, `lib/supabaseServer`, `orders/types` | |
| 33 | `payments/index.ts` | barrel | logic | S | re-exports `paymentService`, `chargeOrder`, `type PaymentGateway` | |
| 34 | `payments/types.ts` | types | shared | S/C | — (`interface PaymentGateway`) | |
| 35 | `payments/components/PaymentForm.tsx` | component | presentation | C | `payments/types` *(type)*, `shared/utils/money` — `fetch POST /api/checkout` ✅ | |
| 36 | `payments/services/paymentService.ts` | service | logic | S | `payments/types` *(implements)*, **`@/features/orders`** barrel (cycle **X2**) — classes `CardGateway`, `WalletGateway` | |
| 37 | `src/lib/supabaseServer.ts` | db client | data | S | — (`import "server-only"`, `createServerClient`) | @supabase/ssr |
| 38 | `src/shared/BaseRepository.ts` | repository | data | S | `shared/types/common` *(type)* | |
| 39 | `src/shared/types/common.ts` | types | shared | S/C | — | |
| 40 | `src/shared/utils/money.ts` | util | shared | S/C | — | |
| 41 | `src/shared/utils/legacyPricing.ts` | util | shared | — | — **imported by nobody** ⚠**D2** | |

*(Paths 12–36 are under `src/features/…`; the prefix is shortened for readability.)*

**Layer totals (expected):** presentation 11 · state 4 · api 5 · logic 9 (5 services + 4 barrels) · data 5 · shared 7 = **41**. **Layer-matrix violations: 0.**

---

## 5. System architecture diagram — modules and their *intended* vs *actual* links

```mermaid
flowchart LR
  subgraph APP[app/ pages + api routes]
    PG[Pages] --> RT[API routes]
  end
  subgraph CAT[features/catalog]
    CP[ProductGrid/Card] --> CH[useProducts] --> CS[catalogService] --> CR[productRepository]
    INV[inventoryService]
  end
  subgraph CRT[features/cart]
    CV[CartView] --> CAH[useCart] --> CAS[cartService] --> CAR[cartRepository]
  end
  subgraph ORD[features/orders]
    OL[OrderList] --> OH[useOrders] --> OS[orderService] --> OR[orderRepository]
  end
  subgraph PAY[features/payments]
    PF[PaymentForm] --> PS[paymentService]
  end
  SB[(Supabase)]
  CR & CAR & OR --> SB
  RT --> CS & CAS & OS
  PG --> CP & CV & OL & PF
  %% leaks
  CAS -. "F1 internals" .-> CR
  CAS <-. "F2/F3 + cycle X1" .-> INV
  OS -. "F4 internals" .-> CAR
  OL -. "F5 internals" .-> CP
  OS <-. "cycle X2 via barrels" .-> PS
  CV -. "S1 server-only" .-> SB
  OL -. "B1 direct SDK" .-> SB
```

## 6. Layered architecture diagram (DG-09) — layers are **clean**

```mermaid
flowchart TB
  subgraph PRES[PRESENTATION · 11]
    a1[pages / layout / 5 components]
  end
  subgraph STATE[STATE · 4]
    a2[useProducts · useWishlist · useCart · useOrders]
  end
  subgraph API[API · 5]
    a3[5 route.ts]
  end
  subgraph LOGIC[LOGIC · 9]
    a4[5 services + 4 barrels]
  end
  subgraph DATA[DATA · 5]
    a5[3 repositories + BaseRepository + supabaseServer]
  end
  subgraph SHARED[SHARED · 7]
    a6[types · money · legacyPricing]
  end
  a1 --> a2 -- "fetch" --> a3 --> a4 --> a5
  a1 -.-> a6
  a4 -.-> a6
```
Expected: **no red edges in DG-09** — except the *content* findings S1 and B1 shown as red client files. This is the lesson: **DG-09 looks green, DG-03/DG-10 are red.**

---

## 7. API & data flow (DG-12)

| URL | Route exports | Callers | Result |
|---|---|---|---|
| `/api/products` | GET | `useProducts` GET | ✅ |
| `/api/cart` | GET, POST | `useCart` GET, POST | ✅ |
| `/api/cart/items` | *(missing)* | `useCart` | ❌ **Unresolved** A1 |
| `/api/orders` | GET, POST | `useOrders` GET ✅; `useOrders` **PATCH ❌ A2** | ✅ + method mismatch |
| `/api/orders/[id]` | GET | *(nobody)* | orphan route |
| `/api/checkout` | POST | `PaymentForm` POST | ✅ — but handler is **mixed** (H1) |

**Healthy chains:**
`ProductGrid → useProducts → /api/products → catalogService → productRepository → db:products`
`CartView → useCart → /api/cart → cartService → cartRepository → db:cart_items`
`OrderList (via useOrders) → /api/orders → orderService → orderRepository → db:orders`

**Problem chains:**
* `PaymentForm → /api/checkout → (Supabase directly)` — no service layer (H1).
* `OrderList ─ Supabase SDK ─→ db:orders` — client bypasses the whole flow (B1).
* `cartService → productRepository` and `orderService → cartRepository` — a feature reading **another feature's data layer** (F1, F4).

```mermaid
sequenceDiagram
  participant PF as PaymentForm (client)
  participant CO as /api/checkout route.ts
  participant SB as Supabase
  PF->>CO: fetch("/api/checkout", POST)
  CO->>CO: zod.parse + compute totals + business rules (cc ≥ 10)
  CO->>SB: supabaseServer.from("orders").insert(...)
  Note over CO,SB: no service / no repository → MIXED_HANDLER (H1)
```

---

## 8. Class diagram (DG-06) and ER (DG-08)

```mermaid
classDiagram
  class BaseRepository~T~ { <<abstract>> #table: string +findAll() +findById(id) +insert(data) }
  class ProductRepository { +findInStock() }
  class CartRepository { +findByUser(id) }
  class OrderRepository { +findByUser(id) }
  class PaymentGateway { <<interface>> +charge(amount) Promise~boolean~ }
  class CardGateway { +charge(amount) }
  class WalletGateway { +charge(amount) }
  BaseRepository <|-- ProductRepository
  BaseRepository <|-- CartRepository
  BaseRepository <|-- OrderRepository
  PaymentGateway <|.. CardGateway
  PaymentGateway <|.. WalletGateway
```
GitUni DG-06 should draw **two groups**: `BaseRepository` (4 classes) and `PaymentGateway` (3 classes). Message: "the *class* design is good (reuse via base class and interface) — the problems are *between modules*."
**ER (`001_shop.sql`):** `products 1—N order_items N—1 orders`, `products 1—N cart_items`.

---

## 9. Entry-point ("root") check

| Entry | Expected | Actual | Status |
|---|---|---|---|
| `layout.tsx`, `page.tsx` files | components only | components only | ✅ |
| `checkout/page.tsx` | composes `CartView` + `PaymentForm` | same | ✅ (allowed: pages are composition roots) |
| `api/products|cart|orders/route.ts` | import the **feature barrel** only | barrel only | ✅ |
| `api/checkout/route.ts` | feature barrel | direct Supabase + zod + rules | ❌ **H1 root violation** |
| `middleware.ts` | none | none | ✅ |
| Folder root | balanced | no folder > 25 % | ✅ |

---

## 10. Issue catalogue

| ID | Where | GitUni signal | Sev | Say this |
|---|---|---|---|---|
| **F1** | `cartService` → `catalog/repositories/productRepository` | `FEATURE_INTERNALS` | medium | Cart reached into Catalog's private data layer instead of its public `index.ts` |
| **F2** | `cartService` → `catalog/services/inventoryService` | `FEATURE_INTERNALS` | medium | same, service-to-service |
| **F3** | `inventoryService` → `cart/services/cartService` | `FEATURE_INTERNALS` | medium | …and Catalog reaches back into Cart |
| **F4** | `orderService` → `cart/repositories/cartRepository` | `FEATURE_INTERNALS` | medium | Orders reads Cart's table directly |
| **F5** | `OrderList` → `catalog/components/ProductCard` | `FEATURE_INTERNALS` | medium | UI re-use across features without a shared component |
| **X1** | `cartService ⇄ inventoryService` | `AR-CYCLE` (size 2, medium) | medium | Two features depend on each other in a loop |
| **X2** | `orderService → payments/index → paymentService → orders/index → orderService` | `AR-CYCLE` (size 4) + `AR-BARREL-CYCLE` | medium | Even the "public API" files form a loop: using a barrel does not break a cycle |
| **S1** | `CartView` (client) → `lib/supabaseServer` (`server-only`) | `CLIENT_SERVER_ONLY` | **high** | A browser component imports code that must only run on the server |
| **B1** | `OrderList` (client) inline Supabase chain | `CLIENT_BAAS_ACCESS` | **high** | The browser queries the database directly, skipping API and rules |
| **H1** | `api/checkout/route.ts` | `MIXED_HANDLER` *(estimated)* | medium | validation + DB + business rules in one handler, no service |
| **A1** | `useCart` → `/api/cart/items` | Unresolved | info | endpoint does not exist |
| **A2** | `useOrders` PATCH `/api/orders` | method mismatch | warning | route exports GET, POST only |
| **D1** | `useWishlist.ts` | `AR-DEAD-FILE` | low | unused hook |
| **D2** | `legacyPricing.ts` | `AR-DEAD-FILE` | low | unused util |

### Generation recipes
* **F1–F5:** use the **deep path** (`@/features/catalog/repositories/productRepository`, not `@/features/catalog`). Call the imported function at least once.
* **X1:** `cartService` imports `{ inventoryService }`; `inventoryService` imports `{ cartService }` — both used inside methods (not `import type`).
* **X2:** `orderService`: `import { chargeOrder } from "@/features/payments";` · `paymentService`: `import { getOrderTotal } from "@/features/orders";`. Both barrels are *pure re-export* files (≥ 50 % `export … from` lines; here 100 %).
* **S1:** `CartView` (`"use client"`): `import { supabaseServer } from "@/lib/supabaseServer"; const isConfigured = Boolean(supabaseServer);` — **do not call** `.from()` (that would add a critical `CLIENT_DB_ACCESS`).
* **B1:** `import { createClient } from "@supabase/supabase-js";` and **chained** `createClient(url, key).from("orders").select("*")`.
* **H1:** `zod` schema + `supabaseServer.from("orders").insert(...)` + ≥ 10 branches; import **no** feature module.
* **Barrels:** only `export { a } from "./x"` / `export type { T } from "./y"` lines.
* **supabaseServer.ts:** `import "server-only"; export const supabaseServer = createServerClient(url, key, { cookies: { getAll: () => [], setAll: () => {} } });`
* **Repositories:** `supabaseServer.from("products").select("*")` style (root identifier = imported binding).

---

## 11. Expected GitUni results

| Metric | Expected |
|---|---|
| Source files | 41 |
| **Layer-matrix violations** | **0** |
| Content violations | **CLIENT_SERVER_ONLY 1 (high)** · **CLIENT_BAAS_ACCESS 1 (high)** · **MIXED_HANDLER 1 (medium)** · CLIENT_DB 0 · PRES_DB 0 |
| **FEATURE_INTERNALS** | **5** (medium, *not* estimated because `strict`) |
| Violations total | **8** → high 2 · medium 6 · critical 0 · low 0 |
| Cycles | **2** (size 2; size 4 with barrels) · `AR-BARREL-CYCLE` **1** |
| Dead files | **2** |
| God modules | 0 |
| API: resolved / unresolved | 4 routes resolved / **1 unresolved** · method mismatch **1** · orphan route 1 |
| Cross-feature ratio | high (`AR-CROSS-FEATURE-HEAVY` possible if > 30 % of edges cross features) |
| DG-06 | available (2 groups) · DG-08 ER available (4 tables) |
| Indicative quality band | **C** |

## 12. Build constraints
* 41 files exactly; keep all files ≤ 140 LOC; no `any`.
* Zero violations of the layer matrix — verify with the dependency table: **every** non-listed cross-layer import is forbidden.
* Do **not** add `featurePublicPaths` or `compositionRoots` to the policy (we want the leaks visible).
* Cross-feature **logic/data** access must go through the feature barrel (`@/features/<name>`) except where the manifest marks ⚠ (deep import = intentional leak). Pages (`src/app/**`) are composition roots and may import UI components by direct path because barrels deliberately export no components.
