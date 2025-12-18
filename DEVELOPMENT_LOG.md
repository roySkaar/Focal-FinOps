# Focal Development Log

## Project Overview
**Goal:** Build a local-first cloud billing analysis tool (VLC for Cloud Billing)
**Tech Stack:** Next.js 16 + TypeScript + DuckDB WASM + Tremor + Tailwind

---

## Phase 1: Project Initialization ✅

### 1.1 Setup
- ✅ Created Next.js app with TypeScript, Tailwind, ESLint
- ✅ Installed dependencies:
  - `@duckdb/duckdb-wasm`
  - `apache-arrow`
  - `@duckdb/react-duckdb`
  - `@tremor/react`
  - `@heroicons/react`

### 1.2 Configuration
- ✅ **File:** `next.config.ts`
  - Added Turbopack config (empty object to silence warnings)
  - Added webpack fallback for `fs: false`
  - Set body size limit to 100MB for large FOCUS files

### 1.3 Architecture
- ✅ Created folder structure:
  ```
  /app
    /components       # UI Components
    /engine          # DuckDB logic
      /hooks         # React hooks
      /workers       # Future Web Workers
    /lib             # Utilities
  ```

### 1.4 Engine Implementation
- ✅ **File:** `app/lib/duckdb.ts`
  - Singleton DuckDB initialization
  - Using JSDelivr CDN bundles (temporary - will migrate to local)
  - Worker blob creation for Turbopack compatibility
  - Console logger for debugging

### 1.5 Styling
- ✅ **File:** `app/globals.css`
  - Dark mode (Slate 900 background: `#0f172a`)
  - FinOps-focused theme

### 1.6 Status Page
- ✅ **File:** `app/page.tsx` (v1)
  - Simple engine status check
  - Tremor Card showing "Focal Engine Online"

---

## Phase 2: Data Ingestion ✅

### 2.1 File Upload Component
- ✅ **File:** `app/components/FileUpload.tsx`
  - Drag & drop support
  - File picker button
  - Accepts: CSV, Parquet (.pq)
  - Visual loading states
  - File type validation

### 2.2 Data Hook
- ✅ **File:** `app/engine/hooks/useDuckDB.ts`
  - `loadFile()` function
  - DuckDB file registration via `registerFileHandle()`
  - Auto-detection: CSV vs Parquet
  - Table creation:
    - CSV: `CREATE TABLE focus_data AS SELECT * FROM read_csv_auto('file.csv')`
    - Parquet: `CREATE TABLE focus_data AS SELECT * FROM read_parquet('file.parquet')`
  - Schema extraction via `DESCRIBE`
  - Preview data (first 10 rows)
  - Row/column counting

### 2.3 Preview Component
- ✅ **File:** `app/components/TablePreview.tsx`
  - Stats cards (rows, columns, status)
  - Schema display with badges (first 10 columns + overflow)
  - Data table (first 10 rows, first 8 columns)
  - Tremor components (Card, Table, Badge, Metric)

### 2.4 Main Page Update
- ✅ **File:** `app/page.tsx` (v2)
  - Full workflow: Upload → Process → Preview
  - Conditional rendering
  - Error handling
  - Reset button (reload page)

### 2.5 Testing
- ✅ Tested with real Azure FOCUS Parquet file
- ✅ **Results:**
  - 190,445 rows loaded
  - 96 columns detected
  - Columns: BilledCost, BillingAccountId, ChargeCategory, etc.
  - Data from "Stiftelsen Handelshøyskolen BI"

---

## Phase 3: Query Library ✅

### 3.1 Research
- ✅ Fetched FOCUS use cases from https://focus.finops.org/use-cases/
- ✅ Found 59 use cases across 12 categories:
  1. Allocation
  2. Anomaly Management
  3. Budgeting
  4. Data Ingestion
  5. Forecasting
  6. Invoicing & Chargeback
  7. Planning & Estimating
  8. Policy & Governance
  9. Rate Optimization
  10. Reporting & Analytics
  11. Unit Economics
  12. Workload Optimization

- ✅ Retrieved SQL examples from GitHub repo: `FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec`

### 3.2 Query Templates
- ✅ **File:** `app/engine/queries.ts`
  - 15 pre-built FOCUS SQL queries
  - Organized into 6 categories:
    1. **Reporting & Analytics** (5 queries)
       - Daily Cost Trends
       - Cost by Service
       - Cost by Region
       - Top 50 Most Expensive Resources
       - Service Category & Subcategory
    2. **Anomaly Management** (2 queries)
       - Daily Spending by Subaccount
       - Service Costs by Region
    3. **Rate Optimization** (2 queries)
       - Commitment Discount Coverage
       - Unused Commitment Discounts
    4. **Allocation** (2 queries)
       - Cost Allocation by Tags
       - Subaccount Cost Summary
    5. **Budgeting** (2 queries)
       - Monthly Spending Summary
       - Service Cost Month-over-Month
    6. **Forecasting** (2 queries)
       - Historical Usage Trends
  - Each query includes:
    - ID, name, description
    - Category classification
    - FOCUS version
    - Tracking flag (`usedInDemo`)
  - Helper functions: `getQueriesByCategory()`, `searchQueries()`

