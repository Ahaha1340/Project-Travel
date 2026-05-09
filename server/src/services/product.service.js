const Product = require('../models/product.model');
const Feedback = require('../models/feedback.model');
const Favourite = require('../models/favourite.model');
const FlashSale = require('../models/flashSale.model');

class ProductService {
    async uploadImage(image) {
        return image.map((item) => item.filename);
    }

    filterFutureSchedules(product) {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        const productObj = product.toObject();

        if (productObj.departureSchedules?.length) {
            productObj.departureSchedules = productObj.departureSchedules.filter((schedule) => {
                const departureDate = new Date(schedule.departureDate);
                departureDate.setHours(0, 0, 0, 0);
                return departureDate >= currentDate;
            });
        }

        return productObj;
    }

    async createProduct(title, destination, description, category, images, transport, price, departureSchedules) {
        const product = await Product.create({
            title,
            destination,
            description,
            category,
            images,
            transport,
            price,
            departureSchedules,
        });
        return product;
    }

    async getAllProduct() {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        const products = await Product.find({
            'departureSchedules.departureDate': { $gte: currentDate },
        });

        return products
            .map((product) => this.filterFutureSchedules(product))
            .filter((product) => product.departureSchedules.length > 0);
    }

    async getProductByCategory(categoryId) {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        const products = await Product.find({
            category: categoryId,
            'departureSchedules.departureDate': { $gte: currentDate },
        });

        return products
            .map((product) => this.filterFutureSchedules(product))
            .filter((product) => product.departureSchedules.length > 0);
    }

    async getProductByAdmin() {
        const products = await Product.find();
        return products;
    }

    async updateProduct(id, data) {
        const product = await Product.findByIdAndUpdate(id, data);
        return product;
    }

    async deleteProduct(id) {
        const product = await Product.findByIdAndDelete(id);
        return product;
    }

    async getProductById(id) {
        const product = await Product.findById(id);

        const feedback = await Feedback.find({ productId: id }).populate('userId');
        const favourite = await Favourite.find({ productId: id }).populate('userId');
        const flashSale = await FlashSale.findOne({ productId: id }).populate('productId');

        if (!product) {
            return { product: null, feedback, favourite, flashSale };
        }

        let productObj = this.filterFutureSchedules(product);

        if (flashSale && productObj.departureSchedules?.length) {
            const now = new Date();
            const isActive = now >= new Date(flashSale.startDate) && now <= new Date(flashSale.endDate);

            if (isActive) {
                productObj.departureSchedules = productObj.departureSchedules.map((schedule) => {
                    const discountMultiplier = 1 - flashSale.discount / 100;

                    return {
                        ...schedule,
                        price: {
                            adult: Math.round(schedule.price.adult * discountMultiplier),
                            child: Math.round(schedule.price.child * discountMultiplier),
                            baby: Math.round(schedule.price.baby * discountMultiplier),
                        },
                        originalPrice: schedule.price,
                    };
                });
            }
        }

        return { product: productObj, feedback, favourite, flashSale };
    }

    async getAllDestination() {
        const data = await Product.find({ destination: { $ne: null } }).distinct('destination');
        return data;
    }

    async searchProduct(destination, date, guests) {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        let query = {
            'departureSchedules.departureDate': { $gte: currentDate },
        };

        if (destination) {
            query.destination = { $regex: destination, $options: 'i' };
        }

        if (date && date.length === 2) {
            const [startDate, endDate] = date;

            query['departureSchedules.departureDate'] = {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
            };
        }

        if (guests) {
            let guestCount = 1;

            if (guests === '2') guestCount = 2;
            else if (guests === '3-5') guestCount = 3;
            else if (guests === '6-10') guestCount = 6;
            else if (guests === '10+') guestCount = 10;

            query['departureSchedules.seatsAvailable'] = { $gte: guestCount };
        }

        const products = await Product.find(query);

        return products
            .map((product) => this.filterFutureSchedules(product))
            .filter((product) => product.departureSchedules.length > 0);
    }
}

module.exports = new ProductService();
