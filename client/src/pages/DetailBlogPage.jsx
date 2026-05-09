import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Spin, Button, Divider } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined } from '@ant-design/icons';
import { requestGetBlogById } from '../config/BlogRequest';

function DetailBlogPage() {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchBlogDetail = async () => {
            setLoading(true);
            try {
                const res = await requestGetBlogById(id);
                setBlog(res.metadata);
            } catch (error) {
                console.error('Lỗi khi tải chi tiết bài viết:', error);
                setError('Không thể tải bài viết. Vui lòng thử lại sau.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchBlogDetail();
        }
    }, [id]);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('vi-VN', options);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <div className="flex-1 flex justify-center items-center">
                    <Spin size="large" tip="Đang tải bài viết..." />
                </div>
                <Footer />
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <div className="flex-1 flex flex-col justify-center items-center">
                    <div className="text-xl text-red-500 mb-4">{error || 'Không tìm thấy bài viết'}</div>
                    <Link to="/blog">
                        <Button type="primary" icon={<ArrowLeftOutlined />}>
                            Quay lại danh sách bài viết
                        </Button>
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            {/* Banner */}
            <div className="relative h-[550px]">
                <img
                    src={
                        blog.image
                            ? `${import.meta.env.VITE_API_URL}/uploads/blogs/${blog.image}`
                            : 'https://via.placeholder.com/1200x600'
                    }
                    alt={blog.title}
                    className="w-full h-full"
                />
            </div>

            <main className="flex-1 pt-5 pb-16">
                <div className="max-w-5xl mx-auto px-2">
                    {/* BLOG HEADER */}
                    <div className="bg-white rounded-xl shadow-md p-5 mb-8">
                        <h1 className="text-4xl font-bold mb-4 leading-tight">{blog.title}</h1>

                        <div className="flex items-center text-gray-500 text-sm">
                            <CalendarOutlined className="mr-2" />
                            <span>Đăng ngày {formatDate(blog.createdAt)}</span>

                            {blog.updatedAt && blog.updatedAt !== blog.createdAt && (
                                <span className="ml-4">• Cập nhật {formatDate(blog.updatedAt)}</span>
                            )}
                        </div>
                    </div>

                    {/* BLOG CONTENT */}
                    <div className="bg-white rounded-xl shadow-md p-10">
                        <Divider orientation="left">Nội dung bài viết</Divider>

                        <div
                            className="prose prose-lg max-w-none blog-content
                            prose-img:rounded-lg
                            prose-p:leading-relaxed
                            prose-headings:font-bold"
                            dangerouslySetInnerHTML={{
                                __html: blog.content,
                            }}
                        />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default DetailBlogPage;
