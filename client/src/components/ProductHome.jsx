import { useEffect, useState, useMemo } from 'react';
import { requestGetAllTour } from '../config/TourRequest';
import CardBody from './CardBody';
import { useStore } from '../hooks/useStore';
import { requestGetFavouriteByUserId } from '../config/FavouriteRequest';
import { motion, useReducedMotion } from 'framer-motion';
import { Pagination } from 'antd';

function ProductHome() {
    const [tours, setTours] = useState([]);
    const [favourite, setFavourite] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [favouritePage, setFavouritePage] = useState(1);
    const pageSize = 8;

    const { dataUser } = useStore();
    const shouldReduceMotion = useReducedMotion();

    // 1. Fetch dữ liệu ban đầu
    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetAllTour();
            setTours(res.metadata || []);
        };
        fetchData();
    }, []);

    useEffect(() => {
        const fetchFavourite = async () => {
            const res = await requestGetFavouriteByUserId();
            setFavourite(res.metadata || []);
        };
        if (dataUser?._id) fetchFavourite();
    }, [dataUser]);

    // 2. Logic lọc danh sách tour còn chỗ trước khi phân trang
    const validTours = useMemo(() => {
        return tours.filter((product) => product?.departureSchedules?.some((s) => s.seatsAvailable > 0));
    }, [tours]);

    const validFavourites = useMemo(() => {
        return favourite.filter((item) => {
            const tour = item.productId;
            return tour?.departureSchedules?.some((s) => s.seatsAvailable > 0);
        });
    }, [favourite]);

    // 3. Tính toán dữ liệu hiển thị cho trang hiện tại
    const currentTours = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return validTours.slice(startIndex, startIndex + pageSize);
    }, [validTours, currentPage]);

    const currentFavourites = useMemo(() => {
        const startIndex = (favouritePage - 1) * pageSize;
        return validFavourites.slice(startIndex, startIndex + pageSize);
    }, [validFavourites, favouritePage]);

    // 4. Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: shouldReduceMotion ? { duration: 0.3 } : { staggerChildren: 0.1, delayChildren: 0.2 },
        },
    };

    const itemVariants = {
        hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.9 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
        },
    };

    const headerVariants = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : -20 },
        visible: { opacity: 1, y: 0, transition: { duration: shouldReduceMotion ? 0.3 : 0.6 } },
    };

    return (
        <div className="w-[90%] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 mb-9">
            {/* --- Tour Nổi Bật --- */}
            <motion.div variants={headerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <h3 className="text-2xl font-bold">Tour nổi bật</h3>
            </motion.div>

            <motion.div
                key={`tours-page-${currentPage}`}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {currentTours.map((product) => {
                    const firstSchedule = product.departureSchedules.find((s) => s.seatsAvailable > 0);
                    return (
                        <motion.div key={product._id} variants={itemVariants}>
                            <CardBody tour={product} firstSchedule={firstSchedule} />
                        </motion.div>
                    );
                })}
            </motion.div>

            {validTours.length > pageSize && (
                <div className="flex justify-center mt-8">
                    <Pagination
                        current={currentPage}
                        total={validTours.length}
                        pageSize={pageSize}
                        onChange={(page) => setCurrentPage(page)}
                        showSizeChanger={false}
                        className="custom-pagination"
                    />
                </div>
            )}

            {/* --- Tour Yêu Thích --- */}
            {dataUser?._id && validFavourites.length > 0 && (
                <motion.div
                    id="favourite-section"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                >
                    <div className="flex items-center justify-between py-5">
                        <h3 className="text-2xl font-bold">Có thể bạn yêu thích</h3>
                        <span className="text-sm text-gray-500">{validFavourites.length} tour khả dụng</span>
                    </div>

                    <motion.div
                        key={`fav-page-${favouritePage}`}
                        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {currentFavourites.map((item) => {
                            const tour = item.productId;
                            const firstSchedule = tour.departureSchedules.find((s) => s.seatsAvailable > 0);
                            return (
                                <motion.div key={item._id} variants={itemVariants}>
                                    <CardBody tour={tour} firstSchedule={firstSchedule} />
                                </motion.div>
                            );
                        })}
                    </motion.div>

                    {validFavourites.length > pageSize && (
                        <div className="flex justify-center mt-8">
                            <Pagination
                                current={favouritePage}
                                total={validFavourites.length}
                                pageSize={pageSize}
                                onChange={(page) => setFavouritePage(page)}
                                showSizeChanger={false}
                                className="custom-pagination"
                            />
                        </div>
                    )}
                </motion.div>
            )}

            <style jsx>{`
                .custom-pagination :global(.ant-pagination-item) {
                    border-radius: 8px;
                    border: 1px solid #d1d5db;
                }
                .custom-pagination :global(.ant-pagination-item-active) {
                    background: linear-gradient(135deg, #ff3b2f 0%, #ff6f4a 100%);
                    border-color: #ff3b2f;
                }
                .custom-pagination :global(.ant-pagination-item-active a) {
                    color: white !important;
                }
            `}</style>
        </div>
    );
}

export default ProductHome;
