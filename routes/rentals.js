const express = require('express');
const { Rentals, validateRental } = require('../models/Rentals');
const { Customers } = require('../models/Customers');
const { Movies } = require('../models/Movies');
const mongoose = require('mongoose');
const auth = require("../middleware/auth");
const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const rentals = await Rentals.find();
        res.send(rentals);
    } catch (err) {
        res.status(400).send(err.message);
    }
})

router.get("/:id", async (req, res) => {
    try {
        const rental = await Rentals.findById(req.params.id);
        if (!rental) return res.status(404).send('rental with given Id not found');
        res.send(rental);
    } catch (err) {
        res.status(400).send(err.message);
    }
})

router.post('/', auth, async (req, res) => {
    const { error } = validateRental(req.body);
    if (error)
        return res.status(400).send(error.details[0].message);
    try {
        const customer = await Customers.findById(req.body.customerId);
        let movie = await Movies.findById(req.body.movieId);
        if (!customer)
            return res.status(404).send("customer with given Id not found");
        if (!movie)
            return res.status(404).send("movie with given Id not found");
        if (movie.numberInStock === 0)
            return res.status(400).send("movie out of stock");
        let rental = new Rentals({
            customer: {
                _id: customer._id,
                name: customer.name,
                isGold: customer.isGold,
                phone: customer.phone,
            },
            movie: {
                _id: movie._id,
                title: movie.title,
                dailyRentalRate: movie.dailyRentalRate,
            },
        })
        const session = await mongoose.startSession();
        session.startTransaction();
        rental = await rental.save();
        res.send(rental);
        movie.numberInStock--;
        movie = await movie.save();
        await session.commitTransaction();
    } catch (err) {
        res.status(400).send(err.message);
    }
})

module.exports = router;