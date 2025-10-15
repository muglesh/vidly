const express = require('express');
const { Users, validateUser } = require('../models/Users');
const _ = require('lodash');
const bcrypt = require('bcrypt');
const auth = require("../middleware/auth");
const router = express.Router();

router.get('/me', auth,  async (req, res) => {
    try {
        const user = await Users.findById(req.user._id).select('-password');
        if (!user) return res.status(404).send('user with given id not found');
        res.send(user);
    } catch (err) {
        res.status(400).send(err.message);
    }
})

router.post('/', async (req, res) => {
    const { error } = validateUser(req.body);
    if (error) return res.status(400).send(error.details[0].message);
    try {
        let user = await Users.findOne({ email: req.body.email });
        if (user)
            return res.status(400).send('user already registered');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);
        user = new Users(_.pick(req.body, ['name', 'email', 'password']))
        user.password = hashedPassword;
        await user.save();
        const token = user.generateAuthToken();

        res.header('x-auth-token', token).send(_.pick(user, ['name','_id', 'email']));
    } catch (err) {
        res.status(400).send(err.message);

    }
})

module.exports = router;
