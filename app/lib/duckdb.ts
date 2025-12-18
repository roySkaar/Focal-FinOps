import * as duckdb from '@duckdb/duckdb-wasm';

// We will serve WASM files from the public directory for Zero Egress
// This is a temporary JSDelivr CDN fallback until we copy files to /public
const JSDELIVR_BUNDLES = duckdb.getJsDelivrBundles();

// Singleton pattern to prevent memory leaks in dev mode
let dbInstance: duckdb.AsyncDuckDB | null = null;

export const initDuckDB = async () => {
  if (dbInstance) return dbInstance;

  // Select the best bundle for the user's browser
  const bundle = await duckdb.selectBundle(JSDELIVR_BUNDLES);
  
  const worker_url = URL.createObjectURL(
    new Blob([`importScripts("${bundle.mainWorker!}");`], {
      type: "text/javascript",
    })
  );

  const worker = new Worker(worker_url);
  const logger = new duckdb.ConsoleLogger();
  
  const db = new duckdb.AsyncDuckDB(logger, worker);
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  
  URL.revokeObjectURL(worker_url);
  
  dbInstance = db;
  console.log("🦆 Focal Engine Initialized (Local-First)");
  return db;
};
