const express = require('express');
const { Users } = require('../models/Users');
const Joi = require('joi');
const _ = require('lodash');
const bcrypt = require('bcrypt');
const router = express.Router();

function validate(user) {
    const schema = Joi.object({
        password: Joi.string().required().min(5).max(255),
        email: Joi.string().required().email().min(5).max(255)
    })
    return schema.validate(user);
}

router.post('/', async (req, res) => {
    const { error } = validate(req.body);
    if (error) return res.status(400).send(error.details[0].message);
    try {
        let user = await Users.findOne({ email: req.body.email });
        if (!user)
            return res.status(400).send('Invalid email or password');
        const validPassword = await bcrypt.compare(req.body.password, user.password)
        if (!validPassword)
            return res.status(400).send('Invalid email or password');
        const token = user.generateAuthToken();
        res.send(token);
    } catch (err) {
        res.status(400).send(err.message);

    }
})

module.exports = router;
