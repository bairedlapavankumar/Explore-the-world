const Destination = require("../models/destination");
const Listing = require("../models/listing");
const Flight = require("../models/flight");
const Booking = require("../models/booking");
const TripPlan = require("../models/tripPlan");

const PROMO_CODES = {
  FLYMONSOON: { type: "percent", value: 12, maxDiscount: 2500, label: "12% off (up to ₹2,500)" },
  MMTSUPER: { type: "flat", value: 1200, maxDiscount: 1200, label: "Flat ₹1,200 off" },
  EXPLORE20: { type: "percent", value: 20, maxDiscount: 4000, label: "20% off (up to ₹4,000)" },
  STAYLUXE: { type: "percent", value: 15, maxDiscount: 3500, label: "15% off on Hotels" }
};

function applyPromo(baseTotal, code) {
  if (!code) return { discount: 0, promoCode: "" };
  const normalized = code.trim().toUpperCase();
  const rule = PROMO_CODES[normalized];
  if (!rule) return { discount: 0, promoCode: "" };
  let discount = rule.type === "percent" ? Math.round((baseTotal * rule.value) / 100) : rule.value;
  discount = Math.min(discount, rule.maxDiscount, Math.max(0, baseTotal - 500));
  return { discount, promoCode: normalized };
}

function generateBookingRef(prefix = "ETW") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = prefix;
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function calcNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 2;
  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime()) || d2 <= d1) return 2;
  return Math.min(30, Math.max(1, Math.round((d2 - d1) / (1000 * 60 * 60 * 24))));
}

// Website Landing Page (/)
module.exports.renderLanding = async (req, res) => {
  const [destinations, featuredHotels, sampleFlights, totalDestinations, totalHotels, totalFlights] = await Promise.all([
    Destination.find({}).sort({ region: -1, name: 1 }).limit(6),
    Listing.find({}).sort({ rating: -1, reviewCount: -1 }).limit(6),
    Flight.find({ stops: 0 }).sort({ priceEconomy: 1 }).limit(4),
    Destination.countDocuments({}),
    Listing.countDocuments({}),
    Flight.countDocuments({})
  ]);

  const allDestinations = await Destination.find({}).sort({ name: 1 });

  res.render("travel/landing.ejs", {
    destinations,
    allDestinations,
    featuredHotels,
    sampleFlights,
    stats: { totalDestinations, totalHotels, totalFlights }
  });
};

// Flights Search Page
module.exports.searchFlights = async (req, res) => {
  const {
    from = "DEL",
    to = "GOI",
    departDate = "",
    returnDate = "",
    tripType = "oneway",
    passengers = "1",
    cabinClass = "Economy",
    fareType = "Regular",
    stops = "all",
    airline = "all",
    sortBy = "price_asc"
  } = req.query;

  const filter = {};
  if (from && from !== "ALL") {
    filter.$or = [
      { fromCode: from.toUpperCase() },
      { fromCity: { $regex: from, $options: "i" } }
    ];
  }
  if (to && to !== "ALL") {
    const toCond = [
      { toCode: to.toUpperCase() },
      { toCity: { $regex: to, $options: "i" } }
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: toCond }];
      delete filter.$or;
    } else {
      filter.$or = toCond;
    }
  }
  if (stops === "0") filter.stops = 0;
  if (stops === "1") filter.stops = { $lte: 1 };
  if (airline && airline !== "all") {
    filter.airline = { $regex: airline, $options: "i" };
  }

  let sortObj = { priceEconomy: 1 };
  if (sortBy === "price_desc") sortObj = { priceEconomy: -1 };
  if (sortBy === "duration") sortObj = { durationMinutes: 1 };
  if (sortBy === "departure") sortObj = { departureTime: 1 };

  let flights = await Flight.find(filter).sort(sortObj);

  // If exact route has no results, also surface popular routes so user always sees options
  let showingFallback = false;
  if (flights.length === 0) {
    showingFallback = true;
    flights = await Flight.find({}).sort({ priceEconomy: 1 }).limit(12);
  }

  const allAirports = await Flight.aggregate([
    {
      $group: {
        _id: "$fromCode",
        city: { $first: "$fromCity" },
        airport: { $first: "$fromAirport" }
      }
    },
    { $sort: { city: 1 } }
  ]);

  const toAirports = await Flight.aggregate([
    {
      $group: {
        _id: "$toCode",
        city: { $first: "$toCity" },
        airport: { $first: "$toAirport" }
      }
    },
    { $sort: { city: 1 } }
  ]);

  const airportMap = new Map();
  [...allAirports, ...toAirports].forEach((a) => airportMap.set(a._id, a));
  const airports = Array.from(airportMap.values()).sort((a, b) => a.city.localeCompare(b.city));

  const destinations = await Destination.find({}).limit(8);

  res.render("travel/flights.ejs", {
    flights,
    showingFallback,
    airports,
    destinations,
    query: { from, to, departDate, returnDate, tripType, passengers, cabinClass, fareType, stops, airline, sortBy }
  });
};

