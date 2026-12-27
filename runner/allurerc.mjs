import { defineConfig } from 'allure';

// Gruppiert nach Risiko statt nach Datei.
export default defineConfig({
  plugins: { awesome: { options: { reportLanguage: 'de', groupBy: ['parentSuite'] } } },
});
