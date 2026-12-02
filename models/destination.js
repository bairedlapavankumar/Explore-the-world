const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const destinationSchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  country: { type: String, required: true },
  region: { type: String, default: "India" },
  airportCode: { type: String, required: true },
  airportName: { type: String, required: true },
  tagline: { type: String, required: true },
  description: { type: String, required: true },
  bestTimeToVisit: { type: String, required: true },
  idealDuration: { type: String, default: "3 - 5 Days" },
  avgFlightPrice: { type: Number, default: 4800 },
  avgHotelPrice: { type: Number, default: 6500 },
  category: {
    type: String,
    required: true,
    enum: ["Beach", "Mountain", "City", "Desert", "Forest", "Snow", "Historical"]
  },
  imageUrl: { type: String, required: true },
  gallery: { type: [String], default: [] },
  highlights: { type: [String], default: [] },
  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  suggestedItinerary: [
    {
      day: Number,
      title: String,
      activities: [String]
    }
  ]
});

module.exports = mongoose.model("Destination", destinationSchema);
