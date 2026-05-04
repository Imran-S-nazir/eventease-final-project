// -------------------- Register --------------------
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const confirmPassword = document.getElementById("confirmPassword").value.trim();
    const registerMessage = document.getElementById("registerMessage");

    if (password.length < 6) {
      registerMessage.style.color = "red";
      registerMessage.innerText = "Password must be at least 6 characters.";
      return;
    }

    if (password !== confirmPassword) {
      registerMessage.style.color = "red";
      registerMessage.innerText = "Password and confirm password do not match.";
      return;
    }

    const user = {
      name: name,
      email: email,
      password: password
    };

    localStorage.setItem("eventeaseUser", JSON.stringify(user));

    registerMessage.style.color = "green";
    registerMessage.innerText = "Registration successful! Redirecting to login...";

    setTimeout(function () {
      window.location.href = "login.html";
    }, 1200);
  });
}

// -------------------- Login --------------------
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    const loginMessage = document.getElementById("loginMessage");

    // Admin Login
    if (email === "admin@eventease.com" && password === "admin123") {
      localStorage.setItem("isAdminLoggedIn", "true");

      loginMessage.style.color = "green";
      loginMessage.innerText = "Admin login successful! Redirecting...";

      setTimeout(function () {
        window.location.href = "admin.html";
      }, 1000);

      return;
    }

    // User Login
    const savedUser = JSON.parse(localStorage.getItem("eventeaseUser"));

    if (!savedUser) {
      loginMessage.style.color = "red";
      loginMessage.innerText = "No account found. Please register first.";
      return;
    }

    if (email === savedUser.email && password === savedUser.password) {
      localStorage.setItem("isLoggedIn", "true");

      loginMessage.style.color = "green";
      loginMessage.innerText = "Login successful! Redirecting...";

      setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 1000);
    } else {
      loginMessage.style.color = "red";
      loginMessage.innerText = "Invalid email or password.";
    }
  });
}

// -------------------- Protect User Dashboard --------------------
if (window.location.pathname.includes("dashboard.html")) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  if (isLoggedIn !== "true") {
    window.location.href = "login.html";
  }
}

// -------------------- Protect Admin Dashboard --------------------
if (window.location.pathname.includes("admin.html")) {
  const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");

  if (isAdminLoggedIn !== "true") {
    window.location.href = "login.html";
  }
}

// -------------------- Load Dashboard User --------------------
const welcomeUser = document.getElementById("welcomeUser");

if (welcomeUser) {
  const savedUser = JSON.parse(localStorage.getItem("eventeaseUser"));

  if (savedUser) {
    welcomeUser.innerText = `Welcome, ${savedUser.name}`;
    document.getElementById("bookingName").value = savedUser.name;
    document.getElementById("bookingEmail").value = savedUser.email;
  }
}

// -------------------- Logout User --------------------
function logoutUser() {
  localStorage.removeItem("isLoggedIn");
  window.location.href = "login.html";
}

// -------------------- Logout Admin --------------------
function logoutAdmin() {
  localStorage.removeItem("isAdminLoggedIn");
  window.location.href = "login.html";
}

// -------------------- Booking System --------------------
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const booking = {
      id: Date.now(),
      name: document.getElementById("bookingName").value,
      email: document.getElementById("bookingEmail").value,
      eventType: document.getElementById("eventType").value,
      eventDate: document.getElementById("eventDate").value,
      location: document.getElementById("location").value,
      guests: document.getElementById("guests").value,
      budget: document.getElementById("budget").value,
      message: document.getElementById("eventMessage").value,
      status: "Pending"
    };

    const bookings = JSON.parse(localStorage.getItem("eventBookings")) || [];
    bookings.push(booking);

    localStorage.setItem("eventBookings", JSON.stringify(bookings));

    document.getElementById("bookingMessage").innerText =
      "Booking submitted successfully! Your booking status is Pending.";

    bookingForm.reset();

    const savedUser = JSON.parse(localStorage.getItem("eventeaseUser"));
    if (savedUser) {
      document.getElementById("bookingName").value = savedUser.name;
      document.getElementById("bookingEmail").value = savedUser.email;
    }

    displayUserBookings();
  });
}

