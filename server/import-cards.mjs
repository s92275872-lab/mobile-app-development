import { openCardLibrary } from "./cards.mjs";

const library = openCardLibrary();
try {
  library.importSeed();
  console.log(`${library.list().length} published cards in the library.`);
} finally {
  library.close();
}
