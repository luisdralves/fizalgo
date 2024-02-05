namespace NodeJS {
  interface ProcessEnv {
    DISABLE_AUTHENTICATION?: string;
    DIST_DIR?: string;
    POSTGRES_USER?: string;
    POSTGRES_PASSWORD?: string;
    POSTGRES_DB?: string;
    POSTGRES_PORT?: string;
    POSTGRES_FOLDER?: string;
    ADMINER_PORT?: string;
    DATABASE_URL?: string;
    NEXT_PUBLIC_LOCALE?: string;
  }
}
