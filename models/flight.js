const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const flightSchema = new Schema({
  airline: { type: String, required: true },
  airlineCode: { type: String, required: true },
  flightNumber: { type: String, required: true },
  fromCity: { type: String, required: true },
  fromCode: { type: String, required: true },
  fromAirport: { type: String, required: true },
  toCity: { type: String, required: true },
  toCode: { type: String, required: true },
  toAirport: { type: String, required: true },
  departureTime: { type: String, required: true },
  arrivalTime: { type: String, required: true },
  duration: { type: String, required: true },
  durationMinutes: { type: Number, required: true },
  stops: { type: Number, default: 0 },
  stopInfo: { type: String, default: "Non-stop" },
  priceEconomy: { type: Number, required: true },
  priceBusiness: { type: Number, required: true },
  cabinBaggage: { type: String, default: "7 Kgs" },
  checkInBaggage: { type: String, default: "15 Kgs" },
  refundable: { type: Boolean, default: true },
  aircraft: { type: String, default: "Airbus A320neo" }
});

module.exports = mongoose.model("Flight", flightSchema);
