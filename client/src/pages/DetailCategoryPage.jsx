import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Spin, Card, Pagination } from 'antd';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { requestGetCategoryById } from '../config/CategoryRequest';
import { requestProductByCategory } from '../config/TourRequest';
import CardBody from '../components/CardBody';
import { motion, useReducedMotion } from 'framer-motion';

function DetailCategoryPage() {
    const { id } = useParams();

    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tours, setTours] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 4;

    const shouldReduceMotion = useReducedMotion();

    const headerVariants = {
        hidden: {
            opacity: 0,
            y: -50,
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.5,
            },
        },
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: shouldReduceMotion
                ? { duration: 0.3 }
                : {
                      staggerChildren: 0.1,
                      delayChildren: 0.2,
                  },
        },
    };

    const itemVariants = {
        hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.9 },
        visible: shouldReduceMotion
            ? { opacity: 1 }
            : {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                      duration: 0.6,
                      ease: [0.25, 0.46, 0.45, 0.94],
                  },
              },
    };

    // Pagination
    const getCurrentPageData = (data, page) => {
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        return data.slice(startIndex, endIndex);
    };

    const currentTours = getCurrentPageData(tours, currentPage);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const categoryRes = await requestGetCategoryById(id);
                const tourRes = await requestProductByCategory(id);

                setCategory(categoryRes.metadata);
                setTours(tourRes.metadata);
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spin size="large" />
            </div>
        );
    }

    if (!category) {
        return <div>Không tìm thấy danh mục</div>;
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            {/* Banner */}
            <div className="relative h-[550px]">
                <img
                    src={`${import.meta.env.VITE_URL_IMAGE}/uploads/category/${category.image}`}
                    className="w-full h-full"
                />

                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <h1 className="text-white text-5xl font-bold">{category.categoryName}</h1>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-6 py-5 max-w-7xl">
                {/* Description */}
                <Card className="shadow-xl rounded-2xl border-0 mb-10">
                    <h2 className="text-2xl font-bold mb-4">Giới thiệu</h2>
                    <div
                        className="text-gray-700 text-lg leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: category.description }}
                    />
                </Card>

                {/* Tour thuộc category */}
                <motion.div
                    className="flex items-center justify-between py-6 mt-10"
                    variants={headerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    <h3 className="text-2xl font-bold">Các Tour thuộc danh mục {category.categoryName}</h3>
                </motion.div>

                <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {currentTours.map((tour) => (
                        <motion.div key={tour._id + currentPage} variants={itemVariants}>
                            <CardBody tour={tour} />
                        </motion.div>
                    ))}
                </motion.div>

                {/* Pagination */}
                <div className="flex justify-center mt-10">
                    <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={tours.length}
                        onChange={handlePageChange}
                        showSizeChanger={false}
                    />
                </div>
            </div>

            <Footer />
        </div>
    );
}

export default DetailCategoryPage;
