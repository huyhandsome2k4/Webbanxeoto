import React from 'react';

const AppSidebar = () => {
    return (
        <div className="app-sidebar">
            <div className="filter-section">
                <h3>Bộ lọc</h3>
                <ul>
                    <li>
                        <label>Hãng xe</label>
                        <select>
                            <option value="toyota">Toyota</option>
                            <option value="honda">Honda</option>
                            <option value="mazda">Mazda</option>
                            {/* Add more options here */}
                        </select>
                    </li>
                    <li>
                        <label>Giá</label>
                        <select>
                            <option value="under500">Dưới 500 triệu</option>
                            <option value="500to1000">500 triệu - 1 tỷ</option>
                            <option value="over1000">Trên 1 tỷ</option>
                        </select>
                    </li>
                    <li>
                        <label>Năm sản xuất</label>
                        <select>
                            <option value="2023">2023</option>
                            <option value="2022">2022</option>
                            <option value="2021">2021</option>
                        </select>
                    </li>
                    <li>
                        <label>Số km</label>
                        <select>
                            <option value="under10000">Dưới 10.000 km</option>
                            <option value="10000to50000">10.000 - 50.000 km</option>
                            <option value="over50000">Trên 50.000 km</option>
                        </select>
                    </li>
                </ul>
                <button className="apply-filters">Áp dụng lọc</button>
            </div>
        </div>
    );
};

export default AppSidebar;
