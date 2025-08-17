// Wrap everything to ensure DOM and scripts are loaded
window.onload = function () {
    // Initialize Auth0
    const auth0Client = new auth0.WebAuth({
        domain: "dev-zkw5nu21yjxzpvpr.us.auth0.com",
        clientID: "NV831vfawOOxzwe5Oq0mY1Xkx9gDP5Bf",
        redirectUri: "http://127.0.0.1:5500/index.html",
        responseType: "token id_token",
        scope: "openid profile email",
        audience: "https://weather-api.fidenz.com"
    });

    // DOM elements
    const btnLogin = document.getElementById("btn-login");
    const btnLogout = document.getElementById("btn-logout");
    const weatherDiv = document.getElementById("weather");
    const weatherBody = document.getElementById("weather-body");
    const mobileCards = document.getElementById("mobile-cards");
    const loading = document.getElementById("loading");
    const error = document.getElementById("error");
    const errorMessage = document.getElementById("error-message");
    const emptyState = document.getElementById("empty-state");

    // Helper function to show different states
    function showState(state) {
        const states = ['loading', 'error', 'empty-state'];
        states.forEach(s => {
            const element = document.getElementById(s);
            if (element) {
                element.style.display = s === state ? 'block' : 'none';
            }
        });
        
        if (state === 'data') {
            const tableContainer = document.querySelector('.table-container');
            if (tableContainer) tableContainer.style.display = 'block';
            if (mobileCards) mobileCards.style.display = 'block';
            weatherDiv.classList.add('show');
        } else {
            const tableContainer = document.querySelector('.table-container');
            if (tableContainer) tableContainer.style.display = state === 'data' ? 'block' : 'none';
            if (mobileCards) mobileCards.style.display = state === 'data' ? 'block' : 'none';
        }
    }

    // LOGIN
    btnLogin.addEventListener("click", () => {
        btnLogin.innerHTML = "🔄 Logging in...";
        btnLogin.disabled = true;
        
        setTimeout(() => {
            auth0Client.authorize();
        }, 500);
    });

    // LOGOUT
    btnLogout.addEventListener("click", () => {
        // Clear stored token
        localStorage.removeItem("accessToken");
        
        // Reset UI
        btnLogin.style.display = "inline-block";
        btnLogin.innerHTML = "🔐 Login to Continue";
        btnLogin.disabled = false;
        btnLogout.style.display = "none";
        weatherDiv.style.display = "none";
        weatherDiv.classList.remove('show');
        
        // Clear data
        if (weatherBody) weatherBody.innerHTML = "";
        if (mobileCards) mobileCards.innerHTML = "";
        
        // Reset states
        showState('loading');
    });

    // Parse Auth0 token from URL hash
    auth0Client.parseHash((err, authResult) => {
        if (authResult && authResult.accessToken) {
            // Save token to localStorage
            localStorage.setItem("accessToken", authResult.accessToken);

            // Remove the hash so parseHash won't run again incorrectly
            window.history.replaceState({}, document.title, window.location.pathname);

            // Update UI
            btnLogin.style.display = "none";
            btnLogout.style.display = "inline-block";
            
            // Fetch weather data
            fetchWeather(authResult.accessToken);
        } else if (err) {
            console.error("Auth0 error:", err);
            showError("Authentication failed: " + (err.error_description || err.error));
            btnLogin.innerHTML = "🔐 Login to Continue";
            btnLogin.disabled = false;
        } else {
            // Check if token already exists in localStorage
            const token = localStorage.getItem("accessToken");
            if (token) {
                btnLogin.style.display = "none";
                btnLogout.style.display = "inline-block";
                fetchWeather(token);
            }
        }
    });

    // Show error state
    function showError(message) {
        if (errorMessage) errorMessage.textContent = message;
        showState('error');
        weatherDiv.style.display = "block";
        weatherDiv.classList.add('show');
    }

    // Fetch weather data from backend
    function fetchWeather(token) {
        showState('loading');
        weatherDiv.style.display = "block";
        
        fetch("http://localhost:8080/api/weather", {
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }
        })
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            return res.json();
        })
        .then(data => {
            if (data.success && data.data && data.data.length > 0) {
                populateWeatherData(data.data);
                showState('data');
            } else if (data.success && (!data.data || data.data.length === 0)) {
                showState('empty-state');
                weatherDiv.classList.add('show');
            } else {
                showError("No weather data available from the server.");
            }
        })
        .catch(err => {
            console.error("Fetch error:", err);
            
            // Handle different types of errors
            let errorMsg = "Failed to connect to weather service.";
            
            if (err.message.includes("Failed to fetch")) {
                errorMsg = "Unable to connect to server. Please check your internet connection.";
            } else if (err.message.includes("401")) {
                errorMsg = "Authentication expired. Please login again.";
                // Auto logout on 401
                btnLogout.click();
                return;
            } else if (err.message.includes("403")) {
                errorMsg = "You don't have permission to access weather data.";
            } else if (err.message.includes("404")) {
                errorMsg = "Weather service not found. Please contact support.";
            } else if (err.message.includes("500")) {
                errorMsg = "Server error. Please try again later.";
            }
            
            showError(errorMsg);
        });
    }

    // Populate weather data in both table and mobile cards
    function populateWeatherData(weatherData) {
        // Clear existing data
        if (weatherBody) weatherBody.innerHTML = "";
        if (mobileCards) mobileCards.innerHTML = "";

        weatherData.forEach((w, index) => {
            // Validate data
            const cityName = w.cityName || "Unknown City";
            const description = w.description || "No description";
            const temperature = w.temperature || "N/A";

            // Table row for desktop
            if (weatherBody) {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><strong>${cityName}</strong></td>
                    <td style="text-transform: capitalize;">${description}</td>
                    <td><strong>${temperature}${temperature !== 'N/A' ? '°C' : ''}</strong></td>
                `;
                row.style.opacity = '0';
                row.style.transform = 'translateY(20px)';
                weatherBody.appendChild(row);

                // Animate row appearance
                setTimeout(() => {
                    row.style.transition = 'all 0.5s ease';
                    row.style.opacity = '1';
                    row.style.transform = 'translateY(0)';
                }, index * 100);
            }

            // Card for mobile
            if (mobileCards) {
                const card = document.createElement('div');
                card.className = 'weather-card';
                card.innerHTML = `
                    <div class="card-city">${cityName}</div>
                    <div class="card-description">${description}</div>
                    <div class="card-temperature">${temperature}${temperature !== 'N/A' ? '°C' : ''}</div>
                `;
                card.style.opacity = '0';
                card.style.transform = 'translateX(-20px)';
                mobileCards.appendChild(card);

                // Animate card appearance
                setTimeout(() => {
                    card.style.transition = 'all 0.5s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateX(0)';
                }, index * 100);
            }
        });
    }

    // Add retry functionality for failed requests
    function addRetryButton() {
        const retryBtn = document.createElement('button');
        retryBtn.className = 'btn';
        retryBtn.innerHTML = '🔄 Retry';
        retryBtn.style.marginTop = '1rem';
        retryBtn.onclick = () => {
            const token = localStorage.getItem("accessToken");
            if (token) {
                fetchWeather(token);
            } else {
                btnLogin.click();
            }
        };
        
        const errorElement = document.getElementById('error');
        if (errorElement && !errorElement.querySelector('.btn')) {
            errorElement.appendChild(retryBtn);
        }
    }

    // Enhanced error handling with retry option
    const originalShowError = showError;
    showError = function(message) {
        originalShowError(message);
        setTimeout(addRetryButton, 100);
    };

    // Auto-refresh functionality (optional)
    let refreshInterval;
    
    function startAutoRefresh() {
        // Refresh every 5 minutes
        refreshInterval = setInterval(() => {
            const token = localStorage.getItem("accessToken");
            if (token && weatherDiv.style.display !== "none") {
                console.log("Auto-refreshing weather data...");
                fetchWeather(token);
            }
        }, 5 * 60 * 1000);
    }

    function stopAutoRefresh() {
        if (refreshInterval) {
            clearInterval(refreshInterval);
            refreshInterval = null;
        }
    }

    // Start auto-refresh when data is loaded
    const originalPopulateWeatherData = populateWeatherData;
    populateWeatherData = function(data) {
        originalPopulateWeatherData(data);
        startAutoRefresh();
    };

    // Stop auto-refresh on logout
    const originalLogout = btnLogout.onclick;
    btnLogout.onclick = function() {
        stopAutoRefresh();
        originalLogout();
    };

    // Handle page visibility change (pause refresh when tab is hidden)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopAutoRefresh();
        } else {
            const token = localStorage.getItem("accessToken");
            if (token && weatherDiv.style.display !== "none") {
                startAutoRefresh();
            }
        }
    });

    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            if (e.target === btnLogin) {
                btnLogin.click();
            } else if (e.target === btnLogout) {
                btnLogout.click();
            }
        }
    });

    // Add loading animation to login button
    function animateLoginButton() {
        const originalText = btnLogin.innerHTML;
        let dots = 0;
        const loadingInterval = setInterval(() => {
            dots = (dots + 1) % 4;
            btnLogin.innerHTML = "🔄 Logging in" + ".".repeat(dots);
        }, 500);

        // Stop animation when auth completes or fails
        const observer = new MutationObserver(() => {
            if (btnLogin.style.display === "none" || !btnLogin.disabled) {
                clearInterval(loadingInterval);
                observer.disconnect();
            }
        });
        observer.observe(btnLogin, { attributes: true, attributeFilter: ['style', 'disabled'] });
    }

    // Update login click handler
    const originalLoginClick = btnLogin.onclick;
    btnLogin.onclick = function() {
        animateLoginButton();
        if (originalLoginClick) originalLoginClick();
    };
};