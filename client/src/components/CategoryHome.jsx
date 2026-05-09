import { Card, Button } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { requestGetAllCategory } from '../config/CategoryRequest';
import { Link } from 'react-router-dom';

function CategoryHome() {
    const [categories, setCategories] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [animate, setAnimate] = useState(false);

    const itemsPerPage = 6;

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetAllCategory();
            setCategories(res.metadata || []);
        };
        fetchData();
    }, []);

    const handleLoadMore = () => {
        setAnimate(true);

        setTimeout(() => {
            setCurrentIndex((prev) => {
                if (prev + itemsPerPage >= categories.length) {
                    return 0;
                }
                return prev + itemsPerPage;
            });

            setAnimate(false);
        }, 300);
    };

    const visibleCategories = categories.slice(currentIndex, currentIndex + itemsPerPage);

    return (
        <section className="py-16">
            <div className="w-[90%] mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Điểm Đến Phổ Biến</h2>

                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                        Khám phá những địa điểm du lịch được yêu thích nhất tại Việt Nam
                    </p>
                </div>

                {/* Grid */}
                <div
                    className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 transition-all duration-300 ${
                        animate ? 'opacity-0 translate-x-10' : 'opacity-100 translate-x-0'
                    }`}
                >
                    {visibleCategories.map((destination) => (
                        <Link to={`/category/${destination._id}`}>
                            <Card
                                key={destination._id}
                                hoverable
                                className="overflow-hidden rounded-2xl shadow-lg border-0 group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2"
                            >
                                <div className="relative">
                                    {/* Image */}
                                    <div className="relative h-60 overflow-hidden">
                                        <img
                                            src={`${import.meta.env.VITE_URL_IMAGE}/uploads/category/${destination.image}`}
                                            alt={destination.categoryName}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />

                                        {/* Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                                        {/* Hover content */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <div className="text-center text-white">
                                                <EnvironmentOutlined className="text-3xl mb-2" />
                                                <p className="text-sm font-medium">Xem chi tiết</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-1">
                                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                                            {destination.categoryName}
                                        </h3>

                                        <p
                                            className="text-gray-600 text-sm line-clamp-3"
                                            dangerouslySetInnerHTML={{
                                                __html: destination.description,
                                            }}
                                        ></p>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* Button */}
                {categories.length > itemsPerPage && (
                    <div className="text-center mt-10">
                        <Button type="primary" size="large" onClick={handleLoadMore} className="px-8 py-2 rounded-lg">
                            Xem thêm
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CategoryHome;
