if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}
const mongoose = require("mongoose");
const User = require("../models/user");
const Listing = require("../models/listing");
const Destination = require("../models/destination");
const Flight = require("../models/flight");
const Review = require("../models/review");

const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

const destinationsData = [
  {
    name: "Goa",
    slug: "goa",
    country: "India",
    region: "India",
    airportCode: "GOI",
    airportName: "Goa International Airport (Dabolim / Mopa)",
    tagline: "Golden beaches, Portuguese heritage, and vibrant coastal nightlife",
    description: "Goa blends sun-kissed Arabian Sea beaches with centuries-old whitewashed churches, spice plantations, and laid-back shack dining from North Goa to serene Palolem in the South.",
    bestTimeToVisit: "Nov - Feb",
    idealDuration: "4 - 5 Days",
    avgFlightPrice: 4650,
    avgHotelPrice: 7800,
    category: "Beach",
    imageUrl: "/images/destinations/goa.jpg",
    gallery: ["/images/destinations/goa.jpg", "/images/hotels/taj-fort-aguada.jpg"],
    highlights: ["Palolem & Baga Beaches", "Fort Aguada", "Basilica of Bom Jesus", "Dudhsagar Falls"],
    geometry: { type: "Point", coordinates: [73.8278, 15.4909] },
    suggestedItinerary: [
      { day: 1, title: "North Goa Beaches & Fort Aguada", activities: ["Check-in near Sinquerim", "Sunset walk at Fort Aguada", "Dinner at Candolim beach shack"] },
      { day: 2, title: "Old Goa Heritage & Mandovi Cruise", activities: ["Basilica of Bom Jesus", "Fontainhas Latin Quarter walk", "Evening Mandovi river cruise"] },
      { day: 3, title: "South Goa Serenity", activities: ["Kayaking at Palolem Beach", "Cabo de Rama Cliff View", "Seafood grill by the bay"] }
    ]
  },
  {
    name: "Manali",
    slug: "manali",
    country: "India",
    region: "India",
    airportCode: "KUU",
    airportName: "Kullu-Manali Airport (Bhuntar)",
    tagline: "Snow-capped Pir Panjal peaks, cedar forests, and Himalayan adventure",
    description: "Nestled in the Beas River valley, Manali is India's classic mountain escape—offering Solang Valley snow sports, Old Manali cafés, Hadimba Temple cedar groves, and the scenic Atal Tunnel.",
    bestTimeToVisit: "Oct - Jun",
    idealDuration: "4 - 5 Days",
    avgFlightPrice: 6400,
    avgHotelPrice: 5900,
    category: "Mountain",
    imageUrl: "/images/destinations/manali.jpg",
    gallery: ["/images/destinations/manali.jpg", "/images/hotels/manali-chalet.jpg"],
    highlights: ["Solang Valley", "Atal Tunnel & Sissu", "Hadimba Devi Temple", "Old Manali Riverside"],
    geometry: { type: "Point", coordinates: [77.1892, 32.2432] },
    suggestedItinerary: [
      { day: 1, title: "Old Manali & Hadimba Cedar Forest", activities: ["Visit Hadimba Devi Temple", "Walk along Manalsu River", "Evening café hopping in Old Manali"] },
      { day: 2, title: "Solang Valley & Atal Tunnel", activities: ["Paragliding or cable car in Solang", "Drive through Atal Tunnel to Sissu", "Hot Himachali Siddu dinner"] },
      { day: 3, title: "Naggar Castle & Vashisht", activities: ["Roerich Art Gallery Naggar", "Vashisht hot springs", "Mall Road souvenir shopping"] }
    ]
  },
  {
    name: "Leh-Ladakh",
    slug: "ladakh",
    country: "India",
    region: "India",
    airportCode: "IXL",
    airportName: "Kushok Bakula Rimpochee Airport",
    tagline: "High-altitude turquoise lakes, ancient monasteries, and dramatic passes",
    description: "Ladakh offers stark, breathtaking Trans-Himalayan beauty—from Pangong Tso's shifting blues and Nubra Valley's Bactrian camels to centuries-old Buddhist gompas perched on craggy cliffs.",
    bestTimeToVisit: "May - Sep",
    idealDuration: "6 - 7 Days",
    avgFlightPrice: 7800,
    avgHotelPrice: 6800,
    category: "Snow",
    imageUrl: "/images/destinations/ladakh.jpg",
    gallery: ["/images/destinations/ladakh.jpg", "/images/hotels/gulmarg-resort.jpg"],
    highlights: ["Pangong Tso Lake", "Khardung La Pass", "Nubra Valley Dunes", "Thiksey Monastery"],
    geometry: { type: "Point", coordinates: [77.5771, 34.1526] },
    suggestedItinerary: [
      { day: 1, title: "Leh Acclimatization & Shanti Stupa", activities: ["Rest & hydrate in Leh", "Sunset at Shanti Stupa", "Leh Main Bazaar stroll"] },
      { day: 2, title: "Monasteries & Magnetic Hill", activities: ["Thiksey Monastery morning prayer", "Hall of Fame", "Confluence of Indus & Zanskar"] },
      { day: 3, title: "Pangong Tso Excursion", activities: ["Cross Chang La Pass", "Lakeside afternoon at Pangong Tso", "Stargazing under clear skies"] }
    ]
  },
  {
    name: "Jaipur",
    slug: "jaipur",
    country: "India",
    region: "India",
    airportCode: "JAI",
    airportName: "Jaipur International Airport",
    tagline: "The Pink City of royal forts, palaces, and vibrant bazaars",
    description: "Rajasthan's capital dazzles with sandstone palaces, hilltop Amber Fort, the honeycombed Hawa Mahal, UNESCO-listed Jantar Mantar, and world-famous hospitality in restored royal residences.",
    bestTimeToVisit: "Oct - Mar",
    idealDuration: "3 - 4 Days",
    avgFlightPrice: 3900,
    avgHotelPrice: 8500,
    category: "Historical",
    imageUrl: "/images/destinations/jaipur.jpg",
    gallery: ["/images/destinations/jaipur.jpg", "/images/hotels/rambagh-palace.jpg"],
    highlights: ["Hawa Mahal", "Amber Fort", "City Palace", "Nahargarh Sunset"],
    geometry: { type: "Point", coordinates: [75.7873, 26.9124] },
    suggestedItinerary: [
      { day: 1, title: "Walled City Royals", activities: ["Morning photo stop at Hawa Mahal", "City Palace & Jantar Mantar", "Johari Bazaar gem walk"] },
      { day: 2, title: "Amber & Nahargarh Forts", activities: ["Explore Amber Fort & Sheesh Mahal", "Stepwell visit at Panna Meena", "Sunset dinner overlooking Jaipur at Nahargarh"] }
    ]
  },
  {
    name: "Udaipur",
    slug: "udaipur",
    country: "India",
    region: "India",
    airportCode: "UDR",
    airportName: "Maharana Pratap Airport",
    tagline: "City of Lakes, marble palaces, and romantic Aravalli sunsets",
    description: "Crowned by the shimmering waters of Lake Pichola and the Aravalli Hills, Udaipur is one of the world's most romantic heritage cities, home to the iconic floating Taj Lake Palace.",
    bestTimeToVisit: "Sep - Mar",
    idealDuration: "3 - 4 Days",
    avgFlightPrice: 4400,
    avgHotelPrice: 9800,
    category: "Historical",
    imageUrl: "/images/destinations/udaipur.jpg",
    gallery: ["/images/destinations/udaipur.jpg", "/images/hotels/taj-lake-palace.jpg"],
    highlights: ["Lake Pichola Boat Ride", "City Palace Complex", "Sajjangarh Monsoon Palace", "Bagore Ki Haveli"],
    geometry: { type: "Point", coordinates: [73.7125, 24.5854] },
    suggestedItinerary: [
      { day: 1, title: "City Palace & Lake Pichola", activities: ["Tour City Palace Museum", "Sunset boat ride past Jag Mandir", "Lakeside dinner at Ambrai Ghat"] },
      { day: 2, title: "Old Havelis & Monsoon Palace", activities: ["Saheliyon-ki-Bari gardens", "Fateh Sagar Lake", "Evening cultural folk show"] }
    ]
  },
  {
    name: "Agra",
    slug: "agra",
    country: "India",
    region: "India",
    airportCode: "AGR",
    airportName: "Agra Airport (Kheria)",
    tagline: "Home of the Taj Mahal and grand Mughal architectural marvels",
    description: "Agra stands along the Yamuna River as the heart of Mughal heritage—featuring the ivory-white marble Taj Mahal at sunrise, red sandstone Agra Fort, and Fatehpur Sikri.",
    bestTimeToVisit: "Oct - Mar",
    idealDuration: "2 Days",
    avgFlightPrice: 3600,
    avgHotelPrice: 6200,
    category: "Historical",
    imageUrl: "/images/destinations/agra.jpg",
    gallery: ["/images/destinations/agra.jpg", "/images/hotels/falaknuma-palace.jpg"],
    highlights: ["Taj Mahal Sunrise", "Agra Fort", "Mehtab Bagh", "Fatehpur Sikri"],
    geometry: { type: "Point", coordinates: [78.0081, 27.1767] },
    suggestedItinerary: [
      { day: 1, title: "Taj Mahal & Mughal Heritage", activities: ["Sunrise entry to the Taj Mahal", "Agra Fort palaces", "Sunset view from Mehtab Bagh"] },
      { day: 2, title: "Fatehpur Sikri & Local Crafts", activities: ["Morning drive to Fatehpur Sikri", "Marble inlay workshop", "Petha tasting in Sadar Bazaar"] }
    ]
  },
  {
    name: "Munnar, Kerala",
    slug: "munnar",
    country: "India",
    region: "India",
    airportCode: "COK",
    airportName: "Cochin International Airport",
    tagline: "Emerald tea estates, misty Western Ghats, and tranquil backwaters",
    description: "Carpeted in rolling emerald tea plantations at 1,600 meters in the Western Ghats, Munnar pairs cool mountain mist with wildlife sanctuaries and easy access to Kerala's backwaters.",
    bestTimeToVisit: "Sep - May",
    idealDuration: "4 Days",
    avgFlightPrice: 5100,
    avgHotelPrice: 6400,
    category: "Forest",
    imageUrl: "/images/destinations/munnar.jpg",
    gallery: ["/images/destinations/munnar.jpg", "/images/hotels/kumarakom-resort.jpg"],
    highlights: ["Kolukkumalai Tea Estate", "Eravikulam National Park", "Mattupetty Dam", "Kumarakom Backwaters"],
    geometry: { type: "Point", coordinates: [77.0595, 10.0889] },
    suggestedItinerary: [
      { day: 1, title: "Tea Gardens & Museum", activities: ["Tata Tea Museum tour", "Walk through Kannan Devan estates", "Sunset at Pothamedu Viewpoint"] },
      { day: 2, title: "Eravikulam & Top Station", activities: ["Spot Nilgiri Tahr at Eravikulam", "Boating at Mattupetty Dam", "Panoramic clouds at Top Station"] }
    ]
  },
  {
    name: "Jaisalmer",
    slug: "jaisalmer",
    country: "India",
    region: "India",
    airportCode: "JSA",
    airportName: "Jaisalmer Airport",
    tagline: "The Golden City rising above the Thar Desert dunes",
    description: "Jaisalmer's living honey-gold sandstone fort, intricately carved Patwon Ki Haveli, and sweeping Sam Sand Dunes offer an unforgettable desert safari experience under starlit skies.",
    bestTimeToVisit: "Oct - Mar",
    idealDuration: "3 Days",
    avgFlightPrice: 4900,
    avgHotelPrice: 6900,
    category: "Desert",
    imageUrl: "/images/destinations/jaisalmer.jpg",
    gallery: ["/images/destinations/jaisalmer.jpg", "/images/hotels/jaisalmer-desert-camp.jpg"],
    highlights: ["Sonar Quila (Living Fort)", "Sam Sand Dunes Safari", "Patwon Ki Haveli", "Gadisar Lake"],
    geometry: { type: "Point", coordinates: [70.9083, 26.9157] },
    suggestedItinerary: [
      { day: 1, title: "Golden Fort & Havelis", activities: ["Morning sunrise at Gadisar Lake", "Explore Jaisalmer Fort alleys", "Patwon Ki Haveli architecture tour"] },
      { day: 2, title: "Thar Desert Dunes & Camp", activities: ["Jeep & camel safari at Sam Sand Dunes", "Rajasthani folk music & bonfire", "Overnight luxury desert camp"] }
    ]
  },
  {
    name: "Rishikesh",
    slug: "rishikesh",
    country: "India",
    region: "India",
    airportCode: "DED",
    airportName: "Jolly Grant Airport, Dehradun",
    tagline: "Himalayan foothills, emerald Ganga rapids, and serene wellness retreats",
    description: "Where the sacred Ganga emerges from the Himalayas, Rishikesh offers thrilling white-water rafting, forested mountain trails, yoga ashrams, and atmospheric evening Ganga Aarti.",
    bestTimeToVisit: "Sep - Apr",
    idealDuration: "3 Days",
    avgFlightPrice: 4100,
    avgHotelPrice: 5400,
    category: "Forest",
    imageUrl: "/images/destinations/rishikesh.jpg",
    gallery: ["/images/destinations/rishikesh.jpg", "/images/hotels/rishikesh-retreat.jpg"],
    highlights: ["Ganga Aarti at Triveni Ghat", "Shivpuri River Rafting", "Lakshman Jhula", "Rajaji Forest Edge"],
    geometry: { type: "Point", coordinates: [78.2676, 30.0869] },
    suggestedItinerary: [
      { day: 1, title: "Riverside Cafés & Ganga Aarti", activities: ["Cross Ram Jhula", "Beatles Ashram forest walk", "Evening Ganga Aarti at Parmarth Niketan"] },
      { day: 2, title: "Adventure & Forest Trails", activities: ["16km Ganga white-water rafting", "Neer Garh Waterfall hike", "Sunset meditation by the river"] }
    ]
  },
  {
    name: "Andaman Islands",
    slug: "andaman",
    country: "India",
    region: "India",
    airportCode: "IXZ",
    airportName: "Veer Savarkar International Airport",
    tagline: "Turquoise coral reefs, powdery white sands, and tropical rainforests",
    description: "Spread across the Bay of Bengal, the Andaman archipelago is famed for Havelock's Asia-best Radhanagar Beach, vibrant coral snorkeling at Elephant Beach, and historic Port Blair.",
    bestTimeToVisit: "Nov - May",
    idealDuration: "5 Days",
    avgFlightPrice: 8200,
    avgHotelPrice: 7400,
    category: "Beach",
    imageUrl: "/images/destinations/andaman.jpg",
    gallery: ["/images/destinations/andaman.jpg", "/images/hotels/havelock-resort.jpg"],
    highlights: ["Radhanagar Beach", "Elephant Beach Coral Reef", "Cellular Jail Light Show", "Neil Island"],
    geometry: { type: "Point", coordinates: [92.7265, 11.6234] },
    suggestedItinerary: [
      { day: 1, title: "Port Blair & Cellular Jail", activities: ["Arrival & Corbyn's Cove", "Cellular Jail heritage tour", "Evening Sound & Light Show"] },
      { day: 2, title: "Havelock Island & Radhanagar", activities: ["Catamaran ferry to Swaraj Dweep", "Scuba / Snorkel at Elephant Beach", "Sunset at Radhanagar Beach"] }
    ]
  },
  {
    name: "Gulmarg, Kashmir",
    slug: "gulmarg",
    country: "India",
    region: "India",
    airportCode: "SXR",
    airportName: "Sheikh ul-Alam International Airport",
    tagline: "Powder-snow ski slopes, high-altitude Gondola, and alpine meadows",
    description: "Known as the 'Meadow of Flowers' in summer and India's premier ski destination in winter, Gulmarg's two-stage Gondola lifts visitors to nearly 4,000 meters on Apharwat Peak.",
    bestTimeToVisit: "Dec - Apr",
    idealDuration: "4 Days",
    avgFlightPrice: 6700,
    avgHotelPrice: 8900,
    category: "Snow",
    imageUrl: "/images/destinations/gulmarg.jpg",
    gallery: ["/images/destinations/gulmarg.jpg", "/images/hotels/gulmarg-resort.jpg"],
    highlights: ["Gulmarg Gondola Phase 2", "Apharwat Peak Skiing", "St. Mary's Church", "Drung Waterfall"],
    geometry: { type: "Point", coordinates: [74.3805, 34.0484] },
    suggestedItinerary: [
      { day: 1, title: "Alpine Arrival & Snow Meadow", activities: ["Drive from Srinagar through pine forests", "Check-in at mountain lodge", "Evening Kahwa by the fireplace"] },
      { day: 2, title: "Gulmarg Gondola & Apharwat", activities: ["Ride Gondola Phase 1 & 2", "Snowboarding / skiing lessons", "Hot Kashmiri Rogan Josh dinner"] }
    ]
  },
  {
    name: "Mumbai",
    slug: "mumbai",
    country: "India",
    region: "India",
    airportCode: "BOM",
    airportName: "Chhatrapati Shivaji Maharaj International Airport",
    tagline: "Art Deco boulevards, sea-facing promenades, and iconic heritage luxury",
    description: "India's financial and cultural powerhouse combines Victorian Gothic architecture in South Mumbai, sunset walks along Marine Drive, and legendary hospitality overlooking the Gateway of India.",
    bestTimeToVisit: "Nov - Feb",
    idealDuration: "3 Days",
    avgFlightPrice: 4300,
    avgHotelPrice: 11500,
    category: "City",
    imageUrl: "/images/destinations/mumbai.jpg",
    gallery: ["/images/destinations/mumbai.jpg", "/images/hotels/taj-mahal-palace.jpg"],
    highlights: ["Gateway of India", "Marine Drive", "Elephanta Caves", "Colaba Causeway & Bandra"],
    geometry: { type: "Point", coordinates: [72.8777, 19.076] },
    suggestedItinerary: [
      { day: 1, title: "South Mumbai Heritage", activities: ["Gateway of India & Colaba", "Chhatrapati Shivaji Maharaj Vastu Sangrahalaya", "Sunset on Marine Drive"] },
      { day: 2, title: "Elephanta & Bandra", activities: ["Morning ferry to Elephanta Caves", "Kala Ghoda cafés", "Evening Bandra-Worli Sea Link drive"] }
    ]
  },
  {
    name: "New Delhi",
    slug: "delhi",
    country: "India",
    region: "India",
    airportCode: "DEL",
    airportName: "Indira Gandhi International Airport",
    tagline: "Grand Lutyens boulevards, UNESCO tombs, and vibrant culinary streets",
    description: "From the sweeping lawns of India Gate and Humayun's Tomb to Chandni Chowk's spice markets and Khan Market boutiques, New Delhi is both a living museum and a modern metropolis.",
    bestTimeToVisit: "Oct - Mar",
    idealDuration: "3 Days",
    avgFlightPrice: 3800,
    avgHotelPrice: 9200,
    category: "City",
    imageUrl: "/images/destinations/delhi.jpg",
    gallery: ["/images/destinations/delhi.jpg", "/images/hotels/imperial-delhi.jpg"],
    highlights: ["India Gate & Kartavya Path", "Humayun's Tomb", "Qutub Minar", "Old Delhi Food Walk"],
    geometry: { type: "Point", coordinates: [77.209, 28.6139] },
    suggestedItinerary: [
      { day: 1, title: "Imperial & Old Delhi", activities: ["Red Fort & Jama Masjid", "Chandni Chowk rickshaw & street food", "Evening stroll at India Gate"] },
      { day: 2, title: "Monuments & Lodhi Gardens", activities: ["Humayun's Tomb sunrise", "Qutub Minar complex", "Art walk in Lodhi Colony & Khan Market"] }
    ]
  },
  {
    name: "Dubai, UAE",
    slug: "dubai",
    country: "United Arab Emirates",
    region: "International",
    airportCode: "DXB",
    airportName: "Dubai International Airport",
    tagline: "Futuristic skyscrapers, golden desert dunes, and beachfront luxury",
    description: "Dubai pairs architectural records like the Burj Khalifa and Palm Jumeirah with traditional souks along Dubai Creek and exhilarating sunset desert safaris.",
    bestTimeToVisit: "Nov - Mar",
    idealDuration: "4 - 5 Days",
    avgFlightPrice: 18500,
    avgHotelPrice: 19500,
    category: "City",
    imageUrl: "/images/destinations/dubai.jpg",
    gallery: ["/images/destinations/dubai.jpg", "/images/hotels/burj-al-arab.jpg", "/images/hotels/atlantis-palm.jpg"],
    highlights: ["Burj Khalifa At The Top", "Palm Jumeirah", "Desert Dune Safari", "Museum of the Future"],
    geometry: { type: "Point", coordinates: [55.2708, 25.2048] },
    suggestedItinerary: [
      { day: 1, title: "Downtown Dubai & Burj Khalifa", activities: ["Museum of the Future", "Dubai Mall & Aquarium", "Burj Khalifa observation deck & Fountain show"] },
      { day: 2, title: "Palm Jumeirah & Desert Safari", activities: ["Morning at Atlantis Aquaventure", "Afternoon red-dune bashing", "BBQ dinner under desert stars"] }
    ]
  },
  {
    name: "Bali, Indonesia",
    slug: "bali",
    country: "Indonesia",
    region: "International",
    airportCode: "DPS",
    airportName: "Ngurah Rai International Airport",
    tagline: "Emerald rice terraces, cliffside sea temples, and tropical resorts",
    description: "The Island of the Gods blends Ubud's lush jungle valleys and Tegallalang rice terraces with Uluwatu cliff temples, Tanah Lot sunsets, and Seminyak beach clubs.",
    bestTimeToVisit: "Apr - Oct",
    idealDuration: "5 - 6 Days",
    avgFlightPrice: 24500,
    avgHotelPrice: 11200,
    category: "Beach",
    imageUrl: "/images/destinations/bali.jpg",
    gallery: ["/images/destinations/bali.jpg", "/images/hotels/bali-ubud-resort.jpg"],
    highlights: ["Tanah Lot Temple", "Ubud Rice Terraces", "Uluwatu Cliff Sunset", "Nusa Penida"],
    geometry: { type: "Point", coordinates: [115.1889, -8.4095] },
    suggestedItinerary: [
      { day: 1, title: "Ubud Culture & Rice Terraces", activities: ["Tegallalang Rice Terrace", "Sacred Monkey Forest", "Balinese spa & jungle dining"] },
      { day: 2, title: "Coastal Temples & Sunset", activities: ["Water sports in Tanjung Benoa", "Tanah Lot sunset silhouette", "Seminyak beachfront dinner"] }
    ]
  },
  {
    name: "Paris, France",
    slug: "paris",
    country: "France",
    region: "International",
    airportCode: "CDG",
    airportName: "Charles de Gaulle Airport",
    tagline: "Iconic boulevards, world-class museums, and timeless riverside romance",
    description: "From Eiffel Tower sparkles over the Seine and masterpieces at the Louvre to sunlit Montmartre cafés and patisseries, Paris remains the quintessential European city break.",
    bestTimeToVisit: "Apr - Oct",
    idealDuration: "4 - 5 Days",
    avgFlightPrice: 44000,
    avgHotelPrice: 24000,
    category: "City",
    imageUrl: "/images/destinations/paris.jpg",
    gallery: ["/images/destinations/paris.jpg", "/images/hotels/ritz-paris.jpg"],
    highlights: ["Eiffel Tower", "Louvre Museum", "Seine River Cruise", "Montmartre & Sacré-Cœur"],
    geometry: { type: "Point", coordinates: [2.3522, 48.8566] },
    suggestedItinerary: [
      { day: 1, title: "Eiffel Tower & Seine", activities: ["Trocadéro morning views", "Seine river sightseeing cruise", "Left Bank bistro dinner"] },
      { day: 2, title: "Louvre & Montmartre", activities: ["Louvre Museum highlights", "Tuileries Garden walk", "Sunset steps at Sacré-Cœur"] }
    ]
  },
  {
    name: "Santorini, Greece",
    slug: "santorini",
    country: "Greece",
    region: "International",
    airportCode: "JTR",
    airportName: "Santorini National Airport",
    tagline: "Blue-domed cliffside villages overlooking the volcanic Aegean caldera",
    description: "Perched high above the deep-blue Aegean Sea, Santorini's whitewashed towns of Oia and Fira offer dramatic volcanic beaches, cliffside infinity pools, and legendary sunsets.",
    bestTimeToVisit: "May - Oct",
    idealDuration: "4 Days",
    avgFlightPrice: 49000,
    avgHotelPrice: 22000,
    category: "Beach",
    imageUrl: "/images/destinations/santorini.jpg",
    gallery: ["/images/destinations/santorini.jpg", "/images/hotels/santorini-cliff-hotel.jpg"],
    highlights: ["Oia Caldera Sunset", "Fira to Oia Cliff Walk", "Volcanic Catamaran Cruise", "Red Beach"],
    geometry: { type: "Point", coordinates: [25.4615, 36.3932] },
    suggestedItinerary: [
      { day: 1, title: "Fira & Oia Caldera", activities: ["Check-in to cliffside suite", "Walk the Fira-Imerovigli path", "Golden-hour sunset in Oia"] },
      { day: 2, title: "Aegean Catamaran Sail", activities: ["Sail past Red & White beaches", "Swim in volcanic hot springs", "Fresh Greek seafood on board"] }
    ]
  },
  {
    name: "Zermatt, Switzerland",
    slug: "zermatt",
    country: "Switzerland",
    region: "International",
    airportCode: "ZRH",
    airportName: "Zurich Airport (with Glacier Express rail)",
    tagline: "Car-free alpine village beneath the iconic pyramid of the Matterhorn",
    description: "Surrounded by 4,000-meter Swiss Alpine peaks, Zermatt pairs year-round glacier skiing and Gornergrat cogwheel trains with cozy timber chalets and fondue restaurants.",
    bestTimeToVisit: "Dec - Apr & Jul - Sep",
    idealDuration: "4 Days",
    avgFlightPrice: 48000,
    avgHotelPrice: 26000,
    category: "Snow",
    imageUrl: "/images/destinations/zermatt.jpg",
    gallery: ["/images/destinations/zermatt.jpg", "/images/hotels/badrutts-palace.jpg"],
    highlights: ["Matterhorn Glacier Paradise", "Gornergrat Railway", "Car-free Alpine Village", "Riffelsee Lake"],
    geometry: { type: "Point", coordinates: [7.7491, 46.0207] },
    suggestedItinerary: [
      { day: 1, title: "Zermatt Village & Sunnegga", activities: ["Scenic mountain train arrival", "Bahnhofstrasse stroll", "Matterhorn sunset viewpoint"] },
      { day: 2, title: "Gornergrat & Glacier Paradise", activities: ["Gornergrat cogwheel summit ride", "Alpine snow trail", "Swiss cheese fondue dinner"] }
    ]
  },
  {
    name: "Singapore",
    slug: "singapore",
    country: "Singapore",
    region: "International",
    airportCode: "SIN",
    airportName: "Singapore Changi Airport",
    tagline: "Futuristic Supertree gardens, skyline infinity pools, and hawker culture",
    description: "A dazzling island city-state where lush botanical domes, Sentosa beaches, and architectural icons like Marina Bay Sands meet Michelin-starred hawker stalls.",
    bestTimeToVisit: "Feb - Jul",
    idealDuration: "4 Days",
    avgFlightPrice: 19800,
    avgHotelPrice: 18500,
    category: "City",
    imageUrl: "/images/destinations/singapore.jpg",
    gallery: ["/images/destinations/singapore.jpg", "/images/hotels/marina-bay-sands.jpg", "/images/hotels/raffles-singapore.jpg"],
    highlights: ["Marina Bay Sands SkyPark", "Gardens by the Bay", "Sentosa Island", "Jewel Changi Rain Vortex"],
    geometry: { type: "Point", coordinates: [103.8198, 1.3521] },
    suggestedItinerary: [
      { day: 1, title: "Marina Bay & Supertrees", activities: ["Cloud Forest & Flower Dome", "Marina Bay Sands SkyPark", "Spectra light & water show"] },
      { day: 2, title: "Sentosa & Heritage Quarters", activities: ["Universal Studios / S.E.A. Aquarium", "Chinatown & Little India walk", "Satay at Lau Pa Sat"] }
    ]
  }
];

