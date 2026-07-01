const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const lostItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        maxlength: [500, "Description should be less than 7 characters"],
    },
    color: {
        type: String,
        maxlength: [500, "Description should be less than 7 characters"],
    },
    brand: {
        type: String,
        required: true,
        maxlength: [500, "Description should be less than 7 characters"],
    },
    serialnumber: {
        type: String,
        maxlength: [50, "Description should be less than 7 characters"],
    },
    question: {
        type: String,
        required: true,
        maxlength: [500, "Description should be less than 7 characters"],
    },
    description: {
        type: String,
        required: true,
        maxlength: [500, "Description should be less than 7 characters"],
    },
    location: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    image: {
        data: Buffer,
        contentType: String,

    },
    userid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }

});
const LostItem = mongoose.model('LostItem', lostItemSchema);
module.exports = LostItem;