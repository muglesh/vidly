// POST /api/returns {customerId, movvieId}

// return 401 if the client is not logged in
// return 400 if customerId is not provided
// return 400 if movieId is not provided
// return 404 if no rental for customerId and movieId
// return 400 if rental is already processed

// return 200 if valid request
// set return date
// claculate the rental fee
// increase the stock count
// return the rental

