import React from 'react';
import AppSidebar from './Customsidebar';  // Thanh điều hướng bên trái
import AppTopbar from './AppTopbar';    // Thanh menu trên cùng

const CustomLayout = ({ children }) => {
    return (
        <div className="custom-layout">
            
            <div className="layout-body">
                 <AppSidebar/>{/* Thanh sidebar */}
                <div className="content-area">
                    {children}  {/* Nội dung trang sẽ được hiển thị ở đây */}
                </div>
            </div>
        </div>
    );
};

export default CustomLayout;
