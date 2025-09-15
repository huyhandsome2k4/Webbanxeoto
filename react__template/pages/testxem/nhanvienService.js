import axios from 'axios';
const API_URL = 'http://localhost:5000/banxe';

const userService = {
    getAllUsers: async () => {
        try {
            const response = await axios.get(API_URL);
            return response.data;
        } catch (error) {
            throw new Error('Error fetching data: ' + error.message);
        }
    },

    getUserById: async (id) => {
        try {
            const response = await axios.get(`${API_URL}/${id}`);
            return response.data;
        } catch (error) {
            throw new Error('Error fetching record by ID: ' + error.message);
        }
    },

    addUser: async (userData) => {
        try {
            const { id, ...dataWithoutId } = userData;
            const response = await axios.post(API_URL, dataWithoutId);
            return response.data;
        } catch (error) {
            throw new Error('Error adding record: ' +error.message);
        }
    },

    updateUser: async (userData) => {
        try {
            const response = await axios.put(`${API_URL}/${userData.user_id}`, userData);
            return response.data;
        } catch (error) {
            throw new Error('Error updating record: ' + error.message);
        }
    },

    deleteUser: async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
        } catch (error) {
            throw new Error('Error deleting record: ' + error.message);
        }
    }
};

export default userService;