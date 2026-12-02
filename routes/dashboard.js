const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware.js");
const Listing = require("../models/listing");
const User = require("../models/user");
const Booking = require("../models/booking");
const TripPlan = require("../models/tripPlan");

// Base dashboard route to redirect based on role
router.get("/", isLoggedIn, (req, res) => {
    if (req.user.role === 'owner') {
        res.redirect("/dashboard/owner");
    } else if (req.user.role === 'admin') {
        res.redirect("/dashboard/admin");
    } else {
        res.redirect("/dashboard/user");
    }
});

// User Dashboard
router.get("/user", isLoggedIn, async (req, res) => {
    if (req.user.role !== 'user' && req.user.role !== 'admin') {
        req.flash("error", "You do not have permission to view the user dashboard.");
        return res.redirect("/dashboard");
    }
    const [bookings, tripPlans] = await Promise.all([
        Booking.find({ user: req.user._id }).populate("listing flight").sort({ createdAt: -1 }),
        TripPlan.find({ user: req.user._id }).populate("selectedHotel selectedFlight").sort({ createdAt: -1 })
    ]);
    res.render("users/user_dashboard.ejs", { bookings, tripPlans });
});

// Owner Dashboard
router.get("/owner", isLoggedIn, async (req, res) => {
    if (req.user.role !== 'owner' && req.user.role !== 'admin') {
        req.flash("error", "You do not have permission to view the owner dashboard.");
        return res.redirect("/dashboard");
    }
    const listings = await Listing.find({ owner: req.user._id });
    res.render("users/owner_dashboard.ejs", { listings });
});

// Admin Dashboard
router.get("/admin", isLoggedIn, async (req, res) => {
    if (req.user.role !== 'admin') {
        req.flash("error", "You do not have permission to view the admin dashboard.");
        return res.redirect("/dashboard");
    }
    const users = await User.find({});
    res.render("users/admin_dashboard.ejs", { users });
});

module.exports = router;
