import axios from "axios"

const API_URL = "http://localhost:5000/tk" // Update this URL to match the correct endpoint for accounts

const taiKhoanService = {
  // Fetch all accounts
  getAllAccounts: async () => {
    try {
      const response = await axios.get(API_URL)
      return response.data
    } catch (error) {
      throw new Error("Error fetching accounts data: " + error.message)
    }
  },

  // Fetch an account by ID
  getAccountById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`)
      return response.data
    } catch (error) {
      throw new Error("Error fetching account by ID: " + error.message)
    }
  },

  // Add a new account
  addAccount: async (accountData) => {
    try {
      const { ma_tai_khoan, ...dataWithoutId } = accountData // Remove ma_tai_khoan if it's provided
      const response = await axios.post(API_URL, dataWithoutId)
      return response.data
    } catch (error) {
      throw new Error("Error adding account: " + error.message)
    }
  },

  // Update an existing account
  updateAccount: async (accountData) => {
    try {
      // Create a copy to avoid modifying the original object
      const dataToSend = { ...accountData }

      // If password field is empty, remove it to avoid overwriting with empty string
      if (dataToSend.mat_khau === "") {
        delete dataToSend.mat_khau
      }

      const response = await axios.put(`${API_URL}/${accountData.ma_tai_khoan}`, dataToSend)
      return response.data
    } catch (error) {
      throw new Error("Error updating account: " + error.message)
    }
  },

  // Delete an account by ID
  deleteAccount: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`)
    } catch (error) {
      throw new Error("Error deleting account: " + error.message)
    }
  },

  // Login
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        email: email,
        mat_khau: password,
      })
      return response.data
    } catch (error) {
      throw new Error("Login failed: " + (error.response?.data?.message || error.message))
    }
  },
}

export default taiKhoanService
