const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  bookingType: {
    type: String,
    enum: ["flight", "hotel", "package"],
    required: true
  },
  bookingRef: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ["Confirmed", "Cancelled"],
    default: "Confirmed"
  },
  title: { type: String, required: true },
  subtitle: String,
  imageUrl: String,
  listing: {
    type: Schema.Types.ObjectId,
    ref: "Listing"
  },
  flight: {
    type: Schema.Types.ObjectId,
    ref: "Flight"
  },
  fromCity: String,
  toCity: String,
  checkIn: String,
  checkOut: String,
  guests: { type: Number, default: 1 },
  rooms: { type: Number, default: 1 },
  cabinClass: String,
  fareType: String,
  roomType: String,
  promoCode: String,
  discountAmount: { type: Number, default: 0 },
  totalPrice: { type: Number, required: true },
  contactEmail: String,
  contactPhone: String,
  leadGuestName: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Booking", bookingSchema);
