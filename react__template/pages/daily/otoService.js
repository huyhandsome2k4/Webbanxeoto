import axios from "axios"
const API_URL = "http://localhost:5000/xeoto"

const xeOToService = {
  getAllCars: async () => {
    try {
      const response = await axios.get(API_URL)
      return response.data
    } catch (error) {
      throw new Error("Error fetching cars data: " + error.message)
    }
  },

  getCarById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`)
      return response.data
    } catch (error) {
      throw new Error("Error fetching car by ID: " + error.message)
    }
  },

  addCar: async (carData, formData) => {
    try {
      const data = new FormData();
      
      // Append all car data fields
      for (const key in carData) {
        if (key !== 'image_url' || typeof carData[key] !== 'object') {
          data.append(key, carData[key]);
        }
      }
      
      // Append file if exists
      if (carData.image_url instanceof File) {
        data.append('file', carData.image_url);
      }
      
      console.log("Sending data to server:", Object.fromEntries(data));
      
      const response = await axios.post(API_URL, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      console.log("Server response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Full error:", error);
      throw new Error("Error adding car: " + error.message);
    }
  },

  updateCar: async (carData, formData) => {
    try {
      const response = await axios.put(`${API_URL}/${carData.ma_xe}`, carData, {
        headers: { "Content-Type": "multipart/form-data" },
        data: formData,
      })
      return response.data
    } catch (error) {
      throw new Error("Error updating car: " + error.message)
    }
  },

  deleteCar: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`)
    } catch (error) {
      throw new Error("Error deleting car: " + error.message)
    }
  },

  // Hàm tải ảnh lên
  uploadCarImage: async (imageFile) => {
    const formData = new FormData()
    formData.append("file", imageFile) // Đảm bảo 'file' là tên trường bạn sử dụng trong backend
    try {
      const response = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      return response.data // Trả về đường dẫn ảnh đã upload
    } catch (error) {
      console.error("Error uploading image:", error)
      throw new Error("Failed to upload image")
    }
  },

  // Thêm hàm mới để lấy xe theo ngày đăng
  getCarsByDateRange: async (startDate, endDate) => {
    try {
      const response = await axios.get(`${API_URL}/by-date`, {
        params: { startDate, endDate },
      })
      return response.data
    } catch (error) {
      throw new Error("Error fetching cars by date range: " + error.message)
    }
  },

  // Thêm hàm mới để sắp xếp xe theo ngày đăng
  getCarsSortedByDate: async (sortOrder = "desc") => {
    try {
      const response = await axios.get(`${API_URL}/sorted-by-date`, {
        params: { sortOrder },
      })
      return response.data
    } catch (error) {
      throw new Error("Error fetching cars sorted by date: " + error.message)
    }
  },
}

export default xeOToService
