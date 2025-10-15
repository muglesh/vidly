const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.send('wellcome to Vidly');
});

module.exports = router;