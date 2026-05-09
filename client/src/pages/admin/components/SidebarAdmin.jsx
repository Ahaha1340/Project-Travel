import React from 'react';
import { Menu } from 'antd';
import {
    PieChartOutlined,
    AppstoreOutlined,
    CarOutlined,
    TeamOutlined,
    ShoppingOutlined,
    DollarOutlined,
    FileOutlined,
    MessageOutlined,
    PhoneOutlined,
    LogoutOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { requestLogout } from '../../../config/UserRequest'; // chỉnh lại path nếu cần

function SidebarAdmin({ selectedKey, onSelect }) {

    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await requestLogout();
            navigate('/');        // về trang home hoặc login
            window.location.reload();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const handleMenuClick = ({ key }) => {
        if (key === 'logout') {
            handleLogout();
            return;
        }

        onSelect && onSelect(key);
    };

    const menuItems = [
        {
            key: 'dashboard',
            icon: <PieChartOutlined />,
            label: <span className="font-medium">Thống kê</span>,
        },
        {
            key: 'category',
            icon: <AppstoreOutlined />,
            label: <span className="font-medium">Quản lý danh mục</span>,
        },
        {
            key: 'tour',
            icon: <CarOutlined />,
            label: <span className="font-medium">Quản lý tour</span>,
        },
        {
            type: 'divider',
        },
        {
            key: 'users',
            icon: <TeamOutlined />,
            label: <span className="font-medium">Quản lý người dùng</span>,
        },
        {
            key: 'orders',
            icon: <ShoppingOutlined />,
            label: <span className="font-medium">Đơn đặt tour</span>,
        },
        {
            key: 'coupon',
            icon: <DollarOutlined />,
            label: <span className="font-medium">Quản lý giảm giá</span>,
        },
        {
            key: 'blog',
            icon: <FileOutlined />,
            label: <span className="font-medium">Quản lý bài viết</span>,
        },
        {
            key: 'message',
            icon: <MessageOutlined />,
            label: <span className="font-medium">Quản lý tin nhắn</span>,
        },
        {
            key: 'contact',
            icon: <PhoneOutlined />,
            label: <span className="font-medium">Quản lý liên hệ</span>,
        },
        {
            key: 'flashSale',
            icon: <DollarOutlined />,
            label: <span className="font-medium">Flash Sale</span>,
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Đăng xuất',
        },
    ];

    return (
        <div className="flex flex-col">
            <Menu
                mode="inline"
                selectedKeys={[selectedKey]}
                onClick={handleMenuClick}
                items={menuItems}
                className="border-r-0 text-white"
                style={{ background: 'transparent' }}
                theme="dark"
            />
        </div>
    );
}

export default SidebarAdmin;