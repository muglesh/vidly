const express = require("express");
const connectDatabase = require('./startup/dataBase');
const setupRoutes = require("./startup/routes");
const log = require('./startup/logging');
const config = require("./startup/config");
const validate = require('./startup/validation');
const winston = require('winston');
const prod = require("./startup/prod")
const app = express();
const port = process.env.PORT || 3000;

// Set up logging first to catch any early errors
log();
config();
prod(app);
validate();
setupRoutes(app);
connectDatabase();

const server = app.listen(port, () => {
	winston.info(`server running on port: ${port}`);
});

module.exports = server;
