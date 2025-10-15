const Joi = require('joi');
const mongoose = require('mongoose');
const { GenreSchema } = require('./Genres');

function validateMovie(movie) {
    const schema = Joi.object({
        title: Joi.string().required().min(1).max(50),
        genreIds: Joi.array().items(Joi.objectId().required()),
        numberInStock: Joi.number().min(0).required(),
        dailyRentalRate: Joi.number().min(0).required(),
    });
    return schema.validate(movie);
}

const MovieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50,
    },
    genre: {
        type: [GenreSchema]
    },
    numberInStock: {
        type: Number,
        required: true,
        min: 0,
        max: 255,
    },
    dailyRentalRate: {
        type: Number,
        min: 0,
        required: true,
        max: 255,
    }
});

const Movies = mongoose.model('Movie', MovieSchema);

module.exports = { Movies, validateMovie };
