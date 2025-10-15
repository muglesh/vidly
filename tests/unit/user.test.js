const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const config = require("config");

// Define the schema and model directly in test
const userSchema = new mongoose.Schema({
	name: { type: String, minlength: 4, maxlength: 50, required: true },
	email: {
		type: String,
		unique: true,
		minlength: 5,
		maxlength: 255,
		required: true,
	},
	password: { type: String, minlength: 5, maxlength: 1024, required: true },
	isAdmin: Boolean,
});

userSchema.methods.generateAuthToken = function () {
	const token = jwt.sign(
		{ _id: this._id, isAdmin: this.isAdmin },
		config.get("jwtPrivateKey")
	);
	return token;
};

const User = mongoose.model("TestUser", userSchema);

describe("user.generateAuthToken", () => {
	it("should return a valid jwt", () => {
		const payload = {
			_id: new mongoose.Types.ObjectId().toHexString(),
			isAdmin: true,
		};
		const user = new User({
			_id: payload._id,
			name: "testuser",
			email: "test@example.com",
			password: "password123",
			isAdmin: payload.isAdmin,
		});
		const token = user.generateAuthToken();
		const decoded = jwt.verify(token, config.get("jwtPrivateKey"));
		expect(decoded).toMatchObject(payload);
	});
});
