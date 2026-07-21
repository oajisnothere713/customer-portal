import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  materialId: String,
  name: String,
  category: String,
  plannedQty: Number,
  uom: String,
  actualQty: Number
}, { _id: false });

const ServiceSchema = new mongoose.Schema({
  serviceId: String,
  name: String,
  qty: Number,
  actualQty: Number,
  uom: String
}, { _id: false });

const DeliveryDocketSchema = new mongoose.Schema({
  docketNumber: String,
  status: String,
  vehicleId: String,
  operatorIds: [String],
  shotfirerIds: [String],
  products: [ProductSchema],
  services: [ServiceSchema],
  notes: String,
  signature: {
    isSigned: Boolean,
    signedBy: String,
    signatureData: String,
    timestamp: Date
  }
}, { _id: false });

const BookingSchema = new mongoose.Schema({
  _id: String,
  blastNumber: String,
  plantCode: String,
  date: String,
  startTime: String,
  bookingType: String,
  endDate: String,
  recurrence: Object,
  customerId: String,
  customerName: String,
  shipToSite: String,
  customerPO: String,
  contractId: String,
  deliveryDockets: [DeliveryDocketSchema],
  status: String
}, { timestamps: true });

export default mongoose.model('Booking', BookingSchema);