// All Real Destinations Directory
module.exports.listDestinations = async (req, res) => {
  const { category = "", region = "", search = "" } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (region) filter.region = region;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { country: { $regex: search, $options: "i" } },
      { tagline: { $regex: search, $options: "i" } }
    ];
  }

  const destinations = await Destination.find(filter).sort({ region: -1, name: 1 });
  res.render("travel/destinations.ejs", {
    destinations,
    query: { category, region, search }
  });
};

// Single Destination Guide
module.exports.showDestination = async (req, res) => {
  const { slug } = req.params;
  const destination = await Destination.findOne({ slug });
  if (!destination) {
    req.flash("error", "Destination not found!");
    return res.redirect("/destinations");
  }

  const hotels = await Listing.find({
    $or: [
      { city: { $regex: destination.name.split(",")[0], $options: "i" } },
      { location: { $regex: destination.name.split(",")[0], $options: "i" } },
      { airportCode: destination.airportCode }
    ]
  });

  const flights = await Flight.find({
    $or: [
      { toCode: destination.airportCode },
      { toCity: { $regex: destination.name.split(",")[0], $options: "i" } }
    ]
  }).sort({ priceEconomy: 1 });

  res.render("travel/destination_show.ejs", {
    destination,
    hotels,
    flights
  });
};

// Holiday Packages
module.exports.listHolidays = async (req, res) => {
  const { category = "", search = "" } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { country: { $regex: search, $options: "i" } }
    ];
  }

  const destinations = await Destination.find(filter);
  const listings = await Listing.find({});

  const packages = destinations.map((dest) => {
    const cityKey = dest.name.split(",")[0].toLowerCase();
    const matchingHotel = listings.find(
      (l) =>
        (l.city && l.city.toLowerCase().includes(cityKey)) ||
        (l.location && l.location.toLowerCase().includes(cityKey)) ||
        l.airportCode === dest.airportCode
    ) || listings[0];

    const nights = 3;
    const hotelCost = matchingHotel ? matchingHotel.price * nights : dest.avgHotelPrice * nights;
    const flightCost = dest.avgFlightPrice * 2; // round trip estimate
    const packagePrice = Math.round((hotelCost + flightCost) * 0.88); // 12% bundle savings

    return {
      destination: dest,
      hotel: matchingHotel,
      nights,
      packagePrice,
      originalPrice: hotelCost + flightCost
    };
  });

  res.render("travel/holidays.ejs", {
    packages,
    query: { category, search }
  });
};

// Interactive Trip Planner Page
module.exports.renderPlanner = async (req, res) => {
  const destinations = await Destination.find({}).sort({ name: 1 });
  const hotels = await Listing.find({}).sort({ rating: -1 });
  const flights = await Flight.find({}).sort({ priceEconomy: 1 });

  let savedPlans = [];
  if (req.user) {
    savedPlans = await TripPlan.find({ user: req.user._id })
      .populate("selectedHotel selectedFlight")
      .sort({ createdAt: -1 });
  }

  const selectedSlug = req.query.destination || (destinations[0] ? destinations[0].slug : "");
  const selectedDest = destinations.find((d) => d.slug === selectedSlug) || destinations[0] || null;

  res.render("travel/planner.ejs", {
    destinations,
    hotels,
    flights,
    savedPlans,
    selectedDest
  });
};

