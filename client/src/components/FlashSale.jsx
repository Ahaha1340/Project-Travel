import { useEffect, useState } from 'react';
import { requestGetFlashSaleByDate } from '../config/flashSale';
import CardBody from './CardBody';
import { motion } from 'framer-motion';

function FlashSale() {
    const [flashSales, setFlashSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [daysLeft, setDaysLeft] = useState(0);

    useEffect(() => {
        const fetchFlashSale = async () => {
            try {
                setLoading(true);
                const res = await requestGetFlashSaleByDate();
                setFlashSales(res.metadata);

                if (res.metadata && res.metadata.length > 0) {
                    const endDate = new Date(res.metadata[0].endDate);
                    calculateDaysLeft(endDate);
                }
            } catch (error) {
                console.error('Error fetching flash sales:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFlashSale();
    }, []);

    useEffect(() => {
        if (flashSales.length === 0) return;

        const endDate = new Date(flashSales[0].endDate);
        const timer = setInterval(() => {
            calculateDaysLeft(endDate);
        }, 86400000);

        return () => clearInterval(timer);
    }, [flashSales]);

    const calculateDaysLeft = (endDate) => {
        const difference = endDate - new Date();
        if (difference <= 0) {
            setDaysLeft(0);
            return;
        }

        setDaysLeft(Math.ceil(difference / (1000 * 60 * 60 * 24)));
    };

    // ✅ FORMAT GIÁ
    const formatPrice = (price) => {
        if (!price) return '0đ';
        return new Intl.NumberFormat('vi-VN').format(price) + '₫';
    };

    // ✅ LẤY SCHEDULE ĐÚNG (QUAN TRỌNG NHẤT)
    const getBestSchedule = (product) => {
        const now = new Date();

        const schedules =
            product?.departureSchedules?.filter((s) => {
                return s?.seatsAvailable > 0 && new Date(s?.departureDate) >= now;
            }) || [];

        if (schedules.length === 0) return null;

        return schedules.reduce((min, curr) => {
            return curr.price.adult < min.price.adult ? curr : min;
        });
    };

    if (loading) {
        return (
            <div className="w-full max-w-7xl mx-auto px-4 py-12">
                <div className="flex justify-center">
                    <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    if (flashSales.length === 0) return null;

    return (
        <section className="py-16 relative overflow-hidden">
            <div className="w-[90%] mx-auto relative z-10">
                <div className="mb-10 text-center">
                    <h2 className="text-3xl font-bold text-red-600">🔥 Flash Sale</h2>
                    <p className="text-gray-600">Còn {daysLeft} ngày</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {flashSales.map((item) => {
                        const bestSchedule = getBestSchedule(item.productId);

                        const originalPrice = bestSchedule?.price?.adult;
                        const discountedPrice = originalPrice
                            ? Math.round(originalPrice * (1 - item.discount / 100))
                            : null;

                        return (
                            <div
                                key={item._id}
                                className="relative group hover:-translate-y-2 transition-all duration-300"
                            >
                                {/* Card */}
                                <div className="relative z-10 overflow-hidden rounded-xl">
                                    <CardBody tour={item.productId} />
                                </div>

                                {/* ✅ FIX GIÁ FLASH SALE */}
                                {bestSchedule && (
                                    <div className="absolute top-20 left-0 z-20">
                                        <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-r-lg shadow-lg">
                                            <div className="flex flex-col">
                                                <span className="text-xs line-through opacity-80">
                                                    {formatPrice(originalPrice)}
                                                </span>
                                                <span className="text-lg font-bold">
                                                    {formatPrice(discountedPrice)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {/* Label */}
                                <div className="absolute top-4 left-4 z-20">
                                    <div className="bg-white px-3 py-1 rounded-full shadow text-xs">⚡ Flash Sale</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default FlashSale;
