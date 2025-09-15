// frontend/public/javascripts/loginSignup.js

// Đăng ký
document.getElementById("signupForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    
    fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })
    .then(response => response.json())
    .then(data => {
      console.log(data);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
    })
    .catch(error => console.error('Error:', error));
  });
  
  // Đăng nhập
  document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();
  
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    
    fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })
    .then(response => response.json())
    .then(data => {
      console.log(data);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
    })
    .catch(error => console.error('Error:', error));
  });
  