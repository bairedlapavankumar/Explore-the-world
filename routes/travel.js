const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const travelController = require("../controllers/travel.js");

router.get("/", wrapAsync(travelController.renderLanding));
router.get("/flights", wrapAsync(travelController.searchFlights));
router.get("/destinations", wrapAsync(travelController.listDestinations));
router.get("/destinations/:slug", wrapAsync(travelController.showDestination));
router.get("/holidays", wrapAsync(travelController.listHolidays));
router.get("/planner", wrapAsync(travelController.renderPlanner));
router.post("/planner", isLoggedIn, wrapAsync(travelController.saveTripPlan));
router.post("/planner/:id/delete", isLoggedIn, wrapAsync(travelController.deleteTripPlan));

router.post("/bookings/flight", isLoggedIn, wrapAsync(travelController.bookFlight));
router.post("/bookings/hotel/:id", isLoggedIn, wrapAsync(travelController.bookHotel));
router.post("/bookings/package/:slug", isLoggedIn, wrapAsync(travelController.bookPackage));
router.post("/bookings/:bookingId/cancel", isLoggedIn, wrapAsync(travelController.cancelBooking));

module.exports = router;