const hotelsData = [
  {
    title: "Taj Lake Palace, Udaipur",
    description: "Floating in the middle of Lake Pichola with panoramic views of the City Palace and Aravalli Hills, this 18th-century white-marble palace offers private boat arrivals, royal butler service, and courtyard pools.",
    imageUrl: "/images/hotels/taj-lake-palace.jpg",
    destinationImage: "/images/destinations/udaipur.jpg",
    price: 34500,
    location: "Lake Pichola, Udaipur",
    city: "Udaipur",
    state: "Rajasthan",
    country: "India",
    airportCode: "UDR",
    category: "Historical",
    propertyType: "Heritage Palace",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1840,
    amenities: ["Lakefront Pool", "Jiva Spa Boat", "Private Jetty", "Royal Butler", "Breakfast Included", "Free WiFi"],
    highlights: ["Built in 1746 on Jag Niwas Island", "Private boat transfer from Badi Pal", "Neel Kamal royal dining"],
    nearbyAttractions: [
      { name: "City Palace Udaipur", distance: "0.9 km", kind: "Palace" },
      { name: "Jag Mandir", distance: "0.7 km", kind: "Island Monument" },
      { name: "Maharana Pratap Airport", distance: "24 km", kind: "Airport" }
    ],
    coordinates: [73.6801, 24.5754]
  },
  {
    title: "Rambagh Palace, Jaipur",
    description: "Known as the 'Jewel of Jaipur', the former residence of the Maharaja of Jaipur features sprawling Mughal gardens, hand-carved marble corridors, vintage car rides, and Peacock Suites.",
    imageUrl: "/images/hotels/rambagh-palace.jpg",
    destinationImage: "/images/destinations/jaipur.jpg",
    price: 32000,
    location: "Bhawani Singh Road, Jaipur",
    city: "Jaipur",
    state: "Rajasthan",
    country: "India",
    airportCode: "JAI",
    category: "Historical",
    propertyType: "Heritage Palace",
    starRating: 5,
    rating: 4.9,
    reviewCount: 2150,
    amenities: ["Indoor & Outdoor Pools", "Jiva Grande Spa", "47-Acre Gardens", "Breakfast Included", "Airport Limousine", "Free WiFi"],
    highlights: ["Former residence of Maharaja Sawai Man Singh II", "Suvarna Mahal dining hall", "Royal heritage walk"],
    nearbyAttractions: [
      { name: "Hawa Mahal", distance: "4.8 km", kind: "Landmark" },
      { name: "Albert Hall Museum", distance: "2.9 km", kind: "Museum" },
      { name: "Jaipur International Airport", distance: "9.5 km", kind: "Airport" }
    ],
    coordinates: [75.8082, 26.8982]
  },
  {
    title: "The Taj Mahal Palace, Mumbai",
    description: "Mumbai's flagship sea-facing landmark since 1903, standing majestically beside the Gateway of India with sweeping Arabian Sea views, iconic Dome suites, and legendary dining.",
    imageUrl: "/images/hotels/taj-mahal-palace.jpg",
    destinationImage: "/images/destinations/mumbai.jpg",
    price: 26500,
    location: "Apollo Bunder, Colaba, Mumbai",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    airportCode: "BOM",
    category: "City",
    propertyType: "Iconic Luxury Hotel",
    starRating: 5,
    rating: 4.9,
    reviewCount: 4320,
    amenities: ["Arabian Sea View", "Outdoor Pool", "J Wellness Circle", "Wasabi by Morimoto", "Breakfast Included", "Free WiFi"],
    highlights: ["Steps from Gateway of India", "Complimentary Palace Heritage Tour", "Sea Lounge afternoon tea"],
    nearbyAttractions: [
      { name: "Gateway of India", distance: "0.1 km", kind: "Landmark" },
      { name: "Marine Drive", distance: "2.4 km", kind: "Promenade" },
      { name: "Mumbai Airport (BOM)", distance: "26 km", kind: "Airport" }
    ],
    coordinates: [72.8333, 18.9217]
  },
  {
    title: "The Imperial, New Delhi",
    description: "An iconic 1936 Victorian-Art Deco sanctuary on Janpath featuring museum-grade colonial art collections, palm-lined lawns, award-winning Spice Route dining, and serene spa suites.",
    imageUrl: "/images/hotels/imperial-delhi.jpg",
    destinationImage: "/images/destinations/delhi.jpg",
    price: 19800,
    location: "Janpath, Connaught Place, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    airportCode: "DEL",
    category: "City",
    propertyType: "Heritage Luxury Hotel",
    starRating: 5,
    rating: 4.8,
    reviewCount: 1960,
    amenities: ["Heated Outdoor Pool", "Royal Imperial Spa", "4 Fine-Dining Venues", "Breakfast Included", "Fitness Studio", "Free WiFi"],
    highlights: ["5 mins to India Gate & Connaught Place", "5,000+ original art pieces", "Lush palm courtyard"],
    nearbyAttractions: [
      { name: "India Gate", distance: "2.1 km", kind: "Monument" },
      { name: "Connaught Place", distance: "0.6 km", kind: "Shopping" },
      { name: "Indira Gandhi Intl Airport", distance: "15 km", kind: "Airport" }
    ],
    coordinates: [77.2186, 28.6256]
  },
  {
    title: "Taj Fort Aguada Resort & Spa, Goa",
    description: "Built into the 16th-century ramparts of Fort Aguada overlooking Sinquerim Beach and the Arabian Sea, offering sea-facing cottages, lush tropical hills, and sunset infinity pools.",
    imageUrl: "/images/hotels/taj-fort-aguada.jpg",
    destinationImage: "/images/destinations/goa.jpg",
    price: 17500,
    location: "Sinquerim, Candolim, North Goa",
    city: "Goa",
    state: "Goa",
    country: "India",
    airportCode: "GOI",
    category: "Beach",
    propertyType: "Beachfront Resort",
    starRating: 5,
    rating: 4.8,
    reviewCount: 2740,
    amenities: ["Private Beach Access", "Infinity Pool", "Jiva Spa", "Water Sports", "Breakfast Included", "Kids Club"],
    highlights: ["Direct access to Sinquerim Beach", "16th-century Portuguese fort ramparts", "Ocean-view hillside villas"],
    nearbyAttractions: [
      { name: "Fort Aguada Lighthouse", distance: "0.4 km", kind: "Fort" },
      { name: "Candolim Beach", distance: "1.2 km", kind: "Beach" },
      { name: "Goa Airport (GOI)", distance: "36 km", kind: "Airport" }
    ],
    coordinates: [73.7734, 15.4926]
  },
  {
    title: "Umaid Bhawan Palace, Jodhpur",
    description: "Perched on Chittar Hill overlooking the Blue City and Thar Desert fringes, this golden-sandstone Art Deco palace offers royal museum wings, peacock gardens, and subterranean pools.",
    imageUrl: "/images/hotels/umaid-bhawan.jpg",
    destinationImage: "/images/destinations/jaisalmer.jpg",
    price: 38000,
    location: "Circuit House Road, Jodhpur",
    city: "Jodhpur",
    state: "Rajasthan",
    country: "India",
    airportCode: "JSA",
    category: "Desert",
    propertyType: "Royal Palace",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1580,
    amenities: ["Subterranean Zodiac Pool", "Royal Museum", "Peacock Gardens", "Tennis Courts", "Breakfast Included", "Free WiFi"],
    highlights: ["One of the world's largest private residences", "Panoramic views of Mehrangarh Fort", "Champagne heritage walk"],
    nearbyAttractions: [
      { name: "Mehrangarh Fort", distance: "6.2 km", kind: "Fort" },
      { name: "Jaswant Thada", distance: "6.8 km", kind: "Monument" },
      { name: "Jodhpur Airport", distance: "4.5 km", kind: "Airport" }
    ],
    coordinates: [73.0471, 26.2809]
  },
  {
    title: "Taj Falaknuma Palace, Hyderabad",
    description: "Set 2,000 feet above the City of Pearls, this scorpion-shaped palace of the Nizams dazzles with Venetian chandeliers, a 101-seat dining hall, and horse-drawn carriage welcomes.",
    imageUrl: "/images/hotels/falaknuma-palace.jpg",
    destinationImage: "/images/destinations/agra.jpg",
    price: 29500,
    location: "Engine Bowli, Falaknuma, Hyderabad",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    airportCode: "AGR",
    category: "Historical",
    propertyType: "Heritage Palace",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1410,
    amenities: ["Palace Courtyard Pool", "Jiva Spa", "Horse Carriage Arrival", "Sufi Nights", "Breakfast Included", "Free WiFi"],
    highlights: ["Built in 1894 by the Nizam's Prime Minister", "World's longest 101-seat dining table", "Panoramic Hyderabad skyline"],
    nearbyAttractions: [
      { name: "Charminar", distance: "5.2 km", kind: "Monument" },
      { name: "Chowmahalla Palace", distance: "4.6 km", kind: "Palace" },
      { name: "Rajiv Gandhi Intl Airport", distance: "18 km", kind: "Airport" }
    ],
    coordinates: [78.4675, 17.3313]
  },
  {
    title: "Wildflower Hall, Himalayan Resort",
    description: "Surrounded by 22 acres of virgin pine and cedar forests at 8,250 feet near Shimla and Manali routes, boasting an iconic heated infinity whirlpool overlooking snow peaks.",
    imageUrl: "/images/hotels/wildflower-hall.jpg",
    destinationImage: "/images/destinations/manali.jpg",
    price: 24500,
    location: "Charabra, Shimla-Manali Highway",
    city: "Shimla",
    state: "Himachal Pradesh",
    country: "India",
    airportCode: "KUU",
    category: "Mountain",
    propertyType: "Mountain Retreat",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1120,
    amenities: ["Heated Infinity Whirlpool", "Oberoi Spa", "Guided Cedar Walks", "Fireplace Suites", "Breakfast Included", "Free WiFi"],
    highlights: ["8,250 ft elevation in the Himalayas", "Open-air mountain terrace dining", "Private forest picnic trails"],
    nearbyAttractions: [
      { name: "Kufri Alpine Ridge", distance: "3.5 km", kind: "Viewpoint" },
      { name: "The Ridge Shimla", distance: "13 km", kind: "Promenade" }
    ],
    coordinates: [77.245, 31.1195]
  },
  {
    title: "Solang Valley Mountain Chalet, Manali",
    description: "Warm cedar-wood balconies facing towering snow ridges in Solang Valley, complete with roaring bonfires, adventure ski desk, and river-view Himalayan suites.",
    imageUrl: "/images/hotels/manali-chalet.jpg",
    destinationImage: "/images/destinations/manali.jpg",
    price: 6800,
    location: "Solang Valley Road, Manali",
    city: "Manali",
    state: "Himachal Pradesh",
    country: "India",
    airportCode: "KUU",
    category: "Mountain",
    propertyType: "Mountain Chalet",
    starRating: 4,
    rating: 4.7,
    reviewCount: 640,
    amenities: ["Mountain View Balconies", "Bonfire Lounge", "Ski & Trek Desk", "Breakfast Included", "Heated Rooms", "Free WiFi"],
    highlights: ["10 mins to Solang Ropeway", "Panoramic Pir Panjal views", "Authentic Himachali kitchen"],
    nearbyAttractions: [
      { name: "Solang Ropeway", distance: "1.8 km", kind: "Adventure" },
      { name: "Atal Tunnel South Portal", distance: "12 km", kind: "Landmark" },
      { name: "Old Manali", distance: "11 km", kind: "Town" }
    ],
    coordinates: [77.1575, 32.3164]
  },
  {
    title: "Kumarakom Lake Resort, Kerala",
    description: "Nestled on the emerald shores of Vembanad Lake near Munnar and Cochin, featuring traditional heritage villas, meandering pool villas, and private houseboat cruises.",
    imageUrl: "/images/hotels/kumarakom-resort.jpg",
    destinationImage: "/images/destinations/munnar.jpg",
    price: 18900,
    location: "Vembanad Lake, Kumarakom, Kerala",
    city: "Munnar",
    state: "Kerala",
    country: "India",
    airportCode: "COK",
    category: "Forest",
    propertyType: "Backwater Resort",
    starRating: 5,
    rating: 4.8,
    reviewCount: 1690,
    amenities: ["Meandering Pool", "Ayurmana Ayurveda Spa", "Sunset Houseboat", "Breakfast Included", "Lakeside Dining", "Free WiFi"],
    highlights: ["Restored 16th-century Kerala Tharavadus", "Private Vembanad sunset cruise", "25 acres of coconut groves"],
    nearbyAttractions: [
      { name: "Kumarakom Bird Sanctuary", distance: "2.4 km", kind: "Nature" },
      { name: "Vembanad Lake", distance: "0.1 km", kind: "Lake" },
      { name: "Cochin Airport (COK)", distance: "76 km", kind: "Airport" }
    ],
    coordinates: [76.4254, 9.6175]
  },
  {
    title: "Sam Sand Dunes Desert Camp, Jaisalmer",
    description: "Luxury Swiss-tented pavilions amidst the rolling golden dunes of the Thar Desert with camel safaris, Kalbeliya folk performances, and candlelit dune dinners.",
    imageUrl: "/images/hotels/jaisalmer-desert-camp.jpg",
    destinationImage: "/images/destinations/jaisalmer.jpg",
    price: 7400,
    location: "Sam Sand Dunes, Jaisalmer",
    city: "Jaisalmer",
    state: "Rajasthan",
    country: "India",
    airportCode: "JSA",
    category: "Desert",
    propertyType: "Luxury Desert Camp",
    starRating: 4.5,
    rating: 4.7,
    reviewCount: 920,
    amenities: ["Dune Safari Included", "Cultural Evening", "Air-Cooled Luxury Tents", "Breakfast & Dinner", "Bonfire", "Free Parking"],
    highlights: ["Direct access to Sam Sand Dunes", "Sunrise camel ride included", "Stargazing deck"],
    nearbyAttractions: [
      { name: "Sam Sand Dunes", distance: "0.3 km", kind: "Desert" },
      { name: "Jaisalmer Fort", distance: "39 km", kind: "Fort" }
    ],
    coordinates: [70.5177, 26.8286]
  },
  {
    title: "Havelock Island Beach Resort, Andaman",
    description: "Set along white coral sands and turquoise lagoons on Swaraj Dweep (Havelock), offering beachfront cottages, PADI scuba diving, and mangrove kayak tours.",
    imageUrl: "/images/hotels/havelock-resort.jpg",
    destinationImage: "/images/destinations/andaman.jpg",
    price: 9200,
    location: "Govind Nagar Beach, Havelock Island",
    city: "Andaman",
    state: "Andaman & Nicobar",
    country: "India",
    airportCode: "IXZ",
    category: "Beach",
    propertyType: "Island Beach Resort",
    starRating: 4.5,
    rating: 4.7,
    reviewCount: 1180,
    amenities: ["Private Beach", "PADI Dive Center", "Swimming Pool", "Breakfast Included", "Sea-View Deck", "Free WiFi"],
    highlights: ["Steps from turquoise coral waters", "15 mins to Radhanagar Beach", "Fresh island seafood grill"],
    nearbyAttractions: [
      { name: "Radhanagar Beach", distance: "10 km", kind: "Beach" },
      { name: "Elephant Beach", distance: "5.5 km", kind: "Coral Reef" }
    ],
    coordinates: [93.0056, 12.0124]
  },
  {
    title: "The Khyber Himalayan Resort, Gulmarg",
    description: "Sitting at 8,825 feet with direct ski-in/ski-out views of the Apharwat Peaks and steps from the Gulmarg Gondola, featuring heated indoor pools and timber-clad luxury.",
    imageUrl: "/images/hotels/gulmarg-resort.jpg",
    destinationImage: "/images/destinations/gulmarg.jpg",
    price: 22000,
    location: "Hotel Hilltop Road, Gulmarg",
    city: "Gulmarg",
    state: "Jammu & Kashmir",
    country: "India",
    airportCode: "SXR",
    category: "Snow",
    propertyType: "Alpine Ski Resort",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1540,
    amenities: ["Heated Indoor Pool", "L'Occitane Spa", "Ski Concierge", "Gondola Proximity", "Breakfast Included", "Free WiFi"],
    highlights: ["5-minute walk to Gulmarg Gondola", "Floor-to-ceiling snow peak views", "Nouf outdoor snow terrace"],
    nearbyAttractions: [
      { name: "Gulmarg Gondola Base", distance: "0.4 km", kind: "Cable Car" },
      { name: "Apharwat Peak", distance: "4.5 km", kind: "Ski Peak" }
    ],
    coordinates: [74.3842, 34.0491]
  },
  {
    title: "Ganga Kinare Himalayan Retreat, Rishikesh",
    description: "Serene riverside wellness sanctuary beside the sacred emerald Ganga and Rajaji forest hills, offering sunrise yoga decks, private ghat Aarti, and Ayurvedic cuisine.",
    imageUrl: "/images/hotels/rishikesh-retreat.jpg",
    destinationImage: "/images/destinations/rishikesh.jpg",
    price: 7800,
    location: "Veerbhadra Road, Rishikesh",
    city: "Rishikesh",
    state: "Uttarakhand",
    country: "India",
    airportCode: "DED",
    category: "Forest",
    propertyType: "Wellness Retreat",
    starRating: 4.5,
    rating: 4.7,
    reviewCount: 870,
    amenities: ["Private Ganga Ghat", "Morning Yoga", "Ayurvedic Spa", "Rafting Desk", "Breakfast Included", "Free WiFi"],
    highlights: ["Private evening Ganga Aarti", "Overlooks Rajaji National Park", "Complimentary yoga & meditation"],
    nearbyAttractions: [
      { name: "Triveni Ghat", distance: "2.2 km", kind: "Ghat" },
      { name: "Lakshman Jhula", distance: "6.5 km", kind: "Bridge" }
    ],
    coordinates: [78.2932, 30.0884]
  },
  {
    title: "Burj Al Arab Jumeirah, Dubai",
    description: "Dubai's sail-shaped global icon standing on its own man-made island, featuring duplex ocean-view suites, Rolls-Royce transfers, and the cantilevered Skyview Bar.",
    imageUrl: "/images/hotels/burj-al-arab.jpg",
    destinationImage: "/images/destinations/dubai.jpg",
    price: 89000,
    location: "Jumeirah Beach Road, Dubai",
    city: "Dubai",
    state: "Dubai",
    country: "United Arab Emirates",
    airportCode: "DXB",
    category: "Beach",
    propertyType: "Ultra-Luxury Resort",
    starRating: 5,
    rating: 4.9,
    reviewCount: 5120,
    amenities: ["Private Island Beach", "Infinity Terrace Pool", "Talise Spa", "Duplex Suites", "Butler Service", "Free WiFi"],
    highlights: ["Every room is a two-story suite", "SAL infinity pool over the Gulf", "Unlimited Wild Wadi entry"],
    nearbyAttractions: [
      { name: "Jumeirah Beach", distance: "0.3 km", kind: "Beach" },
      { name: "Burj Khalifa", distance: "14 km", kind: "Landmark" },
      { name: "Dubai Intl Airport (DXB)", distance: "27 km", kind: "Airport" }
    ],
    coordinates: [55.1852, 25.1412]
  },
  {
    title: "Atlantis, The Palm, Dubai",
    description: "Crowning the crescent of Palm Jumeirah, this ocean-themed destination resort includes complimentary access to Aquaventure Waterpark, The Lost Chambers Aquarium, and celebrity dining.",
    imageUrl: "/images/hotels/atlantis-palm.jpg",
    destinationImage: "/images/destinations/dubai.jpg",
    price: 34000,
    location: "Crescent Road, Palm Jumeirah, Dubai",
    city: "Dubai",
    state: "Dubai",
    country: "United Arab Emirates",
    airportCode: "DXB",
    category: "Beach",
    propertyType: "Destination Resort",
    starRating: 5,
    rating: 4.8,
    reviewCount: 6890,
    amenities: ["Aquaventure Waterpark", "Lost Chambers Aquarium", "Private Beach", "Nobu & Gordon Ramsay", "Breakfast Included", "Free WiFi"],
    highlights: ["Unlimited Aquaventure Waterpark access", "1.4 km private sandy beach", "Iconic Palm Jumeirah views"],
    nearbyAttractions: [
      { name: "Aquaventure Waterpark", distance: "0.1 km", kind: "Waterpark" },
      { name: "The Pointe Palm", distance: "2.5 km", kind: "Waterfront" }
    ],
    coordinates: [55.1171, 25.1304]
  },
  {
    title: "Marina Bay Sands, Singapore",
    description: "Home to the world's largest rooftop infinity pool 57 floors above Singapore's skyline, integrated with Gardens by the Bay, luxury shopping, and panoramic SkyPark views.",
    imageUrl: "/images/hotels/marina-bay-sands.jpg",
    destinationImage: "/images/destinations/singapore.jpg",
    price: 42000,
    location: "10 Bayfront Avenue, Singapore",
    city: "Singapore",
    state: "Singapore",
    country: "Singapore",
    airportCode: "SIN",
    category: "City",
    propertyType: "Iconic Skyscraper Hotel",
    starRating: 5,
    rating: 4.9,
    reviewCount: 8450,
    amenities: ["Level 57 Infinity Pool", "Sands SkyPark", "Banyan Tree Spa", "Direct MRT Link", "Michelin Dining", "Free WiFi"],
    highlights: ["Exclusive guest access to rooftop Infinity Pool", "Connected to Gardens by the Bay", "20 mins from Changi Airport"],
    nearbyAttractions: [
      { name: "Gardens by the Bay", distance: "0.4 km", kind: "Gardens" },
      { name: "Merlion Park", distance: "1.1 km", kind: "Landmark" }
    ],
    coordinates: [103.8607, 1.2834]
  },
  {
    title: "Raffles Hotel, Singapore",
    description: "A 1887 colonial-era grand dame restored to timeless splendour, famous for all-suite veranda accommodations, lush tropical courtyards, and the original Singapore Sling at Long Bar.",
    imageUrl: "/images/hotels/raffles-singapore.jpg",
    destinationImage: "/images/destinations/singapore.jpg",
    price: 54000,
    location: "1 Beach Road, Singapore",
    city: "Singapore",
    state: "Singapore",
    country: "Singapore",
    airportCode: "SIN",
    category: "Historical",
    propertyType: "Heritage Grand Hotel",
    starRating: 5,
    rating: 4.9,
    reviewCount: 2340,
    amenities: ["All-Suite Verandas", "24-Hr Raffles Butler", "Raffles Spa", "Courtyard Pool", "Breakfast Included", "Free WiFi"],
    highlights: ["National Monument built in 1887", "Birthplace of the Singapore Sling", "Personal butler service"],
    nearbyAttractions: [
      { name: "National Gallery Singapore", distance: "0.6 km", kind: "Museum" },
      { name: "Marina Bay", distance: "1.3 km", kind: "Waterfront" }
    ],
    coordinates: [103.8545, 1.2949]
  },
  {
    title: "Hôtel Ritz Paris, France",
    description: "Overlooking Place Vendôme since 1898, the Ritz Paris pairs Belle Époque grandeur, serene private gardens, the Ritz Club & Spa, and legendary Hemingway Bar hospitality.",
    imageUrl: "/images/hotels/ritz-paris.jpg",
    destinationImage: "/images/destinations/paris.jpg",
    price: 95000,
    location: "15 Place Vendôme, 75001 Paris",
    city: "Paris",
    state: "Île-de-France",
    country: "France",
    airportCode: "CDG",
    category: "City",
    propertyType: "Palace Hotel",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1790,
    amenities: ["Neoclassical Indoor Pool", "Ritz Club Spa", "Private French Garden", "Bar Hemingway", "Breakfast Included", "Free WiFi"],
    highlights: ["5 mins walk to Louvre & Tuileries", "Iconic Place Vendôme address", "Ritz Escoffier culinary heritage"],
    nearbyAttractions: [
      { name: "Louvre Museum", distance: "0.8 km", kind: "Museum" },
      { name: "Eiffel Tower", distance: "3.1 km", kind: "Landmark" }
    ],
    coordinates: [2.3289, 48.8681]
  },
  {
    title: "Badrutt's Palace Hotel, Swiss Alps",
    description: "A fairytale Alpine castle overlooking Lake St. Moritz and Engadin snow peaks near Zermatt rail connections, featuring heated outdoor infinity pools in the snow and Michelin dining.",
    imageUrl: "/images/hotels/badrutts-palace.jpg",
    destinationImage: "/images/destinations/zermatt.jpg",
    price: 68000,
    location: "Via Serlas 27, St. Moritz",
    city: "Zermatt",
    state: "Graubünden / Valais",
    country: "Switzerland",
    airportCode: "ZRH",
    category: "Snow",
    propertyType: "Alpine Palace Hotel",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1320,
    amenities: ["Heated Alpine Infinity Pool", "Palace Wellness Spa", "Ski Concierge", "Ice Rink", "Breakfast Included", "Free WiFi"],
    highlights: ["Alpine landmark since 1896", "Heated outdoor pool amidst snow", "Rolls-Royce station transfers"],
    nearbyAttractions: [
      { name: "Corviglia Ski Area", distance: "0.6 km", kind: "Ski Resort" },
      { name: "Lake St. Moritz", distance: "0.2 km", kind: "Lake" }
    ],
    coordinates: [9.8424, 46.4979]
  },
  {
    title: "Fairmont Banff Springs, Rockies",
    description: "Known as the 'Castle in the Rockies' inside Banff National Park, offering steaming outdoor mineral pools surrounded by snow-dusted pine forests and glacial rivers.",
    imageUrl: "/images/hotels/fairmont-banff.jpg",
    destinationImage: "/images/destinations/zermatt.jpg",
    price: 41000,
    location: "405 Spray Avenue, Banff",
    city: "Banff",
    state: "Alberta",
    country: "Canada",
    airportCode: "ZRH",
    category: "Snow",
    propertyType: "Mountain Castle Resort",
    starRating: 5,
    rating: 4.8,
    reviewCount: 3890,
    amenities: ["Heated Outdoor Pool", "Fairmont Spa", "Championship Golf", "Ski Shuttle", "Breakfast Included", "Free WiFi"],
    highlights: ["UNESCO World Heritage National Park setting", "1888 Scottish Baronial castle", "Bow Valley views"],
    nearbyAttractions: [
      { name: "Bow Falls", distance: "0.5 km", kind: "Waterfall" },
      { name: "Banff Gondola", distance: "3.1 km", kind: "Cable Car" }
    ],
    coordinates: [-115.5621, 51.1643]
  },
  {
    title: "The Savoy, London",
    description: "Set on the Northbank of the River Thames between Covent Garden and Trafalgar Square, celebrating Edwardian & Art Deco elegance with Kaspar's and the American Bar.",
    imageUrl: "/images/hotels/savoy-london.jpg",
    destinationImage: "/images/destinations/paris.jpg",
    price: 52000,
    location: "Strand, London WC2R 0EZ",
    city: "London",
    state: "England",
    country: "United Kingdom",
    airportCode: "CDG",
    category: "City",
    propertyType: "Historic Luxury Hotel",
    starRating: 5,
    rating: 4.8,
    reviewCount: 3120,
    amenities: ["Beauty & Fitness Pool", "Savoy Butler", "Afternoon Tea", "American Bar", "Breakfast Included", "Free WiFi"],
    highlights: ["Overlooks River Thames", "Walk to West End & Covent Garden", "Iconic Thames Foyer Tea"],
    nearbyAttractions: [
      { name: "Covent Garden", distance: "0.3 km", kind: "District" },
      { name: "London Eye", distance: "1.1 km", kind: "Landmark" }
    ],
    coordinates: [-0.1204, 51.51]
  },
  {
    title: "Ubud Jungle & Rice Terrace Villa, Bali",
    description: "Private tropical pool villas cantilevered above Ubud's emerald rice terraces and sacred river gorges, offering floating breakfasts, Balinese healing rituals, and temple tours.",
    imageUrl: "/images/hotels/bali-ubud-resort.jpg",
    destinationImage: "/images/destinations/bali.jpg",
    price: 14500,
    location: "Jalan Raya Payangan, Ubud, Bali",
    city: "Bali",
    state: "Bali",
    country: "Indonesia",
    airportCode: "DPS",
    category: "Forest",
    propertyType: "Jungle Pool Villa",
    starRating: 5,
    rating: 4.8,
    reviewCount: 1640,
    amenities: ["Private Infinity Plunge Pool", "Floating Breakfast", "Jungle Yoga Shala", "Spa Pavilion", "Airport Shuttle", "Free WiFi"],
    highlights: ["Overlooks Ubud river canopy", "Complimentary daily yoga", "15 mins to Tegallalang Rice Terraces"],
    nearbyAttractions: [
      { name: "Tegallalang Rice Terrace", distance: "7.5 km", kind: "Nature" },
      { name: "Ubud Palace", distance: "9 km", kind: "Landmark" }
    ],
    coordinates: [115.2625, -8.4694]
  },
  {
    title: "Oia Caldera Cliff Suites, Santorini",
    description: "Traditional whitewashed cave suites carved into Oia's volcanic cliffs with heated infinity plunge pools overlooking the Aegean Sea and Santorini's world-famous sunset.",
    imageUrl: "/images/hotels/santorini-cliff-hotel.jpg",
    destinationImage: "/images/destinations/santorini.jpg",
    price: 28500,
    location: "Nikolaou Nomikou, Oia, Santorini",
    city: "Santorini",
    state: "South Aegean",
    country: "Greece",
    airportCode: "JTR",
    category: "Beach",
    propertyType: "Cliffside Boutique Hotel",
    starRating: 5,
    rating: 4.9,
    reviewCount: 1480,
    amenities: ["Caldera Plunge Pool", "Sunset Terrace", "Champagne Breakfast", "Port Transfer", "Spa Cave", "Free WiFi"],
    highlights: ["Front-row Oia sunset caldera view", "Fresh Mediterranean terrace breakfast", "Steps to blue-domed churches"],
    nearbyAttractions: [
      { name: "Oia Castle Viewpoint", distance: "0.3 km", kind: "Viewpoint" },
      { name: "Amoudi Bay", distance: "0.7 km", kind: "Harbor" }
    ],
    coordinates: [25.3755, 36.4618]
  }
];

