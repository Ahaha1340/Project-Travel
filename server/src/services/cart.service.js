const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const Coupon = require('../models/coupon.model');
const FlashSale = require('../models/flashSale.model');

const { BadRequestError } = require('../core/error.response');
const { OK, CREATED } = require('../core/success.response');

class CartService {
    async createCart(userId, departureScheduleId, quantity, productId) {
        const product = await Product.findById(productId);
        if (!product) throw new BadRequestError('Tour không tồn tại');

        const schedule = product.departureSchedules.id(departureScheduleId);
        if (!schedule) throw new BadRequestError('Đợt khởi hành không tồn tại');

        const adult = quantity.adult || 0;
        const child = quantity.child || 0;
        const baby = quantity.baby || 0;

        const totalPeople = adult + child + baby;

        if (totalPeople === 0) {
            throw new BadRequestError('Vui lòng chọn ít nhất 1 khách');
        }

        if (totalPeople > schedule.seatsAvailable) {
            throw new BadRequestError('Số khách vượt quá số chỗ còn lại');
        }

        const now = new Date();

        const flashSale = await FlashSale.findOne({
            productId,
            startDate: { $lte: now },
            endDate: { $gte: now },
        }).sort({ startDate: -1 });

        // Snapshot giá tại thời điểm đặt
        const priceSnapshot = {
            adult: schedule.price.adult,
            child: schedule.price.child,
            baby: schedule.price.baby,
        };

        let totalItemPrice = adult * priceSnapshot.adult + child * priceSnapshot.child + baby * priceSnapshot.baby;

        if (flashSale) {
            totalItemPrice = totalItemPrice * (1 - flashSale.discount / 100);
        }

        // Tìm giỏ hàng user
        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({
                user: userId,
                items: [],
                totalCartPrice: 0,
            });
        }

        // Kiểm tra item đã tồn tại chưa
        const existingItem = cart.items.find(
            (item) =>
                item.product.toString() === productId && item.departureScheduleId.toString() === departureScheduleId,
        );

        if (existingItem) {
            const currentPeople =
                existingItem.quantity.adult + existingItem.quantity.child + existingItem.quantity.baby;

            const newTotalPeople = currentPeople + totalPeople;

            if (newTotalPeople > schedule.seatsAvailable) {
                throw new BadRequestError('Số khách vượt quá số chỗ còn lại');
            }

            // cộng dồn
            existingItem.quantity.adult += adult;
            existingItem.quantity.child += child;
            existingItem.quantity.baby += baby;

            existingItem.totalItemPrice =
                existingItem.quantity.adult * priceSnapshot.adult +
                existingItem.quantity.child * priceSnapshot.child +
                existingItem.quantity.baby * priceSnapshot.baby;
        } else {
            cart.items.push({
                product: productId,
                departureScheduleId,
                quantity: { adult, child, baby },
                priceSnapshot,
                totalItemPrice,
            });
        }

        // cập nhật tổng giỏ
        cart.totalCartPrice = cart.items.reduce((sum, i) => sum + i.totalItemPrice, 0);

        await cart.save();

        return cart;
    }

    async applyCoupon(userId, nameCoupon) {
        const cart = await Cart.findOne({ user: userId });
        if (!cart) throw new BadRequestError('Giỏ hàng không tồn tại');

        if (cart.coupon) throw new BadRequestError('Mã giảm giá đã được áp dụng');

        const coupon = await Coupon.findOne({ nameCoupon });
        if (!coupon) throw new BadRequestError('Mã giảm giá không tồn tại');

        // Kiểm tra ngày hợp lệ
        const now = new Date();
        if (now < coupon.startDate || now > coupon.endDate) {
            throw new BadRequestError('Mã giảm giá đã hết hạn hoặc chưa được kích hoạt');
        }

        // Kiểm tra còn lượt dùng không
        if (coupon.quantity <= 0) {
            throw new BadRequestError('Mã giảm giá đã hết lượt sử dụng');
        }

        // Kiểm tra điều kiện giá tối thiểu
        if (cart.totalCartPrice < coupon.minPrice) {
            throw new BadRequestError(`Đơn đặt Tour phải tối thiểu ${coupon.minPrice} VND để dùng mã này`);
        }

        // Tính giảm
        const discountAmount = (cart.totalCartPrice * coupon.discount) / 100;
        const finalPrice = cart.totalCartPrice - discountAmount;

        // Cập nhật cart
        cart.coupon = {
            code: coupon.nameCoupon,
            discount: coupon.discount,
            discountAmount,
        };

        cart.nameCoupon = coupon.nameCoupon;

        cart.finalPrice = finalPrice;

        await cart.save();

        await coupon.save();

        return cart;
    }

    async getCartByUserId(userId) {
        const cart = await Cart.findOne({ user: userId }).populate('items.product');

        if (!cart) {
            return { cart: null, coupon: [] };
        }

        const today = new Date();

        const coupon = await Coupon.find({
            startDate: { $lte: today },
            endDate: { $gte: today },
            minPrice: { $lte: cart.totalCartPrice },
            quantity: { $gt: 0 },
        }).lean();
        return { cart, coupon };
    }

    async updateCart(userId, itemId, quantity) {
        const cart = await Cart.findOne({ user: userId });
        if (!cart) throw new BadRequestError('Giỏ hàng không tồn tại');

        const item = cart.items.id(itemId);
        if (!item) throw new BadRequestError('Item không tồn tại');

        // Cập nhật số lượng
        item.quantity = quantity;
        item.totalItemPrice =
            quantity.adult * item.priceSnapshot.adult +
            quantity.child * item.priceSnapshot.child +
            quantity.baby * item.priceSnapshot.baby;

        // Cập nhật tổng giỏ
        cart.totalCartPrice = cart.items.reduce((sum, i) => sum + i.totalItemPrice, 0);

        await cart.save();
        return cart;
    }

    async deleteCartItem(userId, itemId) {
        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            throw new BadRequestError('Giỏ hàng không tồn tại');
        }

        // Lọc item ra khỏi giỏ hàng
        cart.items = cart.items.filter((i) => i._id.toString() !== itemId);

        // Nếu sau khi xóa, giỏ hàng rỗng → xóa luôn cả giỏ hàng
        if (cart.items.length === 0) {
            await Cart.deleteOne({ user: userId });
            return { message: 'Đã xóa sản phẩm cuối cùng, giỏ hàng trống' };
        }

        // Tính lại tổng giá
        cart.totalCartPrice = cart.items.reduce((sum, i) => sum + i.totalItemPrice, 0);

        await cart.save();
        return cart;
    }

    async updateCartInfo(userId, email, phone, fullName, address) {
        const cart = await Cart.findOne({ user: userId });
        if (!cart) throw new BadRequestError('Giỏ hàng không tồn tại');

        cart.email = email;
        cart.phone = phone;
        cart.fullName = fullName;
        cart.address = address;

        await cart.save();
        return cart;
    }
}

module.exports = new CartService();
