const request = require('supertest');
const { Users } = require("../../models/Users");
const {Genre} = require("../../models/Genres");
let server;

describe("test auth middleware", () => {
    let token;
    beforeEach(() => {
        server = require("../../index");
        token = new Users().generateAuthToken();
    });
    afterEach(async () => {
        await Genre.deleteMany({})
        await server.close();
    });
    const exec = () => {
        return request(server)
            .post("/api/genres")
            .set('x-auth-token', token)
            .send({ name: 'genre1'});
    }
    it("should give 401 if auth token is not provided", async () => {
        token = '';
        const res = await exec();
        expect(res.status).toBe(401);
    })
    it("should give 400 if auth token is invalid", async () => {
        token = '242';
        const res = await exec();
        expect(res.status).toBe(400);
    })
    it("should give 200 if auth token is valid", async () => {
        const res = await exec();
        expect(res.status).toBe(200);
    })
})