const flightsData = [
  // DEL <-> GOI
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2041", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Goa", toCode: "GOI", toAirport: "Goa Intl Airport", departureTime: "06:15", arrivalTime: "08:50", duration: "2h 35m", durationMinutes: 155, stops: 0, stopInfo: "Non-stop", priceEconomy: 4890, priceBusiness: 13200, aircraft: "Airbus A321neo" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-885", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Goa", toCode: "GOI", toAirport: "Goa Intl Airport", departureTime: "10:45", arrivalTime: "13:25", duration: "2h 40m", durationMinutes: 160, stops: 0, stopInfo: "Non-stop", priceEconomy: 5450, priceBusiness: 16800, aircraft: "Airbus A320neo" },
  { airline: "Akasa Air", airlineCode: "QP", flightNumber: "QP-1342", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Goa", toCode: "GOI", toAirport: "Goa Intl Airport", departureTime: "16:20", arrivalTime: "19:00", duration: "2h 40m", durationMinutes: 160, stops: 0, stopInfo: "Non-stop", priceEconomy: 4650, priceBusiness: 12400, aircraft: "Boeing 737 MAX" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-519", fromCity: "Goa", fromCode: "GOI", fromAirport: "Goa Intl Airport", toCity: "New Delhi", toCode: "DEL", toAirport: "Indira Gandhi Intl Airport", departureTime: "14:10", arrivalTime: "16:50", duration: "2h 40m", durationMinutes: 160, stops: 0, stopInfo: "Non-stop", priceEconomy: 4950, priceBusiness: 13500, aircraft: "Airbus A320neo" },

  // BOM <-> GOI
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-5321", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "Goa", toCode: "GOI", toAirport: "Goa Intl Airport", departureTime: "07:30", arrivalTime: "08:45", duration: "1h 15m", durationMinutes: 75, stops: 0, stopInfo: "Non-stop", priceEconomy: 3190, priceBusiness: 9400, aircraft: "Airbus A320neo" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-663", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "Goa", toCode: "GOI", toAirport: "Goa Intl Airport", departureTime: "18:05", arrivalTime: "19:20", duration: "1h 15m", durationMinutes: 75, stops: 0, stopInfo: "Non-stop", priceEconomy: 3650, priceBusiness: 11200, aircraft: "Airbus A320" },

  // DEL <-> BOM
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-865", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Mumbai", toCode: "BOM", toAirport: "Chhatrapati Shivaji Intl", departureTime: "08:00", arrivalTime: "10:15", duration: "2h 15m", durationMinutes: 135, stops: 0, stopInfo: "Non-stop", priceEconomy: 4980, priceBusiness: 17500, aircraft: "Boeing 787 Dreamliner" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2104", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Mumbai", toCode: "BOM", toAirport: "Chhatrapati Shivaji Intl", departureTime: "13:30", arrivalTime: "15:45", duration: "2h 15m", durationMinutes: 135, stops: 0, stopInfo: "Non-stop", priceEconomy: 4450, priceBusiness: 13900, aircraft: "Airbus A321neo" },
  { airline: "Akasa Air", airlineCode: "QP", flightNumber: "QP-1120", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "New Delhi", toCode: "DEL", toAirport: "Indira Gandhi Intl Airport", departureTime: "19:15", arrivalTime: "21:30", duration: "2h 15m", durationMinutes: 135, stops: 0, stopInfo: "Non-stop", priceEconomy: 4320, priceBusiness: 12900, aircraft: "Boeing 737 MAX" },

  // DEL <-> IXL (Leh-Ladakh)
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2093", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Leh-Ladakh", toCode: "IXL", toAirport: "Kushok Bakula Rimpochee", departureTime: "06:30", arrivalTime: "07:55", duration: "1h 25m", durationMinutes: 85, stops: 0, stopInfo: "Non-stop", priceEconomy: 6850, priceBusiness: 18400, aircraft: "Airbus A320neo" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-445", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Leh-Ladakh", toCode: "IXL", toAirport: "Kushok Bakula Rimpochee", departureTime: "09:20", arrivalTime: "10:45", duration: "1h 25m", durationMinutes: 85, stops: 0, stopInfo: "Non-stop", priceEconomy: 7600, priceBusiness: 21500, aircraft: "Airbus A320" },

  // DEL <-> UDR / JAI / SXR / KUU / DED
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2182", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Udaipur", toCode: "UDR", toAirport: "Maharana Pratap Airport", departureTime: "11:10", arrivalTime: "12:30", duration: "1h 20m", durationMinutes: 80, stops: 0, stopInfo: "Non-stop", priceEconomy: 4390, priceBusiness: 12600, aircraft: "Airbus A320neo" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-471", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Udaipur", toCode: "UDR", toAirport: "Maharana Pratap Airport", departureTime: "15:40", arrivalTime: "17:05", duration: "1h 25m", durationMinutes: 85, stops: 0, stopInfo: "Non-stop", priceEconomy: 4850, priceBusiness: 14500, aircraft: "Airbus A320" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2451", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Jaipur", toCode: "JAI", toAirport: "Jaipur Intl Airport", departureTime: "07:45", arrivalTime: "08:45", duration: "1h 00m", durationMinutes: 60, stops: 0, stopInfo: "Non-stop", priceEconomy: 3250, priceBusiness: 9800, aircraft: "ATR 72 / A320" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-825", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Gulmarg / Srinagar", toCode: "SXR", toAirport: "Srinagar Intl Airport", departureTime: "10:15", arrivalTime: "11:50", duration: "1h 35m", durationMinutes: 95, stops: 0, stopInfo: "Non-stop", priceEconomy: 5980, priceBusiness: 16200, aircraft: "Airbus A320neo" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2311", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Manali / Kullu", toCode: "KUU", toAirport: "Bhuntar Airport", departureTime: "07:10", arrivalTime: "08:30", duration: "1h 20m", durationMinutes: 80, stops: 0, stopInfo: "Non-stop", priceEconomy: 6250, priceBusiness: 14800, aircraft: "ATR 72-600" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2156", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Rishikesh / Dehradun", toCode: "DED", toAirport: "Jolly Grant Airport", departureTime: "12:15", arrivalTime: "13:15", duration: "1h 00m", durationMinutes: 60, stops: 0, stopInfo: "Non-stop", priceEconomy: 3650, priceBusiness: 10200, aircraft: "Airbus A320neo" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-2619", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Jaisalmer", toCode: "JSA", toAirport: "Jaisalmer Airport", departureTime: "11:55", arrivalTime: "13:35", duration: "1h 40m", durationMinutes: 100, stops: 0, stopInfo: "Non-stop", priceEconomy: 4890, priceBusiness: 13400, aircraft: "Airbus A320" },

  // BLR / BOM -> COK, IXZ, UDR, JAI
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-6412", fromCity: "Bengaluru", fromCode: "BLR", fromAirport: "Kempegowda Intl Airport", toCity: "Munnar / Kochi", toCode: "COK", toAirport: "Cochin Intl Airport", departureTime: "06:50", arrivalTime: "08:05", duration: "1h 15m", durationMinutes: 75, stops: 0, stopInfo: "Non-stop", priceEconomy: 3450, priceBusiness: 10500, aircraft: "Airbus A320neo" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-581", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Munnar / Kochi", toCode: "COK", toAirport: "Cochin Intl Airport", departureTime: "14:20", arrivalTime: "17:35", duration: "3h 15m", durationMinutes: 195, stops: 0, stopInfo: "Non-stop", priceEconomy: 5490, priceBusiness: 17900, aircraft: "Airbus A321neo" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-6182", fromCity: "Bengaluru", fromCode: "BLR", fromAirport: "Kempegowda Intl Airport", toCity: "Andaman Islands", toCode: "IXZ", toAirport: "Veer Savarkar Intl Airport", departureTime: "05:45", arrivalTime: "08:25", duration: "2h 40m", durationMinutes: 160, stops: 0, stopInfo: "Non-stop", priceEconomy: 7950, priceBusiness: 21000, aircraft: "Airbus A320neo" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-787", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Andaman Islands", toCode: "IXZ", toAirport: "Veer Savarkar Intl Airport", departureTime: "07:05", arrivalTime: "12:15", duration: "5h 10m", durationMinutes: 310, stops: 1, stopInfo: "1 Stop (Kolkata)", priceEconomy: 8650, priceBusiness: 24500, aircraft: "Airbus A321" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-5133", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "Udaipur", toCode: "UDR", toAirport: "Maharana Pratap Airport", departureTime: "09:10", arrivalTime: "10:40", duration: "1h 30m", durationMinutes: 90, stops: 0, stopInfo: "Non-stop", priceEconomy: 4290, priceBusiness: 12900, aircraft: "Airbus A320neo" },
  { airline: "Akasa Air", airlineCode: "QP", flightNumber: "QP-1518", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "Jaipur", toCode: "JAI", toAirport: "Jaipur Intl Airport", departureTime: "16:40", arrivalTime: "18:30", duration: "1h 50m", durationMinutes: 110, stops: 0, stopInfo: "Non-stop", priceEconomy: 4120, priceBusiness: 11900, aircraft: "Boeing 737 MAX" },

  // International Routes: DXB, SIN, DPS, CDG, JTR, ZRH
  { airline: "Emirates", airlineCode: "EK", flightNumber: "EK-511", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Dubai", toCode: "DXB", toAirport: "Dubai Intl Airport", departureTime: "04:10", arrivalTime: "06:25", duration: "3h 45m", durationMinutes: 225, stops: 0, stopInfo: "Non-stop", priceEconomy: 18900, priceBusiness: 58000, checkInBaggage: "30 Kgs", aircraft: "Boeing 777-300ER" },
  { airline: "Emirates", airlineCode: "EK", flightNumber: "EK-501", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "Dubai", toCode: "DXB", toAirport: "Dubai Intl Airport", departureTime: "04:30", arrivalTime: "06:10", duration: "3h 10m", durationMinutes: 190, stops: 0, stopInfo: "Non-stop", priceEconomy: 16900, priceBusiness: 52000, checkInBaggage: "30 Kgs", aircraft: "Airbus A380" },
  { airline: "IndiGo", airlineCode: "6E", flightNumber: "6E-1403", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Dubai", toCode: "DXB", toAirport: "Dubai Intl Airport", departureTime: "18:35", arrivalTime: "21:00", duration: "3h 55m", durationMinutes: 235, stops: 0, stopInfo: "Non-stop", priceEconomy: 14200, priceBusiness: 34000, checkInBaggage: "20 Kgs", aircraft: "Airbus A321neo" },
  { airline: "Singapore Airlines", airlineCode: "SQ", flightNumber: "SQ-403", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Singapore", toCode: "SIN", toAirport: "Changi Airport", departureTime: "21:55", arrivalTime: "06:10", duration: "5h 45m", durationMinutes: 345, stops: 0, stopInfo: "Non-stop", priceEconomy: 21500, priceBusiness: 69000, checkInBaggage: "30 Kgs", aircraft: "Airbus A350-900" },
  { airline: "Singapore Airlines", airlineCode: "SQ", flightNumber: "SQ-423", fromCity: "Mumbai", fromCode: "BOM", fromAirport: "Chhatrapati Shivaji Intl", toCity: "Singapore", toCode: "SIN", toAirport: "Changi Airport", departureTime: "23:40", arrivalTime: "07:40", duration: "5h 30m", durationMinutes: 330, stops: 0, stopInfo: "Non-stop", priceEconomy: 19900, priceBusiness: 64000, checkInBaggage: "30 Kgs", aircraft: "Boeing 787-10" },
  { airline: "Batik Air", airlineCode: "OD", flightNumber: "OD-206", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Bali", toCode: "DPS", toAirport: "Ngurah Rai Intl Airport", departureTime: "22:30", arrivalTime: "11:20", duration: "10h 20m", durationMinutes: 620, stops: 1, stopInfo: "1 Stop (Kuala Lumpur)", priceEconomy: 24500, priceBusiness: 58000, checkInBaggage: "25 Kgs", aircraft: "Boeing 737 MAX" },
  { airline: "Singapore Airlines", airlineCode: "SQ", flightNumber: "SQ-403 / 938", fromCity: "Bengaluru", fromCode: "BLR", fromAirport: "Kempegowda Intl Airport", toCity: "Bali", toCode: "DPS", toAirport: "Ngurah Rai Intl Airport", departureTime: "23:05", arrivalTime: "11:50", duration: "10h 15m", durationMinutes: 615, stops: 1, stopInfo: "1 Stop (Singapore)", priceEconomy: 25900, priceBusiness: 71000, checkInBaggage: "30 Kgs", aircraft: "Airbus A350" },
  { airline: "Air France", airlineCode: "AF", flightNumber: "AF-225", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Paris", toCode: "CDG", toAirport: "Charles de Gaulle Airport", departureTime: "01:15", arrivalTime: "07:05", duration: "9h 20m", durationMinutes: 560, stops: 0, stopInfo: "Non-stop", priceEconomy: 43800, priceBusiness: 138000, checkInBaggage: "23 Kgs x 2", aircraft: "Boeing 777-300ER" },
  { airline: "Air India", airlineCode: "AI", flightNumber: "AI-143", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Paris", toCode: "CDG", toAirport: "Charles de Gaulle Airport", departureTime: "13:15", arrivalTime: "18:55", duration: "9h 10m", durationMinutes: 550, stops: 0, stopInfo: "Non-stop", priceEconomy: 41500, priceBusiness: 129000, checkInBaggage: "23 Kgs x 2", aircraft: "Boeing 787-8" },
  { airline: "SWISS", airlineCode: "LX", flightNumber: "LX-147", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Zermatt / Zurich", toCode: "ZRH", toAirport: "Zurich Airport", departureTime: "01:55", arrivalTime: "06:45", duration: "8h 20m", durationMinutes: 500, stops: 0, stopInfo: "Non-stop", priceEconomy: 47900, priceBusiness: 145000, checkInBaggage: "23 Kgs x 2", aircraft: "Airbus A330-300" },
  { airline: "Aegean / Emirates", airlineCode: "A3", flightNumber: "EK-511 / A3", fromCity: "New Delhi", fromCode: "DEL", fromAirport: "Indira Gandhi Intl Airport", toCity: "Santorini", toCode: "JTR", toAirport: "Santorini National Airport", departureTime: "04:10", arrivalTime: "14:40", duration: "13h 00m", durationMinutes: 780, stops: 1, stopInfo: "1 Stop (Dubai / Athens)", priceEconomy: 49200, priceBusiness: 142000, checkInBaggage: "30 Kgs", aircraft: "Boeing 777 / A320" }
];

async function seedData({ reset = false } = {}) {
  let owner = await User.findOne({ role: "owner" });
  if (!owner) {
    owner = await User.register(
      new User({ email: "concierge@exploretheworld.in", username: "explore_concierge", role: "owner" }),
      "Explore@123"
    );
  }

  let reviewer = await User.findOne({ username: "aarav_travels" });
  if (!reviewer) {
    reviewer = await User.register(
      new User({ email: "aarav@traveler.in", username: "aarav_travels", role: "user" }),
      "Travel@123"
    );
  }

  if (reset) {
    await Promise.all([
      Destination.deleteMany({}),
      Listing.deleteMany({}),
      Flight.deleteMany({}),
      Review.deleteMany({})
    ]);
  }

  if ((await Destination.countDocuments()) === 0) {
    await Destination.insertMany(destinationsData);
    console.log(`Seeded ${destinationsData.length} real destinations.`);
  }

  if ((await Flight.countDocuments()) === 0) {
    await Flight.insertMany(flightsData);
    console.log(`Seeded ${flightsData.length} real flights.`);
  }

  if ((await Listing.countDocuments()) === 0) {
    const sampleReviews = [
      { rating: 5, comment: "Absolutely breathtaking property! The views, hospitality, and breakfast spread felt straight out of a travel magazine." },
      { rating: 5, comment: "Seamless check-in, spotless rooms, and unbeatable location near the main attractions. Worth every rupee." }
    ];

    const listingsToInsert = [];
    for (const h of hotelsData) {
      const rev1 = await new Review({ ...sampleReviews[0], author: reviewer._id }).save();
      const rev2 = await new Review({ ...sampleReviews[1], author: reviewer._id }).save();

      listingsToInsert.push({
        title: h.title,
        description: h.description,
        image: { url: h.imageUrl, filename: h.imageUrl.split("/").pop() },
        destinationImage: h.destinationImage,
        gallery: [
          { url: h.imageUrl, caption: h.title },
          { url: h.destinationImage, caption: `${h.city} Destination View` }
        ],
        price: h.price,
        location: h.location,
        city: h.city,
        state: h.state,
        country: h.country,
        airportCode: h.airportCode,
        category: h.category,
        propertyType: h.propertyType,
        starRating: h.starRating,
        rating: h.rating,
        reviewCount: h.reviewCount,
        amenities: h.amenities,
        highlights: h.highlights,
        nearbyAttractions: h.nearbyAttractions,
        freeCancellation: true,
        breakfastIncluded: true,
        owner: owner._id,
        reviews: [rev1._id, rev2._id],
        geometry: { type: "Point", coordinates: h.coordinates }
      });
    }

    await Listing.insertMany(listingsToInsert);
    console.log(`Seeded ${listingsToInsert.length} real hotels & stays with verified real photos.`);
  }
}

async function seedIfEmpty() {
  const destCount = await Destination.countDocuments();
  const listingCount = await Listing.countDocuments();
  const flightCount = await Flight.countDocuments();
  if (destCount === 0 || listingCount === 0 || flightCount === 0) {
    console.log("Empty collections detected; auto-seeding travel catalog...");
    await seedData({ reset: false });
  }
}

if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(MONGO_URL);
      console.log("Connected to MongoDB:", MONGO_URL);
      await seedData({ reset: true });
      await mongoose.connection.close();
      console.log("Database seed complete!");
    } catch (err) {
      console.error("Seed error:", err);
      process.exit(1);
    }
  })();
}

module.exports = { seedIfEmpty };
