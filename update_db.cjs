const mongoose = require('mongoose');
async function check() {
  await mongoose.connect('mongodb://localhost:27017/field-ops-intelligence');
  await mongoose.connection.db.collection('bookings').updateOne(
    {'blastNumber': 'BL-2025-001-2'},
    { $set: { 'deliveryDockets.0.status': 'submitted', 'deliveryDockets.0.signature': { isSigned: false } } }
  );
  console.log('Updated docket to submitted');
  process.exit(0);
}
check();
