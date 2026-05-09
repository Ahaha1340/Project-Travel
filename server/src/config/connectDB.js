const Mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        await Mongoose.connect(process.env.CONNECT_DB, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Kết nối thành công đến MongoDB');
    } catch (error) {
        console.error('Kết nối thất bại đến MongoDB', error);
    }
};

module.exports = connectDB;
