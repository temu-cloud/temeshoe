let featuredProducts = [
  { name: "Nike Air Max 90", price: 150, img: "nike1.jpg", images: ["nike1.jpg", "nike1-side.jpg", "nike1-back.jpg"] },
  { name: "Adidas Ultraboost", price: 140, img: "adidas1.png", images: ["adidas1.png", "adidas1-side.png"] },
  { name: "Puma RS-X", price: 130, img: "puma1.png", images: ["puma1-side.png", "puma1-top.png"] }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
updateCartCount();

// ==================== AUTHENTICATION FUNCTIONS ====================

// Check if user is logged in - UPDATED FOR 3 BUTTONS
function checkAuth() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  const authButtons = document.querySelectorAll('.navbar button');
  
  if (user) {
    // User is logged in - change buttons to show user info and logout
    // We have 3 buttons: Upload, User Profile, Log Out
    if (authButtons.length >= 3) {
      // Upload button stays the same
      authButtons[0].innerHTML = "📤 Upload";
      authButtons[0].onclick = openUploadModal;
      
      // User profile button (was Log In)
      authButtons[1].innerHTML = `👤 ${user.name.split(' ')[0]}`;
      authButtons[1].onclick = () => {
        alert(`Logged in as: ${user.name}\nEmail: ${user.email}`);
      };
      
      // Log Out button (was Sign Up)
      authButtons[2].textContent = "Log Out";
      authButtons[2].onclick = logoutUser;
    }
  } else {
    // User is not logged in - show default buttons
    // We have 3 buttons: Upload, Log In, Sign Up
    if (authButtons.length >= 3) {
      // Upload button
      authButtons[0].innerHTML = "📤 Upload";
      authButtons[0].onclick = openUploadModal;
      
      // Log In button
      authButtons[1].textContent = "Log In";
      authButtons[1].onclick = openLogin;
      
      // Sign Up button
      authButtons[2].textContent = "Sign Up";
      authButtons[2].onclick = openSignup;
    }
  }
}

// Register new user
function registerUser() {
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value.trim();
  
  // Validation
  if (!name || !email || !password) {
    showToast("Please fill in all fields");
    return;
  }
  
  if (password.length < 6) {
    showToast("Password must be at least 6 characters");
    return;
  }
  
  // Get existing users or create empty array
  const users = JSON.parse(localStorage.getItem("users")) || [];
  
  // Check if email already exists
  if (users.some(user => user.email === email)) {
    showToast("Email already registered");
    return;
  }
  
  // Create new user (in real app, password should be hashed!)
  const newUser = {
    id: Date.now(),
    name: name,
    email: email,
    password: password, // Note: In production, NEVER store plain passwords!
    createdAt: new Date().toISOString()
  };
  
  // Save user to localStorage
  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));
  
  // Auto login after registration
  localStorage.setItem("currentUser", JSON.stringify(newUser));
  
  showToast(`Welcome ${name}! Registration successful`);
  closeModal('signup-modal');
  
  // Update UI
  checkAuth();
  
  // Clear form
  document.getElementById("signup-name").value = "";
  document.getElementById("signup-email").value = "";
  document.getElementById("signup-password").value = "";
}

// Login user
function loginUser() {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value.trim();
  
  // Validation
  if (!email || !password) {
    showToast("Please enter email and password");
    return;
  }
  
  // Get users from localStorage
  const users = JSON.parse(localStorage.getItem("users")) || [];
  
  // Find user by email and password
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    // Login successful
    localStorage.setItem("currentUser", JSON.stringify(user));
    showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
    closeModal('login-modal');
    checkAuth();
    
    // Clear form
    document.getElementById("login-email").value = "";
    document.getElementById("login-password").value = "";
  } else {
    showToast("Invalid email or password");
  }
}

// Logout user
function logoutUser() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (user) {
    showToast(`Goodbye, ${user.name.split(' ')[0]}!`);
  }
  localStorage.removeItem("currentUser");
  checkAuth();
}

// Get current user
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

// Check if user is logged in (helper function)
function isLoggedIn() {
  return localStorage.getItem("currentUser") !== null;
}

// ==================== EXISTING FUNCTIONS (UNCHANGED) ====================

function updateCartCount() {
  const cartCount = document.getElementById("cart-count");
  if (cartCount) cartCount.textContent = cart.length;
}

