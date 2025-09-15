import React from 'react';

const AppSidebar = () => {
    return (
        <div className="app-sidebar">
            <h3>Bộ lọc</h3>
            <ul>
                <li>Hãng xe</li>
                <li>Giá</li>
                <li>Năm sản xuất</li>
                <li>Số km</li>
                <li>Kiểu dáng</li>
                {/* Add more filter options here */}
            </ul>
        </div>
    );
};

export default AppSidebar;