// -------------------- Display User Bookings --------------------
function displayUserBookings() {
  const bookingList = document.getElementById("bookingList");
  const totalBookings = document.getElementById("totalBookings");

  if (!bookingList) return;

  const savedUser = JSON.parse(localStorage.getItem("eventeaseUser"));
  const allBookings = JSON.parse(localStorage.getItem("eventBookings")) || [];

  const userBookings = savedUser
    ? allBookings.filter(function (booking) {
        return booking.email === savedUser.email;
      })
    : [];

  if (totalBookings) {
    totalBookings.innerText = userBookings.length;
  }

  if (userBookings.length === 0) {
    bookingList.innerHTML = "<p>No bookings yet. Submit your first event booking.</p>";
    return;
  }

  bookingList.innerHTML = "";

  userBookings.forEach(function (booking, index) {
    const item = document.createElement("div");
    item.className = "booking-item";

    item.innerHTML = `
      <h3>${index + 1}. ${booking.eventType}</h3>
      <p><strong>Name:</strong> ${booking.name}</p>
      <p><strong>Email:</strong> ${booking.email}</p>
      <p><strong>Date:</strong> ${booking.eventDate}</p>
      <p><strong>Location:</strong> ${booking.location}</p>
      <p><strong>Guests:</strong> ${booking.guests}</p>
      <p><strong>Budget:</strong> ₹${booking.budget}</p>
      <p><strong>Message:</strong> ${booking.message || "No extra requirements"}</p>
      <span class="status ${booking.status.toLowerCase()}">${booking.status}</span>
    `;

    bookingList.appendChild(item);
  });
}

displayUserBookings();

// -------------------- Display Admin Bookings --------------------
function displayAdminBookings() {
  const adminBookingList = document.getElementById("adminBookingList");

  if (!adminBookingList) return;

  const bookings = JSON.parse(localStorage.getItem("eventBookings")) || [];

  const total = bookings.length;
  const pending = bookings.filter((booking) => booking.status === "Pending").length;
  const confirmed = bookings.filter((booking) => booking.status === "Confirmed").length;
  const cancelled = bookings.filter((booking) => booking.status === "Cancelled").length;

  document.getElementById("adminTotalBookings").innerText = total;
  document.getElementById("adminPendingBookings").innerText = pending;
  document.getElementById("adminConfirmedBookings").innerText = confirmed;
  document.getElementById("adminCancelledBookings").innerText = cancelled;

  if (bookings.length === 0) {
    adminBookingList.innerHTML = "<p>No bookings available yet.</p>";
    return;
  }

  adminBookingList.innerHTML = "";

  bookings.forEach(function (booking, index) {
    const item = document.createElement("div");
    item.className = "booking-item admin-booking-item";

    item.innerHTML = `
      <h3>${index + 1}. ${booking.eventType}</h3>
      <p><strong>Customer:</strong> ${booking.name}</p>
      <p><strong>Email:</strong> ${booking.email}</p>
      <p><strong>Date:</strong> ${booking.eventDate}</p>
      <p><strong>Location:</strong> ${booking.location}</p>
      <p><strong>Guests:</strong> ${booking.guests}</p>
      <p><strong>Budget:</strong> ₹${booking.budget}</p>
      <p><strong>Message:</strong> ${booking.message || "No extra requirements"}</p>

      <label><strong>Update Status:</strong></label>
      <select onchange="updateBookingStatus(${booking.id}, this.value)" class="status-select">
        <option value="Pending" ${booking.status === "Pending" ? "selected" : ""}>Pending</option>
        <option value="Confirmed" ${booking.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
        <option value="Cancelled" ${booking.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
      </select>

      <span class="status ${booking.status.toLowerCase()}">${booking.status}</span>
    `;

    adminBookingList.appendChild(item);
  });
}

displayAdminBookings();

// -------------------- Update Booking Status --------------------
function updateBookingStatus(id, newStatus) {
  const bookings = JSON.parse(localStorage.getItem("eventBookings")) || [];

  const updatedBookings = bookings.map(function (booking) {
    if (booking.id === id) {
      booking.status = newStatus;
    }

    return booking;
  });

  localStorage.setItem("eventBookings", JSON.stringify(updatedBookings));

  displayAdminBookings();
}