const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });
const firebasePersonnel = require(path.resolve(__dirname, '../src/lib/firebase-personnel'));

(async () => {
  const data = await firebasePersonnel.getAllPersonnel();
})();
