const express = require('express');
const { Customers, validateCustomer } = require('../models/Customers');
const auth = require("../middleware/auth");
const router = express.Router();


router.get('/', async (req, res) => {
    try {
        const customers = await Customers.find();
        res.send(customers);
    } catch (err) {
        res.status(400).send(err.message);
    }
});

router.get('/:id', async (req, res) => {
    try {
        const customer = await Customers.findById(req.params.id);
        if (!customer) return res.status(404).send('customer with the given id wasnot found');
        res.send(customer);
    } catch (err) {
        res.status(400).send(err.message);
    }
});

router.post('/', auth, async (req, res) => {
    const { error } = validateCustomer(req.body);
    if (error) return res.status(400).send(error.details[0].message);
    try {
        let customer = new Customers(req.body);
        customer = await customer.save();
        res.send(customer);
    } catch (err) {
        res.status(400).send(err.message);
    }
});

router.put('/:id', auth, async (req, res) => {
    const { error } = validateCustomer(req.body);
    if (error) return res.status(400).send(error.details[0].message);
    try {
        const customer = await Customers.findByIdAndUpdate(req.params.id, { ...req.body }, { new: true });
    if (!customer) return res.status(404).send('customer with given id not found');
        return res.send(customer);
    } catch (err) {
        res.status(400).send(err.message);
    }
})

router.delete('/:id', auth, async (req, res) => {
    try {
        const customer = await Customers.findByIdAndDelete(req.params.id);
        if (!customer) return res.status(404).send('customer with given id not found');
        res.send(customer);
    } catch (err) {
        res.status(400).send(err.message)
    }
})

module.exports = router;


