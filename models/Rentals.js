const Joi = require("joi");
const mongoose = require("mongoose");
const moment = require("moment");

const rentalSchema = new mongoose.Schema({
	customer: {
        type: new mongoose.Schema({
            _id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'customers',
                required: true,
            },
			name: {
				type: String,
				minlength: 3,
				maxlength: 30,
				required: true,
			},
			isGold: {
				type: Boolean,
				default: false,
			},
			phone: {
				type: String,
				validate: {
					validator: function (v) {
						if (v.length !== 10) return false;
						for (let i = 0; i < v.length; i++) {
							if (v[i] < "0" || v[i] > "9") return false;
						}
						return true;
					},
					message: "Phone number must be only combination of numbers",
				},
				required: true,
			},
        }),
        required: true,
	},
	movie: {
        type: new mongoose.Schema({
            _id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'movies',
                required: true,
            },
			title: {
				type: String,
				required: true,
				minlength: 1,
				maxlength: 50,
			},
			dailyRentalRate: {
				type: Number,
				min: 0,
				required: true,
				max: 255,
			},
        }),
        required: true,
    },
    dateOut: {
        type: Date,
        required: true,
        default: Date.now,
    },
    dateReturned: {
        type: Date,
    },
    rentalFee: {
        type: Number,
        min: 0,
    },
});

function validateRental(rental) {
    const schema = Joi.object({
        customerId: Joi.objectId().required(),
        movieId: Joi.objectId().required(),
    });
    return schema.validate(rental);
}
rentalSchema.statics.lookup = function(customerId, movieId){
	return this.findOne({
		"customer._id": customerId,
		"movie._id": movieId,
	});
}
rentalSchema.methods.return = function () {
	this.dateReturned = new Date();
	const rentalDays = moment().diff(this.dateOut, "days");
	this.rentalFee = rentalDays * this.movie.dailyRentalRate;
}
const Rentals = mongoose.model('Rentals', rentalSchema);
module.exports = { Rentals, validateRental };
