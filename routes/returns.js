const express = require("express");

const auth = require("../middleware/auth");
const { Rentals, validateRental} = require("../models/Rentals");
const { Movies } = require("../models/Movies");
const router = express.Router();
const validate = require("../middleware/validate");


router.post("/", [auth, validate(validateRental)], async (req, res) => {
    const rental = await Rentals.lookup(req.body.customerId, req.body.movieId);
	// const rental = await Rentals.findOne({
	// 	"customer._id": req.body.customerId,
	// 	"movie._id": req.body.movieId,
	// });
	if (!rental) return res.status(404).send("rental not found");
	if (rental.dateReturned)
		return res.status(400).send("movie already returned");
    rental.return();
    await rental.save();
	await Movies.updateOne(
        { _id: req.body.movieId },
		{
            $inc: {
                numberInStock: 1,
			},
		}
	);
	res.send(rental);
});

module.exports = router;
