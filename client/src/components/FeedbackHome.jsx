import { useEffect, useState } from 'react';
import { requestGetAllFeedback } from '../config/Feedback';
import { Rate, Typography, Card } from 'antd';
import { Star, Quote } from 'lucide-react';
import Slider from 'react-slick';
import moment from 'moment';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const { Title } = Typography;

function FeedbackHome() {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllFeedback = async () => {
            try {
                const res = await requestGetAllFeedback();
                setFeedback(res.metadata);
            } catch (error) {
                console.error('Error fetching feedback:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllFeedback();
    }, []);

    const sliderSettings = {
        dots: true,
        infinite: feedback.length > 3,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 4000,
        pauseOnHover: true,
        // ✅ 1. Giới hạn hiển thị 5 chấm tròn
        appendDots: (dots) => (
            <div>
                <ul style={{ margin: '0px' }}> {dots.slice(0, 5)} </ul>
            </div>
        ),
        responsive: [
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 640, settings: { slidesToShow: 1 } },
        ],
    };

    if (loading) return null;

    return (
        <div className="py-16 bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-hidden w-full">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-3 bg-[#FF3B2F] text-white px-6 py-3 rounded-full shadow-lg mb-4">
                        <Star className="w-5 h-5" />
                        <span className="font-semibold text-xs uppercase tracking-wider">Đánh giá của khách hàng</span>
                    </div>
                    <Title level={2} className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                        Trải nghiệm từ những chuyến đi
                    </Title>
                </div>

                <div className="feedback-carousel relative px-2">
                    <style jsx>{`
                        .feedback-carousel .slick-dots {
                            bottom: -50px !important;
                        }

                        /* ✅ 2. Đưa mũi tên vào trong (0px) để không gây tràn màn hình */
                        .feedback-carousel .slick-prev {
                            left: 0px !important;
                            z-index: 20 !important;
                        }
                        .feedback-carousel .slick-next {
                            right: 0px !important;
                            z-index: 20 !important;
                        }

                        .feedback-carousel .slick-prev:before,
                        .feedback-carousel .slick-next:before {
                            font-size: 24px !important;
                            color: #ff3b2f !important;
                        }

                        /* ✅ 3. CSS giúp các thẻ Card có độ cao bằng nhau tuyệt đối */
                        .equal-height-card {
                            height: 100% !important;
                            display: flex !important;
                            flex-direction: column !important;
                        }
                        :global(.equal-height-card .ant-card-body) {
                            flex: 1 !important;
                            display: flex !important;
                            flex-direction: column !important;
                        }
                    `}</style>

                    <Slider {...sliderSettings}>
                        {feedback.map((review) => (
                            <div key={review._id} className="px-3 h-full pb-4">
                                <Card className="equal-height-card shadow-lg border-0 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">
                                    <div className="relative flex flex-col h-full">
                                        <div className="absolute top-0 right-0 w-12 h-12 bg-[#FF3B2F] rounded-bl-2xl flex items-center justify-center z-10">
                                            <Quote className="w-5 h-5 text-white" />
                                        </div>

                                        {/* User Info */}
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-12 h-12 bg-[#FF3B2F] rounded-full flex items-center justify-center shadow-md overflow-hidden shrink-0">
                                                {review.userId?.avatar ? (
                                                    <img
                                                        src={`${import.meta.env.VITE_API_URL}/uploads/avatars/${review.userId.avatar}`}
                                                        alt={review.userId.fullName}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-white font-bold text-lg">
                                                        {review.userId?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-gray-800 text-sm truncate">
                                                    {review.userId?.fullName || 'Khách hàng'}
                                                </h4>
                                                <div className="flex items-center gap-2">
                                                    <Rate disabled value={review.rating} className="text-[10px]" />
                                                    <span className="text-[10px] text-gray-500">
                                                        {moment(review.createdAt).format('DD/MM/YYYY')}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* ✅ 4. Cắt 300 chữ và flex-1 để đẩy phần dưới xuống đáy */}
                                        <div className="flex-1 mb-6">
                                            <p className="text-gray-600 text-sm leading-relaxed italic">
                                                "
                                                {review.content.length > 300
                                                    ? review.content.slice(0, 300) + '...'
                                                    : review.content}
                                                "
                                            </p>
                                        </div>

                                        {/* Tour Info - mt-auto đảm bảo luôn dính ở đáy */}
                                        {review.productId && (
                                            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 mt-auto">
                                                <div className="flex items-center gap-3">
                                                    {review.productId.images?.[0] && (
                                                        <img
                                                            src={`${import.meta.env.VITE_API_URL}/uploads/products/${review.productId.images[0]}`}
                                                            alt={review.productId.title}
                                                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                                                        />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <h5 className="font-semibold text-gray-800 text-[11px] line-clamp-1">
                                                            {review.productId.title}
                                                        </h5>
                                                        <p className="text-[10px] text-gray-500 truncate">
                                                            📍 {review.productId.destination}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            </div>
                        ))}
                    </Slider>
                </div>
            </div>
        </div>
    );
}

export default FeedbackHome;
