import { useState, useEffect } from 'react';
import { Button, Select, DatePicker, Card, message } from 'antd';
import { SearchOutlined, CalendarOutlined, EnvironmentOutlined } from '@ant-design/icons';
import Slider from 'react-slick';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/vi';

import Banner1 from '../assets/images/hàn.jpg';
import Banner2 from '../assets/images/banner5.jpg';
import Banner3 from '../assets/images/nhật bản.jpg';
import Banner4 from '../assets/images/thái.jpg';

import { requestGetAllDestination } from '../config/TourRequest';

const { Option } = Select;
const { RangePicker } = DatePicker;

moment.locale('vi');

function Banner() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [destinations, setDestinations] = useState([]);
    const [date, setDate] = useState([]);
    const [selectedDestination, setSelectedDestination] = useState('');

    useEffect(() => {
        const fetchDestinations = async () => {
            const res = await requestGetAllDestination();
            setDestinations(res.metadata || []);
        };
        fetchDestinations();
    }, []);

    const bannerData = [
        { id: 1, image: Banner1 },
        { id: 2, image: Banner2 },
        { id: 3, image: Banner3 },
        { id: 4, image: Banner4 },
    ];

    const sliderSettings = {
        dots: false,
        infinite: true,
        speed: 800,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 2500,
        fade: true,
        pauseOnHover: true,
    };

    const handleSearch = async () => {
        try {
            setLoading(true);

            if (!selectedDestination && !date.length) {
                message.warning('Vui lòng chọn ít nhất một tiêu chí tìm kiếm!');
                return;
            }

            const searchParams = new URLSearchParams();

            if (selectedDestination) searchParams.set('destination', selectedDestination);

            if (date.length === 2) {
                searchParams.set('startDate', date[0].format('YYYY-MM-DD'));
                searchParams.set('endDate', date[1].format('YYYY-MM-DD'));
            }

            navigate(`/search-tour?${searchParams.toString()}`);
        } catch (error) {
            message.error('Có lỗi xảy ra!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="relative h-[75vh] overflow-hidden">
            {/* Slider */}
            <Slider {...sliderSettings} className="h-full">
                {bannerData.map((slide) => (
                    <div key={slide.id}>
                        <div
                            className="w-full h-[75vh] bg-cover bg-center"
                            style={{ backgroundImage: `url(${slide.image})` }}
                        >
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-black/10"></div>
                        </div>
                    </div>
                ))}
            </Slider>

            {/* Search Box */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4">
                <Card className="bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border-0">
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                        {/* Destination */}
                        <div>
                            <label className="text-sm font-medium flex items-center mb-1">
                                <EnvironmentOutlined className="mr-1" />
                                Điểm đến
                            </label>
                            <Select
                                placeholder="Chọn điểm đến"
                                size="large"
                                className="w-full"
                                showSearch
                                onChange={setSelectedDestination}
                            >
                                {destinations.map((item, index) => (
                                    <Option key={index} value={item}>
                                        {item}
                                    </Option>
                                ))}
                            </Select>
                        </div>

                        {/* Date */}
                        <div>
                            <label className="text-sm font-medium flex items-center mb-1">
                                <CalendarOutlined className="mr-1" />
                                Ngày khởi hành
                            </label>
                            <RangePicker
                                size="large"
                                className="w-full"
                                format="DD/MM/YYYY"
                                value={date}
                                onChange={(value) => setDate(value || [])}
                                disabledDate={(current) => current && current < moment().startOf('day')}
                            />
                        </div>

                        {/* Button */}
                        <Button
                            type="primary"
                            size="large"
                            icon={<SearchOutlined />}
                            onClick={handleSearch}
                            loading={loading}
                            className="w-full h-12 rounded-lg font-semibold bg-gradient-to-r from-[#FF3B2F] to-[#FF6F4A] border-0"
                        >
                            Tìm Tour
                        </Button>
                    </div>
                </Card>
            </div>
        </section>
    );
}

export default Banner;