// Save a Trip Plan
module.exports.saveTripPlan = async (req, res) => {
  const {
    title,
    originCity,
    destinationName,
    destinationSlug,
    startDate,
    endDate,
    travelers,
    budget,
    selectedFlight,
    selectedHotel,
    daysJson
  } = req.body;

  let days = [];
  try {
    if (daysJson) days = JSON.parse(daysJson);
  } catch (e) {
    days = [];
  }

  const plan = new TripPlan({
    user: req.user._id,
    title: title || `Trip to ${destinationName}`,
    originCity: originCity || "New Delhi",
    destinationName,
    destinationSlug,
    startDate,
    endDate,
    travelers: Number(travelers) || 2,
    budget: Number(budget) || 45000,
    selectedFlight: selectedFlight || undefined,
    selectedHotel: selectedHotel || undefined,
    days
  });

  await plan.save();
  req.flash("success", "Trip itinerary saved to your travel dashboard!");
  res.redirect("/planner");
};

module.exports.deleteTripPlan = async (req, res) => {
  const { id } = req.params;
  await TripPlan.findOneAndDelete({ _id: id, user: req.user._id });
  req.flash("success", "Trip itinerary removed.");
  res.redirect("/planner");
};

// Book a Flight
module.exports.bookFlight = async (req, res) => {
  const { flightId, departDate, passengers = 1, cabinClass = "Economy", fareType = "Regular", promoCode = "", leadGuestName, contactEmail, contactPhone } = req.body;
  const flight = await Flight.findById(flightId);
  if (!flight) {
    req.flash("error", "Selected flight not found.");
    return res.redirect("/flights");
  }

  const pax = Math.max(1, Number(passengers) || 1);
  let unitPrice = cabinClass === "Business" ? flight.priceBusiness : flight.priceEconomy;
  if (fareType === "Student") unitPrice = Math.round(unitPrice * 0.9);
  if (fareType === "Armed Forces" || fareType === "Senior Citizen") unitPrice = Math.round(unitPrice * 0.88);

  const taxes = Math.round(unitPrice * pax * 0.12);
  const subTotal = unitPrice * pax + taxes;
  const { discount, promoCode: appliedCode } = applyPromo(subTotal, promoCode);
  const totalPrice = subTotal - discount;

  const booking = new Booking({
    user: req.user._id,
    bookingType: "flight",
    bookingRef: generateBookingRef("FLT"),
    title: `${flight.airline} ${flight.flightNumber}: ${flight.fromCode} → ${flight.toCode}`,
    subtitle: `${flight.fromCity} (${flight.departureTime}) to ${flight.toCity} (${flight.arrivalTime}) · ${flight.duration} · ${flight.stopInfo}`,
    flight: flight._id,
    fromCity: `${flight.fromCity} (${flight.fromCode})`,
    toCity: `${flight.toCity} (${flight.toCode})`,
    checkIn: departDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    guests: pax,
    cabinClass,
    fareType,
    promoCode: appliedCode,
    discountAmount: discount,
    totalPrice,
    leadGuestName: leadGuestName || req.user.username,
    contactEmail: contactEmail || req.user.email,
    contactPhone: contactPhone || ""
  });

  await booking.save();
  req.flash("success", `Flight booked! PNR: ${booking.bookingRef} (${flight.fromCode} → ${flight.toCode})`);
  res.redirect("/dashboard");
};

