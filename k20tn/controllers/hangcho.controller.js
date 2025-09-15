const db = require('../common/db');  // Import kết nối từ db.js

// API để tạo bản tin bán xe (thêm vào bảng hang_cho)
exports.createListing = (req, res) => {
    const { 
        hang_xe, 
        dong_xe, 
        nam_san_xuat, 
        gia, 
        so_km_da_di, 
        loai_nhien_lieu, 
        hop_so, 
        mau_sac, 
        tinh_trang, 
        mo_ta, 
        image_url, 
        ma_tai_khoan  
    } = req.body;

    // Kiểm tra dữ liệu có hợp lệ không
    if (!hang_xe || !dong_xe || !gia || !so_km_da_di) {
        return res.status(400).send({ message: 'Vui lòng điền đầy đủ thông tin' });
    }

    console.log('Received data:', req.body);  // Log dữ liệu nhận từ frontend

    const sqlString = 'INSERT INTO hang_cho (hang_xe, dong_xe, nam_san_xuat, gia, so_km_da_di, loai_nhien_lieu, hop_so, mau_sac, tinh_trang, mo_ta, image_url, ma_tai_khoan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

    db.query(sqlString, [
        hang_xe, 
        dong_xe, 
        nam_san_xuat, 
        gia, 
        so_km_da_di, 
        loai_nhien_lieu, 
        hop_so, 
        mau_sac, 
        tinh_trang, 
        mo_ta, 
        image_url, 
        ma_tai_khoan
    ], (err, result) => {
        if (err) {
            console.error('Error inserting data:', err);  // Log lỗi
            return res.status(500).send({ message: 'Lỗi khi đăng tin' });
        }
        console.log('Successfully inserted:', result);  // Log kết quả của SQL
        res.status(201).send({ message: 'Đăng tin thành công, chờ kiểm duyệt!' });
    });
};

// API để duyệt tin đăng
exports.approveListing = (req, res) => {
    const { ma_xe } = req.body;  // Lấy mã xe từ request
  
    if (!ma_xe) {
      return res.status(400).send({ message: 'Mã xe không hợp lệ' });
    }

    // Cập nhật trạng thái tin đăng trong bảng hàng chờ thành "approved"
    const updateStatusSql = 'UPDATE hang_cho SET trang_thai = "approved" WHERE ma_xe = ?';
    console.log('Running SQL query:', updateStatusSql, ma_xe);
    db.query(updateStatusSql, [ma_xe], (err, result) => {
        if (err) {
            console.error('Error updating status:', err);  // Log lỗi
            return res.status(500).send({ message: 'Có lỗi xảy ra khi duyệt tin đăng' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).send({ message: 'Không tìm thấy tin đăng với mã xe này' });
        }
    
        // Sau khi duyệt, chuyển tin sang bảng xe_oto
        const getListingSql = 'SELECT * FROM hang_cho WHERE ma_xe = ?';
        db.query(getListingSql, [ma_xe], (err, listingResult) => {
            if (err || listingResult.length === 0) {
                console.error('Error or no data from hang_cho:', err);
                return res.status(500).send({ message: 'Lỗi khi lấy tin đăng từ bảng hàng chờ' });
            }

            const listing = listingResult[0];
            console.log('Inserting into xe_o_to with data:', listing);
            const insertCarSql = 'INSERT INTO xe_o_to (hang_xe, dong_xe, nam_san_xuat, gia, so_km_da_di, loai_nhien_lieu, hop_so, mau_sac, tinh_trang, mo_ta, image_url, ma_tai_khoan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
            db.query(insertCarSql, [
                listing.hang_xe,
                listing.dong_xe,
                listing.nam_san_xuat,
                listing.gia,
                listing.so_km_da_di,
                listing.loai_nhien_lieu,
                listing.hop_so,
                listing.mau_sac,
                listing.tinh_trang,
                listing.mo_ta,
                listing.image_url,
                listing.ma_tai_khoan
            ], (err, insertResult) => {
                if (err) {
                    console.error('Error inserting into xe_o_to:', err);  // Log lỗi khi chèn vào bảng xe_oto
                    return res.status(500).send({ message: 'Lỗi khi thêm xe vào bảng xe_oto' });
                }
                console.log('Successfully inserted into xe_o_to:', insertResult);
                // Sau khi thêm xe vào bảng xe_oto, xóa tin khỏi bảng hàng chờ
                const deleteSql = 'DELETE FROM hang_cho WHERE ma_xe = ?';
                console.log('Deleting listing with ma_xe:', ma_xe);
                db.query(deleteSql, [ma_xe], (err, deleteResult) => {
                    if (err) {
                        console.error('Error deleting from hang_cho:', err);  // Log lỗi khi xóa
                        return res.status(500).send({ message: 'Lỗi khi xóa tin đăng khỏi bảng hàng chờ' });
                    }
                    console.log('Successfully deleted from hang_cho:', deleteResult);
                    res.status(200).send({ message: 'Tin đăng đã được duyệt và thêm vào bảng xe ô tô' });
                });

            });
        });
    });
};

// API để từ chối tin đăng
exports.rejectListing = (req, res) => {
    const { ma_xe } = req.body;
  
    if (!ma_xe) {
      return res.status(400).send({ message: 'Mã xe không hợp lệ' });
    }
  
    const sqlString = 'DELETE FROM hang_cho WHERE ma_xe = ?';
  
    db.query(sqlString, [ma_xe], (err, result) => {
      if (err) {
        console.error('Error rejecting listing:', err);  // Log lỗi khi từ chối tin đăng
        return res.status(500).send({ message: 'Có lỗi xảy ra khi từ chối tin đăng' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).send({ message: 'Không tìm thấy tin đăng với mã xe này' });
      }
  
      res.status(200).send({ message: 'Tin đăng đã bị từ chối' });
    });
};

// API để lấy tất cả tin đăng
exports.getAllListings = (req, res) => {
    db.query('SELECT * FROM hang_cho', (err, result) => {
        if (err) {
            console.error('Error fetching listings:', err);  // Log lỗi khi truy vấn
            return res.status(500).send({ message: 'Error fetching listings' });
        }
        res.status(200).json(result);  // Trả về dữ liệu dưới dạng JSON
    });
};
