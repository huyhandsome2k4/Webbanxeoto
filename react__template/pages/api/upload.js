// /pages/api/upload.js
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

// Thư mục lưu ảnh
const uploadDir = path.join(process.cwd(), '/layout/images');

// Cấu hình formidable
const form = new formidable.IncomingForm();
form.uploadDir = uploadDir;
form.keepExtensions = true; // Giữ lại phần mở rộng của ảnh
form.multiples = false; // Không cho phép tải nhiều ảnh

export const config = {
  api: {
    bodyParser: false,  // Tắt bodyParser của Next.js
  },
};

// frontend/pages/api/auth.js

export async function loginUser(credentials) {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    return data;
  }
  
  export async function registerUser(credentials) {
    const response = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    return data;
  }

