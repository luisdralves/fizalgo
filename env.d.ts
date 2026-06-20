export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      POSTGRES_USER?: string;
      POSTGRES_PASSWORD?: string;
      POSTGRES_DB?: string;
      POSTGRES_HOST?: string;
      POSTGRES_PORT?: string;
      DATA_DIR?: string;
      APP_PORT?: string;
    }
  }
}
