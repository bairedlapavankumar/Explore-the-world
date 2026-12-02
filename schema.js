const Joi = require('joi'); 

module.exports.listingschema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        price: Joi.number().required().min(0),
        image: Joi.string().allow("", null),
        category: Joi.string().valid(
            "Beach", 
            "Mountain", 
            "City", 
            "Desert", 
            "Forest", 
            "Snow", 
            "Historical"
        ).required(), // Validate that category is one of the specified options
        propertyType: Joi.string().allow("", null),
        city: Joi.string().allow("", null),
        amenities: Joi.any(),
        freeCancellation: Joi.any(),
        breakfastIncluded: Joi.any()
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required()
});
