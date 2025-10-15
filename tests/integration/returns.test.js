const { Rentals } = require("../../models/Rentals");
const {Movies} = require("../../models/Movies")
const mongoose = require("mongoose");
const request = require("supertest");
const { Users } = require("../../models/Users");
const moment = require("moment");
let server;

describe("/api/returns", () => {
	let customerId;
    let movieId;
	let rental;
	let token;
	let movie;
	const exec = () => {
		return request(server)
			.post("/api/returns")
			.set("x-auth-token", token)
			.send({ customerId, movieId });
	};
	beforeEach(async () => {
        server = require("../../index");
        customerId = new mongoose.Types.ObjectId();
		movieId = new mongoose.Types.ObjectId();
		movie = new Movies({
			_id: movieId,
			title: "hello",
			genre: [],
			dailyRentalRate: 4,
			numberInStock: 10,
		})
		await movie.save();
		rental = new Rentals({
			customer: {
				_id: customerId,
				name: "muglesh",
				phone: "1234567890",
			},
			movie: {
				_id: movieId,
				title: "hello",
				dailyRentalRate: 4,
            },
		});
		await rental.save();
		const user = new Users({
			name: "testuser",
			email: "test@example.com",
			password: "password123",
		});
		token = user.generateAuthToken();
	});
	afterEach(async () => {
		await Rentals.deleteMany({});
		await Movies.deleteMany({});
		await server.close();
	});

	it("should return 401 if the client is not logged in", async () => {
		token = "";
		const res = await exec();
		expect(res.status).toBe(401);
	});
	it("should return 400 if the customerId is not provided", async () => {
		customerId = "";
		const res = await exec();
		expect(res.status).toBe(400);
	});
	it("should return 400 if the movieId is not provided", async () => {
		movieId = "";
		const res = await exec();
		expect(res.status).toBe(400); 
    }); 
    it("should return 404 if no rental is found for the customerId and movieId", async () => {
        await Rentals.deleteMany({})
        const res = await exec()
        expect(res.status).toBe(404)
    });
    it("should return 400 if rental is already closed", async () => {
        rental.dateReturned = new Date();
        rental.rentalFee = 10;
        await rental.save();
        const res = await exec()
        expect(res.status).toBe(400)
    });

    it("should return 200 if rental is valid", async () => {
        const res = await exec()
        expect(res.status).toBe(200);
    });
    it("should set the return date if rental is valid", async () => {
        const res = await exec()
        const rentalInDb = await Rentals.findOne({ 'customer._id': customerId, 'movie._id': movieId });                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
        expect(rentalInDb).toHaveProperty("dateReturned");
    });
	it("should set the return rentalFee if rental is valid", async () => {
		rental.dateOut = moment().add(-7, "days").toDate();
		await rental.save();
        const res = await exec()
        const rentalInDb = await Rentals.findOne({ 'customer._id': customerId, 'movie._id': movieId });                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
		expect(rentalInDb).toHaveProperty("rentalFee");
		expect(rentalInDb.rentalFee).toBe(4 * 7)
    });
	it("should increase the stock number of the movie", async () => {
        const res = await exec()
		const movieInDb = await Movies.findById(movieId);
		expect(movieInDb.numberInStock).toBe(movie.numberInStock + 1);
    });

});
