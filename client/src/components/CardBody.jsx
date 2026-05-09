import { Link } from 'react-router-dom';
import CustomButton from './button/CustomButton';

function CardBody({ tour }) {
    if (!tour) return null;

    const now = new Date();

    // ✅ Lọc lịch trình hợp lệ
    const availableSchedules =
        tour?.departureSchedules?.filter((s) => {
            return s?.seatsAvailable > 0 && new Date(s?.departureDate) >= now;
        }) || [];

    // ✅ Lấy lịch trình rẻ nhất
    let firstSchedule = null;

    if (availableSchedules.length > 0) {
        firstSchedule = availableSchedules.reduce((min, curr) => {
            return curr.price?.adult < min.price?.adult ? curr : min;
        });
    }

    // ✅ Tính duration
    const getDuration = () => {
        if (!firstSchedule?.departureDate || !firstSchedule?.returnDate) return '';

        const departure = new Date(firstSchedule.departureDate);
        const returnDate = new Date(firstSchedule.returnDate);
        const diffTime = Math.abs(returnDate - departure);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const nights = diffDays - 1;

        return `${diffDays} ngày ${nights} đêm`;
    };

    // ✅ Format date
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    };

    // ✅ Format price
    const formatPrice = (price) => {
        if (!price) return '0đ';
        return price.toLocaleString('vi-VN') + 'đ';
    };

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
            {/* Image */}
            <div className="relative">
                <Link to={`/detail-product/${tour._id}`}>
                    <img
                        src={
                            tour?.images?.[0]
                                ? `${import.meta.env.VITE_API_URL}/uploads/products/${tour.images[0]}`
                                : '/placeholder-image.jpg'
                        }
                        alt={tour?.title}
                        className="w-full h-48 object-cover"
                    />
                </Link>
            </div>

            <div className="p-4">
                {/* Title */}
                <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-800 text-sm line-clamp-2">{tour?.title}</h3>

                    {/* ✅ Fix lỗi tại đây */}
                    {firstSchedule && firstSchedule.seatsAvailable <= 10 && (
                        <span className="ml-2 px-2 py-1 text-xs font-semibold text-white bg-red-500 rounded">
                            Sắp hết
                        </span>
                    )}
                </div>

                {/* Info */}
                <div className="space-y-2 mb-4">
                    {getDuration() && (
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">{getDuration()}</span>

                            {firstSchedule?.hotel?.stars && (
                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                    KHÁCH SẠN {firstSchedule.hotel.stars}*
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Bottom */}
                <div className="flex items-center justify-between mb-4">
                    {firstSchedule?.departureDate && (
                        <span className="text-sm text-gray-600">Đi: {formatDate(firstSchedule.departureDate)}</span>
                    )}

                    <span className="text-sm text-gray-600">
                        {firstSchedule ? `Còn: ${firstSchedule.seatsAvailable} chỗ` : 'Hết chỗ'}
                    </span>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between">
                    <div className="text-red-500 font-bold text-lg">
                        {firstSchedule ? formatPrice(firstSchedule.price?.adult) : 'Hết chỗ'}
                    </div>

                    <Link to={`/detail-product/${tour._id}`}>
                        <CustomButton text={'Giữ Chỗ'} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default CardBody;
