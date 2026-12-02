if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
app.set("trust proxy", 1);

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const MongoStore = require("connect-mongo");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const { seedIfEmpty } = require("./init/seed_travel_platform.js");
const reviewsRouter = require("./routes/review.js");
const listingsRouter = require("./routes/listing.js");
const userRouter = require("./routes/user.js");
const travelRouter = require("./routes/travel.js");
const dashboardRouter = require("./routes/dashboard.js");

const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const sessionSecret = process.env.SECRET || "exploreworld_dev_secret";
const isProdWithoutAtlas = process.env.NODE_ENV === "production" && !process.env.ATLASDB_URL;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

// Health check for Render
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    dbReadyState: mongoose.connection.readyState,
  });
});

async function startServer() {
  let store;
  if (isProdWithoutAtlas) {
    console.warn("WARNING: ATLASDB_URL is not set in production. Set a valid MongoDB Atlas URI in Render Environment Variables.");
  } else {
    try {
      await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to MongoDB");
      await seedIfEmpty().catch((err) => console.error("Auto-seed warning:", err));
      store = MongoStore.create({
        client: mongoose.connection.getClient(),
        touchAfter: 24 * 3600,
      });
      store.on("error", (err) => {
        console.log("Session store error:", err);
      });
    } catch (err) {
      console.error("MongoDB connection error:", err.message || err);
    }
  }

  const sessionOptions = {
    ...(store ? { store } : {}),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: true,
    cookie: {
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
  };

  app.use(session(sessionOptions));
  app.use(flash());
  app.use(passport.initialize());
  app.use(passport.session());
  passport.use(new LocalStrategy(User.authenticate()));
  passport.serializeUser(User.serializeUser());
  passport.deserializeUser(User.deserializeUser());

  app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
  });

  // Guard if DB is not yet connected
  app.use((req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).render("./listings/error.ejs", {
        message: "Database not connected. Please configure a valid ATLASDB_URL in your Render Environment Variables.",
      });
    }
    next();
  });

  app.use("/", travelRouter);
  app.use("/listings", listingsRouter);
  app.use("/listings/:id/reviews", reviewsRouter);
  app.use("/", userRouter);
  app.use("/dashboard", dashboardRouter);

  app.all("*", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
  });

  app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render("./listings/error.ejs", { message });
  });

  const PORT = process.env.PORT || 8080;
  app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
  });
}

startServer();
