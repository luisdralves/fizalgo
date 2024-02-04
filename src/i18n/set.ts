import fs from 'fs/promises';

await fs.copyFile(`src/i18n/${process.env.LOCALE}.json`, 'src/i18n.json');
