const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js"); // Ensure the path is correct for your project structure

// Define the Listing schema
const listingSchema = new Schema({
  title: {
    type: String,
    required: true, // Title is required
  },
  description: String, // Description is optional
  image: {
    url: String, // URL for the image
    filename: String, // Filename of the image
  },
  price: Number, // Price of the listing
  location: String, // Location of the listing
  country: String, // Country of the listing
  category: { 
    type: String, 
    required: true, // Category is required
    enum: ["Beach", "Mountain", "City", "Desert", "Forest", "Snow", "Historical"] // Limited options for category
  },
  city: String,
  state: String,
  airportCode: String,
  propertyType: {
    type: String,
    default: "Luxury Hotel"
  },
  starRating: {
    type: Number,
    default: 4.5,
    min: 1,
    max: 5
  },
  rating: {
    type: Number,
    default: 4.6,
    min: 1,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 120
  },
  amenities: {
    type: [String],
    default: ["Free WiFi", "Breakfast Included", "Air Conditioning", "24/7 Concierge"]
  },
  highlights: {
    type: [String],
    default: []
  },
  gallery: [
    {
      url: String,
      caption: String
    }
  ],
  destinationImage: String,
  nearbyAttractions: [
    {
      name: String,
      distance: String,
      kind: String
    }
  ],
  freeCancellation: {
    type: Boolean,
    default: true
  },
  breakfastIncluded: {
    type: Boolean,
    default: true
  },
  reviews: [
    {
      type: Schema.Types.ObjectId, // Reference to the Review model
      ref: "Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId, // Reference to the User model (listing owner)
    ref: "User",
  },
  geometry: {
    type: {
      type: String,
      enum: ['Point'], // Type of geometry
      required: true,
    },
    coordinates: {
      type: [Number], // Coordinates for geolocation
      required: true,
    }
  }
});

// Middleware to delete associated reviews when a listing is deleted
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    // Delete all reviews associated with the listing
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

// Create the Listing model
const Listing = mongoose.model("Listing", listingSchema);

// Export the model
module.exports = Listing;
