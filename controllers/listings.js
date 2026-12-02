const Listing = require("../models/listing");
const Destination = require("../models/destination");
const Flight = require("../models/flight");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN || process.env.MAPBOX_TOKEN;
const geocodingClient = mapToken ? mbxGeocoding({ accessToken: mapToken }) : null;

module.exports.index = async (req, res) => {
    const { search = "", category = "", sort = "", minPrice = "", maxPrice = "", freeCancellation = "", breakfastIncluded = "" } = req.query;

    try {
        const filter = {};

        if (search && search.trim()) {
            const regex = { $regex: search.trim(), $options: "i" };
            filter.$or = [
                { title: regex },
                { location: regex },
                { city: regex },
                { country: regex },
                { category: regex },
                { propertyType: regex }
            ];
        }

        if (category) {
            filter.category = category;
        }

        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        if (freeCancellation === "true") filter.freeCancellation = true;
        if (breakfastIncluded === "true") filter.breakfastIncluded = true;

        let sortObj = { rating: -1, reviewCount: -1 };
        if (sort === "price_asc") sortObj = { price: 1 };
        if (sort === "price_desc") sortObj = { price: -1 };
        if (sort === "rating") sortObj = { rating: -1 };

        const [allListings, destinations, popularFlights] = await Promise.all([
            Listing.find(filter).sort(sortObj),
            Destination.find({}).sort({ region: -1, name: 1 }),
            Flight.find({ stops: 0 }).sort({ priceEconomy: 1 }).limit(8)
        ]);

        res.render("listings/index.ejs", {
            allListings,
            destinations,
            popularFlights,
            query: { search, category, sort, minPrice, maxPrice, freeCancellation, breakfastIncluded }
        });
    } catch (error) {
        console.error(error);
        req.flash("error", "Something went wrong while fetching the listings!");
        res.redirect("/listings");
    }
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showlisting = async (req, res) => {
    const { id } = req.params;
    try {
        const listing = await Listing.findById(id)
            .populate({
                path: "reviews",
                populate: {
                    path: "author",
                },
            })
            .populate("owner");

        if (!listing) {
            req.flash("error", "Listing you requested does not exist!");
            return res.redirect("/listings");
        }

        const cityQuery = (listing.city || listing.location || "").split(",")[0].trim();
        const [relatedHotels, destination, flights] = await Promise.all([
            Listing.find({
                _id: { $ne: listing._id },
                $or: [{ category: listing.category }, { country: listing.country }]
            }).limit(3),
            cityQuery
                ? Destination.findOne({
                      $or: [
                          { name: { $regex: cityQuery, $options: "i" } },
                          { airportCode: listing.airportCode || "__none__" }
                      ]
                  })
                : null,
            Flight.find({
                $or: [
                    { toCode: listing.airportCode || "__none__" },
                    { toCity: cityQuery ? { $regex: cityQuery, $options: "i" } : "__none__" }
                ]
            }).sort({ priceEconomy: 1 }).limit(4)
        ]);

        res.render("listings/show.ejs", { listing, relatedHotels, destination, flights });
    } catch (error) {
        console.error(error);
        req.flash("error", "Something went wrong while fetching the listing details!");
        res.redirect("/listings");
    }
};

module.exports.createlisting = async (req, res) => {
    try {
        let geometry = { type: "Point", coordinates: [77.209, 28.6139] };
        if (geocodingClient) {
            try {
                const response = await geocodingClient.forwardGeocode({
                    query: `${req.body.listing.location}, ${req.body.listing.country}`,
                    limit: 1,
                }).send();
                if (response.body.features && response.body.features.length > 0) {
                    geometry = response.body.features[0].geometry;
                }
            } catch (geoErr) {
                console.warn("Geocoding fallback used:", geoErr.message);
            }
        }

        const url = req.file ? req.file.path : "/images/hotels/taj-mahal-palace.jpg";
        const filename = req.file ? req.file.filename : "default-hotel";

        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = { url, filename };
        newListing.geometry = geometry;
        if (!newListing.city) newListing.city = newListing.location;

        await newListing.save();
        req.flash("success", "New Hotel/Listing created!");
        res.redirect(`/listings/${newListing._id}`);
    } catch (error) {
        console.error("Error creating listing:", error);
        req.flash("error", "Could not create listing!");
        res.redirect("/listings/new");
    }
};

module.exports.editlisting = async (req, res) => {
    try {
        const { id } = req.params;
        const listing = await Listing.findById(id).populate("reviews").populate("owner");

        if (!listing) {
            req.flash("error", "Listing you requested does not exist!");
            return res.redirect("/listings");
        }

        const originalImageUrl = listing.image && listing.image.url
            ? listing.image.url.replace("/upload", "/upload/h_200,w_300")
            : "";

        res.render("listings/edit.ejs", { listing, originalImageUrl });
    } catch (err) {
        console.error("Error:", err);
        req.flash("error", "Something went wrong while fetching the listing details!");
        res.redirect("/listings");
    }
};

module.exports.updatelisting = async (req, res) => {
    const { id } = req.params;
    try {
        const updatedData = { ...req.body.listing };

        if (req.file) { 
            const url = req.file.path;
            const filename = req.file.filename;
            updatedData.image = { url, filename };
        }

        await Listing.findByIdAndUpdate(id, updatedData);
        req.flash("success", "Listing updated!");
        res.redirect(`/listings/${id}`);
    } catch (error) {
        console.error("Error updating listing:", error);
        req.flash("error", "Could not update the listing!");
        res.redirect(`/listings/${id}/edit`);
    }
};

module.exports.deletelisting = async (req, res) => {
    const { id } = req.params;
    try {
        const deletedListing = await Listing.findByIdAndDelete(id);
        if (!deletedListing) {
            req.flash("error", "Listing you requested does not exist!");
            return res.redirect("/listings");
        }
        req.flash("success", "Listing deleted");
        res.redirect("/listings");
    } catch (error) {
        console.error("Error deleting listing:", error);
        req.flash("error", "Could not delete the listing!");
        res.redirect("/listings");
    }
};