### 3.3 Query Execution
- ✅ **File:** `app/engine/hooks/useQueryRunner.ts`
  - `runQuery()` - Executes SQL against loaded data
  - Returns `QueryResult` with:
    - Column names
    - Row data
    - Row count
    - Execution time (ms)
  - Error handling
  - `clearResults()` helper

### 3.4 Query Library UI
- ✅ **File:** `app/components/QueryLibrary.tsx`
  - Category filter badges (6 categories + "All")
  - Search input (filters by name/description)
  - Query cards with:
    - Name, description, category badge
    - FOCUS version badge
    - Play button to execute
  - Shows query count per category
  - Disables execution when query running

### 3.5 Results Display
- ✅ **File:** `app/components/QueryResults.tsx`
  - **Query info card:**
    - Name, description, category
    - Row count, execution time badges
    - Close button
  - **Auto-generated charts:**
    - Bar chart for numeric data
    - Max 20 data points
    - Auto-detects suitable columns
    - Skips unsafe large numbers (> 1e15)
    - BigInt handling
  - **Data table:**
    - First 100 rows displayed
    - All columns shown
    - Formatted values (numbers with commas)
    - Pagination message if > 100 rows
  - **Export buttons:**
    - Export to CSV
    - Export to JSON
    - Auto-download functionality

### 3.6 Main Page Integration
- ✅ **File:** `app/page.tsx` (v3)
  - New workflow:
    1. Upload file
    2. Show preview + query library
    3. Select & run query
    4. Show results (replaces library)
    5. Close results (back to library)
  - State management:
    - `selectedQuery` - Current query being run
    - `result` - Query execution results
  - Conditional rendering:
    - Upload screen (no data)
    - Preview + Library (data loaded, no results)
    - Results screen (query executed)

### 3.7 Bug Fixes
- ✅ Fixed BigInt overflow error
  - Azure DECIMAL values too large for JS numbers (e.g., `792918266701287386031198`)
  - Added safe number detection (`Number.isSafeInteger()`, `< 1e15`)
  - Skip BigInt columns for charting
  - Proper BigInt → string conversion in table cells

---

## Technical Decisions

### Why DuckDB WASM?
- In-browser analytics (zero server cost)
- Handles large datasets (100K+ rows)
- Native Parquet support
- Fast aggregations
- Zero egress (data never leaves browser)

### Why Turbopack?
- Next.js 16 default
- Faster than Webpack in dev mode
- Required empty config to silence warnings

### Why JSDelivr (temporary)?
- Quick MVP
- Will migrate to `/public` folder for true zero-egress
- Need to copy WASM files locally

---

## Known Issues
- None currently

---

## Files Created/Modified

### Phase 1
- ✅ `next.config.ts` - Turbopack + webpack config
- ✅ `app/globals.css` - Dark theme styling
- ✅ `app/lib/duckdb.ts` - Engine singleton
- ✅ `app/page.tsx` (v1) - Status page
- ✅ `app/components/` - Created folder
- ✅ `app/engine/hooks/` - Created folder
- ✅ `app/engine/workers/` - Created folder

### Phase 2
- ✅ `app/components/FileUpload.tsx` - Drag & drop component
- ✅ `app/engine/hooks/useDuckDB.ts` - Data ingestion hook
- ✅ `app/components/TablePreview.tsx` - Preview component
- ✅ `app/page.tsx` (v2) - Upload workflow

### Phase 3
- ✅ `app/engine/queries.ts` - Query templates library (15 queries)
- ✅ `app/engine/hooks/useQueryRunner.ts` - Query execution hook
- ✅ `app/components/QueryLibrary.tsx` - Query browser UI
- ✅ `app/components/QueryResults.tsx` - Results + charts + export
- ✅ `app/page.tsx` (v3) - Full query workflow
- ✅ `DEVELOPMENT_LOG.md` - This file

---

## Future Enhancements
- [ ] Local WASM bundle (copy to `/public` for zero-egress)
- [ ] Web Workers for heavy parsing
- [ ] Multi-file support (combine datasets)
- [ ] Data persistence (IndexedDB)
- [ ] Custom query builder UI (visual SQL editor)
- [ ] More chart types (line, pie, area)
- [ ] Chart exports (PNG/SVG)
- [ ] Query history/favorites
- [ ] Share queries via URL
- [ ] Dark/light mode toggle
- [ ] Mobile responsive improvements
- [ ] Download query results as Parquet
- [ ] Add remaining 44 FOCUS use case queries
- [ ] Query performance profiling
- [ ] Data filtering UI (date ranges, services, etc.)
