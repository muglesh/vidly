const mongoose = require("mongoose");
const Joi = require("joi");

const GenreSchema = mongoose.Schema({
    name: {
        type: String,
        minlength: 5,
        maxlength: 50,
        required: true,
    },
});

const validateGenre = (genre) => {
	const schema = Joi.object({
		name: Joi.string().min(5).max(50).required(),
	});
	return schema.validate(genre);
};

const Genre = mongoose.model("Genre", GenreSchema);

module.exports = { Genre, validateGenre, GenreSchema };