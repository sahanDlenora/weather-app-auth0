# Weather Application 🌤️

This project is a **secure web/API application** that retrieves and displays weather information.  
It integrates **authentication and authorization mechanisms** using **Auth0** with **MFA (Multi-Factor Authentication)** enabled.  

---

## 🚀 Features
- User login with **Auth0 authentication**
- **Multi-Factor Authentication (MFA)** enabled for security
- Fetch real-time weather data from the backend API
- Secure API access with **JWT tokens**
- CORS support for client-server communication

---

## 📂 Project Structure
```

weather-app/
│── weatherapp/               # Spring Boot API (Java)
│   ├── src/main/java/
│   │   ├── controller/    
│   │   ├── service/       
│   │   ├── model/        
│   │   └── config/        
│   └── resources/
│       ├── application.properties
│       └── city.json      
│
│── frontend/              # Frontend (HTML + JS)
│   ├── index.html         
│   ├── app.js             
│   └── style.css          
│
│── README.md              # Project Documentation

````

---

## ⚙️ Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/weather-app.git
cd weather-app
````

---

### 2. Backend Setup (Spring Boot)

1. Navigate to the backend folder:

   ```bash
   cd weatherapp
   ```
2. Update **`application.properties`** with your Auth0 and API credentials:

   ```properties
   auth0.audience=<your-api-identifier>   # e.g. https://weather-api.fidenz.com
   auth0.issuer=https://<your-tenant>.auth0.com/
   ```
3. Run the Spring Boot app:

   ```bash
   ./mvnw spring-boot:run
   ```
4. API should now run at:

   ```
   http://localhost:8080/api/weather
   ```

---

### 3. Frontend Setup

1. Navigate to the frontend folder:

   ```bash
   cd frontend
   ```
2. Update **`app.js`** with your Auth0 Client ID and Domain:

   ```javascript
   const auth0Client = new auth0.WebAuth({
        domain: "dev-zkw5nu21yjxzpvpr.us.auth0.com",
        clientID: "NV831vfawOOxzwe5Oq0mY1Xkx9gDP5Bf",
        redirectUri: "http://127.0.0.1:5500/index.html",
        responseType: "token id_token",
        scope: "openid profile email",
        audience: "https://weather-api.fidenz.com"
    });
   ```
3. Start a local server (example using VS Code Live Server or Python):

   ```bash
   # Python 3
   python -m http.server 5500
   ```
4. Open the frontend:

   ```
   http://127.0.0.1:5500/index.html
   ```

---

### 4. Authentication & MFA

* When logging in, Auth0 will require:

  1. **Username & Password**
  2. **MFA Code (OTP from Authenticator app)**
* After login, the app fetches an **access token** and securely calls the backend API.

---

## 🧪 Testing

* Try logging in with a valid Auth0 account.
* Enter the MFA code from your authenticator app.
* The weather data should load from the backend.

---

## 📜 Submission Instructions

1. Push the project to a **GitHub repository**.
2. Share repository access with:

   * `kanishka.d@fidenz.com`
   * `srimal.w@fidenz.com`
3. Ensure:

   * Code follows **clean coding practices**
   * README.md (this file) is included
   * API and frontend are working correctly

---

## 👨‍💻 Tech Stack

* **Backend**: Java, Spring Boot
* **Frontend**: HTML, JavaScript
* **Auth**: Auth0 with MFA
* **API Security**: JWT Tokens
* **Tools**: Maven, Git, VS Code

---

## 📧 Contact

For any issues, please contact the developer:
**Sahan Lenora** – *Software Engineering Undergraduate*
📩 Email: [sdlenora@gmail.com](mailto:sdlenora@gmail.com)
🔗 GitHub: [sahanDlenora](https://github.com/sahanDlenora)