// Book a Hotel Stay
module.exports.bookHotel = async (req, res) => {
  const { id } = req.params;
  const { checkIn, checkOut, guests = 2, rooms = 1, roomType = "Deluxe King Room", promoCode = "", leadGuestName, contactEmail, contactPhone } = req.body;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Hotel/property not found.");
    return res.redirect("/listings");
  }

  const nights = calcNights(checkIn, checkOut);
  const roomCount = Math.max(1, Number(rooms) || 1);
  let multiplier = 1;
  if (roomType.includes("Suite")) multiplier = 1.45;
  else if (roomType.includes("Club")) multiplier = 1.25;

  const roomRate = Math.round(listing.price * multiplier);
  const baseCost = roomRate * nights * roomCount;
  const gst = Math.round(baseCost * 0.18);
  const subTotal = baseCost + gst;
  const { discount, promoCode: appliedCode } = applyPromo(subTotal, promoCode);
  const totalPrice = subTotal - discount;

  const booking = new Booking({
    user: req.user._id,
    bookingType: "hotel",
    bookingRef: generateBookingRef("HTL"),
    title: listing.title,
    subtitle: `${listing.location}, ${listing.country} · ${nights} Night(s) · ${roomCount} Room(s) · ${roomType}`,
    imageUrl: listing.image && listing.image.url ? listing.image.url : "",
    listing: listing._id,
    toCity: listing.city || listing.location,
    checkIn: checkIn || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    checkOut: checkOut || new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10),
    guests: Math.max(1, Number(guests) || 2),
    rooms: roomCount,
    roomType,
    promoCode: appliedCode,
    discountAmount: discount,
    totalPrice,
    leadGuestName: leadGuestName || req.user.username,
    contactEmail: contactEmail || req.user.email,
    contactPhone: contactPhone || ""
  });

  await booking.save();
  req.flash("success", `Stay confirmed at ${listing.title}! Booking ID: ${booking.bookingRef}`);
  res.redirect("/dashboard");
};

// Book a Holiday Package
module.exports.bookPackage = async (req, res) => {
  const { slug } = req.params;
  const { checkIn, guests = 2, promoCode = "" } = req.body;
  const dest = await Destination.findOne({ slug });
  if (!dest) {
    req.flash("error", "Package not found.");
    return res.redirect("/holidays");
  }

  const cityKey = dest.name.split(",")[0].toLowerCase();
  const hotel = await Listing.findOne({
    $or: [
      { city: { $regex: cityKey, $options: "i" } },
      { airportCode: dest.airportCode }
    ]
  });

  const pax = Math.max(1, Number(guests) || 2);
  const nights = 3;
  const basePerPerson = Math.round(((hotel ? hotel.price * nights : dest.avgHotelPrice * nights) / 2 + dest.avgFlightPrice * 1.8) * 0.88);
  const subTotal = basePerPerson * pax;
  const { discount, promoCode: appliedCode } = applyPromo(subTotal, promoCode);
  const totalPrice = subTotal - discount;

  const booking = new Booking({
    user: req.user._id,
    bookingType: "package",
    bookingRef: generateBookingRef("PKG"),
    title: `${dest.name} ${nights}N/4D Holiday Package`,
    subtitle: `Round-trip Flights + ${hotel ? hotel.title : "Luxury Resort"} + Guided Sightseeing`,
    imageUrl: dest.imageUrl,
    listing: hotel ? hotel._id : undefined,
    fromCity: "New Delhi (DEL)",
    toCity: `${dest.name} (${dest.airportCode})`,
    checkIn: checkIn || new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    guests: pax,
    promoCode: appliedCode,
    discountAmount: discount,
    totalPrice,
    leadGuestName: req.user.username,
    contactEmail: req.user.email
  });

  await booking.save();
  req.flash("success", `Holiday package booked for ${dest.name}! Ref: ${booking.bookingRef}`);
  res.redirect("/dashboard");
};

// Cancel a Booking
module.exports.cancelBooking = async (req, res) => {
  const { bookingId } = req.params;
  const booking = await Booking.findOne({ _id: bookingId, user: req.user._id });
  if (!booking) {
    req.flash("error", "Booking not found.");
    return res.redirect("/dashboard");
  }
  booking.status = "Cancelled";
  await booking.save();
  req.flash("success", `Booking ${booking.bookingRef} has been cancelled.`);
  res.redirect("/dashboard");
};
