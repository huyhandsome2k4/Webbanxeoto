import axios from 'axios';

const API_URL = 'http://localhost:5000/daily'; // Update this URL to match the correct endpoint for dealers

const daiLyService = {
    // Fetch all dealers
    getAllDealers: async () => {
        try {
            const response = await axios.get(API_URL);
            return response.data;
        } catch (error) {
            throw new Error('Error fetching dealers data: ' + error.message);
        }
    },

    // Fetch a dealer by their ID
    getDealerById: async (id) => {
        try {
            const response = await axios.get(`${API_URL}/${id}`);
            return response.data;
        } catch (error) {
            throw new Error('Error fetching dealer by ID: ' + error.message);
        }
    },

    // Add a new dealer
    addDealer: async (dealerData) => {
        try {
            const { ma_dai_ly, ...dataWithoutId } = dealerData; // Remove ma_dai_ly if it's provided
            const response = await axios.post(API_URL, dataWithoutId);
            return response.data;
        } catch (error) {
            throw new Error('Error adding dealer: ' + error.message);
        }
    },

    // Update an existing dealer
    updateDealer: async (dealerData) => {
        try {
            const response = await axios.put(`${API_URL}/${dealerData.ma_dai_ly}`, dealerData);
            return response.data;
        } catch (error) {
            throw new Error('Error updating dealer: ' + error.message);
        }
    },

    // Delete a dealer by their ID
    deleteDealer: async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
        } catch (error) {
            throw new Error('Error deleting dealer: ' + error.message);
        }
    }
};

export default daiLyService;