function showToast(message) {
  // Create toast if it doesn't exist
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #53D21C;
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      z-index: 1000;
      opacity: 0;
      transform: translateY(-20px);
      transition: all 0.3s ease;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    document.body.appendChild(toast);
  }
  
  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateY(0)";
  
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-20px)";
  }, 2000);
}

function openQuickView(index) {
  const p = featuredProducts[index];
  document.getElementById("quick-img").src = p.img;
  document.getElementById("quick-title").textContent = p.name;
  document.getElementById("quick-desc").textContent = `$${p.price} - Premium quality. Best comfort.`;
  const carousel = document.getElementById("quick-images");
  carousel.innerHTML = p.images.map(img => `<img src="${img}" onclick="document.getElementById('quick-img').src='${img}'" />`).join('');
  document.getElementById("quickViewModal").style.display = "flex";
  document.getElementById("quickViewModal").dataset.index = index;
}

function closeQuickView() {
  document.getElementById("quickViewModal").style.display = "none";
}

function addQuickViewToCart() {
  // Check if user is logged in before adding to cart
  if (!isLoggedIn()) {
    showToast("Please log in to add items to cart");
    openLogin();
    return;
  }
  
  const index = document.getElementById("quickViewModal").dataset.index;
  const size = document.getElementById("quick-size").value;
  const product = featuredProducts[index];
  const selectedImage = document.getElementById("quick-img").src;
  const item = { name: product.name, price: parseFloat(product.price), size: size, image: selectedImage };
  cart.push(item);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast("Item added to cart!");
  closeQuickView();
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

function openLogin() {
  document.getElementById("login-modal").style.display = "flex";
}

function openSignup() {
  document.getElementById("signup-modal").style.display = "flex";
}

function filterProducts() {
  const input = document.getElementById("searchBar").value.toLowerCase();
  const filtered = featuredProducts.filter(p => p.name.toLowerCase().includes(input));
  const container = document.getElementById("featured-products");
  container.innerHTML = filtered.map((p, i) => `
    <div class="product-card">
      <img src="${p.img}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p>$${p.price}</p>
      <button onclick="openQuickView(${i})">Quick View</button>
    </div>
  `).join('');
}

window.onload = function () {
  const container = document.getElementById("featured-products");
  container.innerHTML = featuredProducts.map((p, i) => `
    <div class="product-card">
      <img src="${p.img}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p>$${p.price}</p>
      <button onclick="openQuickView(${i})">Quick View</button>
    </div>
  `).join('');
  updateCartCount();
  
  // Check authentication status on page load
  checkAuth();
  
  // Add sample users if none exist (for testing)
  if (!localStorage.getItem("users")) {
    const sampleUsers = [
      {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        password: "123456",
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem("users", JSON.stringify(sampleUsers));
  }
};

function toggleNavbar() {
  document.getElementById("navbar").classList.toggle("show");
}

// Add keyboard support for login (press Enter to submit)
document.addEventListener('DOMContentLoaded', function() {
  // Add Enter key support for login form
  const loginPassword = document.getElementById('login-password');
  if (loginPassword) {
    loginPassword.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        loginUser();
      }
    });
  }
  
  // Add Enter key support for signup form
  const signupPassword = document.getElementById('signup-password');
  if (signupPassword) {
    signupPassword.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        registerUser();
      }
    });
  }
});

// ==================== UPLOAD FUNCTIONALITY - ADDED AT THE END ====================

function openUploadModal() {
  // Check if user is logged in
  if (!isLoggedIn()) {
    showToast("Please log in to upload sneakers");
    openLogin();
    return;
  }
  
  // Show the upload modal
  document.getElementById("upload-modal").style.display = "flex";
  
  // Clear previous image previews
  const preview = document.getElementById("image-preview");
  if (preview) {
    preview.innerHTML = "";
  }
  
  // Clear form
  document.getElementById("upload-name").value = "";
  document.getElementById("upload-brand").selectedIndex = 0;
  document.getElementById("upload-price").value = "";
  document.getElementById("upload-description").value = "";
  document.getElementById("upload-size").selectedIndex = 0;
  document.getElementById("upload-condition").selectedIndex = 0;
  document.getElementById("upload-images").value = "";
}

