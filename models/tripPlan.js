const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tripPlanSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  title: { type: String, required: true },
  originCity: { type: String, default: "New Delhi" },
  destinationName: { type: String, required: true },
  destinationSlug: String,
  startDate: String,
  endDate: String,
  travelers: { type: Number, default: 2 },
  budget: { type: Number, default: 45000 },
  selectedFlight: {
    type: Schema.Types.ObjectId,
    ref: "Flight"
  },
  selectedHotel: {
    type: Schema.Types.ObjectId,
    ref: "Listing"
  },
  days: [
    {
      dayNumber: Number,
      title: String,
      activities: [
        {
          time: String,
          place: String,
          category: String,
          cost: { type: Number, default: 0 }
        }
      ]
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("TripPlan", tripPlanSchema);
