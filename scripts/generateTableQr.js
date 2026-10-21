const mongoose = require('mongoose');
const { connectDatabase } = require('../src/config/database');
const { env } = require('../src/config/env');
const Table = require('../src/models/Table');
const { isObjectId } = require('../src/utils/ids');
const { createQrCredential, buildTableQrUrl } = require('../src/utils/qr');

async function generate() {
  const [tableId] = process.argv.slice(2);
  if (!tableId || !isObjectId(tableId)) throw new Error('Usage: node scripts/generateTableQr.js <tableObjectId>');
  await connectDatabase();
  const table = await Table.findById(tableId).select('+qrTokenHash');
  if (!table) throw new Error(`Table ${tableId} was not found`);
  const { token, tokenHash } = createQrCredential();
  table.qrTokenHash = tokenHash;
  await table.save();
  console.log(`New QR URL (the previous token is now invalid): ${buildTableQrUrl(env.clientUrl, table._id, token)}`);
}

generate()
  .catch((error) => {
    console.error(`QR generation failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
