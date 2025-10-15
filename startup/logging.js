const winston = require('winston');

module.exports = function () {
    winston.configure({
        transports: [
            new winston.transports.File({ filename: "logfile.log" }),
            new winston.transports.Console({
                colorize: true,
                format: winston.format.simple(),
                prettyPrint: true,
            })
        ]
    });
    process.on("uncaughtException", (ex) => {
	console.log("Uncaught Exception:", ex.message);
	process.exit(1);
});

process.on("unhandledRejection", (ex) => {
	console.log("Unhandled Rejection:", ex.message);
	process.exit(1);
});
};