// Function to preview images
function previewUploadedImages(input) {
  const preview = document.getElementById("image-preview");
  if (!preview) return;
  
  preview.innerHTML = "";
  
  if (input.files && input.files.length > 0) {
    // Limit to 5 images
    if (input.files.length > 5) {
      showToast("Maximum 5 images allowed");
      input.value = "";
      return;
    }
    
    for (let i = 0; i < input.files.length; i++) {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = document.createElement('img');
        img.src = e.target.result;
        img.className = 'preview-image';
        img.alt = `Preview ${i + 1}`;
        img.style.width = "80px";
        img.style.height = "80px";
        img.style.objectFit = "cover";
        img.style.margin = "5px";
        img.style.borderRadius = "5px";
        preview.appendChild(img);
      };
      reader.readAsDataURL(input.files[i]);
    }
  }
}

// Function to handle file input change
function setupUploadImagePreview() {
  const uploadImagesInput = document.getElementById("upload-images");
  if (uploadImagesInput) {
    uploadImagesInput.addEventListener("change", function() {
      previewUploadedImages(this);
    });
  }
}

// Main upload function
function uploadSneaker() {
  // Get form values
  const name = document.getElementById("upload-name").value.trim();
  const brand = document.getElementById("upload-brand").value;
  const price = document.getElementById("upload-price").value;
  const description = document.getElementById("upload-description").value.trim();
  const size = document.getElementById("upload-size").value;
  const condition = document.getElementById("upload-condition").value;
  const filesInput = document.getElementById("upload-images");
  
  // Validation
  if (!name || !brand || !price) {
    showToast("Please fill in all required fields");
    return;
  }
  
  if (isNaN(price) || parseFloat(price) <= 0) {
    showToast("Please enter a valid price");
    return;
  }
  
  // Get current user
  const user = getCurrentUser();
  if (!user) {
    showToast("Please log in to upload");
    openLogin();
    return;
  }
  
  // Generate image names (in a real app, you'd upload to a server)
  const images = [];
  if (filesInput.files && filesInput.files.length > 0) {
    for (let i = 0; i < Math.min(filesInput.files.length, 5); i++) {
      // Generate a unique filename based on brand and timestamp
      const timestamp = Date.now();
      const fileName = `${brand.toLowerCase()}-${timestamp}-${i}.jpg`;
      images.push(fileName);
    }
  } else {
    // Use a default image if no files uploaded
    images.push("default-sneaker.jpg");
  }
  
  // Create new product object
  const newProduct = {
    id: Date.now(),
    name: name,
    price: parseFloat(price),
    img: images[0], // First image as main image
    images: images,
    brand: brand,
    description: description || "No description provided",
    size: size || "Not specified",
    condition: condition || "New",
    seller: user.name,
    uploadedAt: new Date().toISOString()
  };
  
  // Add to featuredProducts array
  featuredProducts.push(newProduct);
  
  // Save to localStorage for persistence
  localStorage.setItem("featuredProducts", JSON.stringify(featuredProducts));
  
  // Also save to uploaded products list
  const uploadedProducts = JSON.parse(localStorage.getItem("uploadedProducts")) || [];
  uploadedProducts.push(newProduct);
  localStorage.setItem("uploadedProducts", JSON.stringify(uploadedProducts));
  
  // Update the display
  const container = document.getElementById("featured-products");
  if (container) {
    container.innerHTML = featuredProducts.map((p, i) => `
      <div class="product-card">
        <img src="${p.img}" alt="${p.name}" />
        <h3>${p.name}</h3>
        <p>$${p.price}</p>
        <button onclick="openQuickView(${i})">Quick View</button>
      </div>
    `).join('');
  }
  
  // Close the modal
  closeModal('upload-modal');
  
  // Show success message
  showToast(`${name} uploaded successfully!`);
  
  // Redirect to appropriate brand page based on selection
  setTimeout(() => {
    if (brand === "Nike") {
      window.location.href = "nike.html";
    } else if (brand === "Adidas") {
      window.location.href = "adidas.html";
    } else if (brand === "Puma") {
      window.location.href = "puma.html";
    }
  }, 1500);
}

// Initialize upload functionality when page loads
document.addEventListener('DOMContentLoaded', function() {
  // Setup image preview for upload
  setupUploadImagePreview();
  
  // Load previously uploaded products from localStorage
  const savedProducts = JSON.parse(localStorage.getItem("featuredProducts"));
  if (savedProducts && savedProducts.length > 0) {
    // Keep the original featuredProducts and add saved ones
    // But avoid duplicates
    savedProducts.forEach(savedProduct => {
      if (!featuredProducts.some(p => p.id === savedProduct.id)) {
        featuredProducts.push(savedProduct);
      }
    });
  }
});