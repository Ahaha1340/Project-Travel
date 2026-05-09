const modelCoupon = require('../models/coupon.model');

class CouponService {
    async create({ nameCoupon, discount, quantity, startDate, endDate, minPrice }) {
        const coupon = await modelCoupon.create({
            nameCoupon,
            discount,
            quantity,
            startDate,
            endDate,
            minPrice,
        });
        return coupon;
    }

    async findAll() {
        const coupons = await modelCoupon.find();
        return coupons;
    }

    async update({ id, nameCoupon, discount, quantity, startDate, endDate, minPrice }) {
        const coupon = await modelCoupon.findByIdAndUpdate(id, {
            nameCoupon,
            discount,
            quantity,
            startDate,
            endDate,
            minPrice,
        });
        return coupon;
    }

    async delete(id) {
        const coupon = await modelCoupon.findByIdAndDelete(id);
        return coupon;
    }

    async findById(id) {
        const coupon = await modelCoupon.findOne({ nameCoupon: id });
        return coupon;
    }
}

module.exports = new CouponService();
