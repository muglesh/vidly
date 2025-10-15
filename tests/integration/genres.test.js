const request = require("supertest");
const { Genre } = require("../../models/Genres");
const mongoose = require("mongoose");
const { Users } = require("../../models/Users");
let server;

describe("/api/genres", () => {
	beforeEach(() => {
		server = require("../../index");
	});
	afterEach(async () => {
		await Genre.deleteMany({});
		await server.close();
	});
	describe("GET /", () => { 
		it("should return all genres", async () => {
			await Genre.collection.insertMany([
				{ name: "genre1" },
				{ name: "genre2" },
			]);
			const res = await request(server).get("/api/genres");
			expect(res.status).toBe(200);
			expect(res.body.length).toBe(2);
			expect(res.body.some((g) => g.name === "genre1")).toBeTruthy();
			expect(res.body.some((g) => g.name === "genre2")).toBeTruthy();
		});
	});

	describe("GET /:id", () => {
		it("should return the genre with given id", async () => {
			const genre = new Genre({ name: "genre1" });
			await genre.save();
			const res = await request(server).get(`/api/genres/${genre._id}`);
			expect(res.status).toBe(200);
			expect(res.body).toHaveProperty("name", "genre1");
		});
		it("should return 404 if invalid id is passed", async () => {
			const res = await request(server).get(`/api/genres/1`);
			expect(res.status).toBe(404);
		});
	});

	describe("POST /", () => {
		let token;
		let name;
		const exec = async () => {
			const res = await request(server)
				.post("/api/genres")
				.set("x-auth-token", token)
				.send({ name });
			return res;
		};
		beforeEach(() => {
			const user = new Users({
				name: "testuser",
				email: "test@example.com",
				password: "password123"
			});
			token = user.generateAuthToken();
			name = "genre1";
		});
		it("should return 401 if client is not logged in", async () => {
			token = "";
			const res = await exec();

			expect(res.status).toBe(401);
		});
		it("should return 400 if genre is less than 3 characters", async () => {
			name = "ab";
			const res = await exec();

			expect(res.status).toBe(400);
		});
		it("should return 400 if genre is greater than 50 characters", async () => {
			name = new Array(52).join("a");
			const res = await exec();

			expect(res.status).toBe(400);
		});
		it("should save genre if it is valid", async () => {
			await exec();
			const genre = await Genre.find({ name });

			expect(genre).not.toBeNull();
		});
		it("should return the genre if it is valid", async () => {
			const res = await exec();

			expect(res.body).toHaveProperty("_id");
			expect(res.body).toHaveProperty("name", "genre1");
		});
	});

	describe("PUT /:id", () => {
		let token;
		let newName;
		let genre;
		let id;

		const exec = async () => {
			return await request(server)
				.put(`/api/genres/${id}`)
				.set("x-auth-token", token)
				.send({ name: newName });
		};

		beforeEach(async () => {
			genre = new Genre({ name: "genre1" });
			await genre.save();
			id = genre._id;
			const user = new Users({
				name: "testuser",
				email: "test@example.com",
				password: "password123"
			});
			token = user.generateAuthToken();
			newName = "updatedGenre";
		});

		it("should return 401 if client is not logged in", async () => {
			token = "";
			const res = await exec();
			expect(res.status).toBe(401);
		});

		it("should return 400 if genre is less than 3 characters", async () => {
			newName = "ab";
			const res = await exec();
			expect(res.status).toBe(400);
		});

		it("should return 404 if id is invalid", async () => {
			id = 1;
			const res = await exec();
			expect(res.status).toBe(404);
		});

		it("should update the genre if input is valid", async () => {
			await exec();
			const updatedGenre = await Genre.findById(genre._id);
			expect(updatedGenre.name).toBe(newName);
		});

		it("should return the updated genre", async () => {
			const res = await exec();
			expect(res.body).toHaveProperty("_id");
			expect(res.body).toHaveProperty("name", newName);
		});
	});
});
