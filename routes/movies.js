const express = require("express");
const { Movies, validateMovie } = require("../models/Movies");
const { Genre } = require("../models/Genres");
const auth = require("../middleware/auth");
const router = express.Router();

async function createMovie(body) {
	return new Movies({
		title: body.title,
		genre: await Genre.find({ _id: { $in: [...body.genreIds] } }),
		dailyRentalRate: body.dailyRentalRate,
		numberInStock: body.numberInStock,
	});
}
router.get("/", async (req, res) => {
	try {
        const movies = await Movies.find();
		res.send(movies);
	} catch (error) {
		res.status(400).send(error.message);
	}
});
router.get("/:id", async (req, res) => {
	try {
		const movie = await Movies.findById(req.params.id);
		if (!movie)
			return res.status(404).send("movie with given id not found");
		res.send(movie);
	} catch (err) {
		res.status(400).send(err.message);
	}
});
router.post("/",auth, async (req, res) => {
	const { error } = validateMovie(req.body);
	if (error) return res.status(400).send(error.details[0].message);
	try {
		let movie = await createMovie(req.body);
		movie = await movie.save();
		res.send(movie);
	} catch (err) {
		res.status(400).send(err.message);
	}
});

router.put("/:id", auth, async (req, res) => {
	const { error } = validateMovie(req.body);
	if (error) return res.status(400).send(error.details[0].message);
	try {
		let movie = await createMovie(req.body);
		movie = await Movies.findByIdAndUpdate(req.params.id, movie, {
			new: true,
		});
		res.send(movie);
	} catch (err) {
		res.status(400).send(err.message);
	}
});

router.delete("/:id", auth, async (req, res) => {
	try {
		const movie = await Movies.findByIdAndDelete(req.params.id);
		if (!movie)
			return res.status(404).send("movie with given id not found");
		res.send(movie);
	} catch (err) {
		res.status(400).send(err.message);
	}
});

module.exports = router;
