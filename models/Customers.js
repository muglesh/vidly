const mongoose = require("mongoose");
const Joi = require("joi");

const Schema = mongoose.Schema({
    name: {
        type: String,
        minlength: 3,
        maxlength: 30,
        required: true,
    },
    isGold: {
        type: Boolean,
        default: false
    },
    phone: {
        type: String,
        validate: {
            validator: function (v) {
                if (v.length !== 10)
                    return false;
                for (let i = 0; i < v.length; i++){
                    if (v[i] < '0' || v[i] > '9')
                        return false;
                }
                return true;
            },
            message: 'Phone number must be only combination of numbers',
        },
        required: true,
    }
});

const validateCustomer = (customer) => {
    const schema = Joi.object({
        name: Joi.string().min(3).max(30).required(),
        isGold: Joi.boolean(),
        phone: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
    });
    return schema.validate(customer);
};

const Customers = mongoose.model('Customers', Schema);

module.exports = { Customers, validateCustomer };