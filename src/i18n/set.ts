import fs from 'fs/promises';

await fs.copyFile(`src/i18n/${process.env.NEXT_PUBLIC_LOCALE}.json`, 'src/i18n.json');
