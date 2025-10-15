const express = require("express");
const { Genre, validateGenre } = require("../models/Genres");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const asyncMiddleware = require("../middleware/async");
const mongoose = require("mongoose");
const router = express.Router();
const validateObjectId = require("../middleware/validateObjectId")
router.get(
	"/",
	asyncMiddleware(async (req, res) => {
		const genres = await Genre.find().sort("name");
		res.send(genres);
	})
);

router.get(
	"/:id",validateObjectId, 
	asyncMiddleware(async (req, res) => {
		const genre = await Genre.findById(req.params.id);
		if (!genre)
			return res
				.status(404)
				.send("The genre with the given ID was not found.");
		res.send(genre);
	})
);

router.post("/", auth, async (req, res) => {
	const { error } = validateGenre(req.body);
	if (error) return res.status(400).send(error.details[0].message);
	try {
		let genre = new Genre(req.body);
		genre = await genre.save();
		res.send(genre);
	} catch (err) {
		res.status(400).send(err.message);
	}
});

router.put("/:id", [auth, validateObjectId], async (req, res) => {
	const { error } = validateGenre(req.body);
	if (error) return res.status(400).send(error.details[0].message);
	try {
		const genre = await Genre.findByIdAndUpdate(
			req.params.id,
			{ name: req.body.name },
			{ new: true }
		);
		if (!genre)
			return res
				.status(404)
				.send("the genre with given id doesnot exist");
		res.send(genre);
	} catch (err) {
		res.status(400).send(err.message);
	}
});

router.delete("/:id", [auth, admin], async (req, res) => {
	try {
		const genre = await Genre.findByIdAndDelete(req.params.id);
		if (!genre)
			return res.status(404).send("genre with given id not found");
		res.send(genre);
	} catch (err) {
		res.status(400).send(err.message);
	}
});

module.exports = router;
