<div align="center">

# 🌾 Digital Kisan Hub

### Track • Plan • Grow

A modern **agriculture intelligence dashboard** that helps farmers and analysts explore mandi prices, analyze trends, and make data-driven decisions.

<br>

## 🔗 Project Links

[![Live Demo](https://img.shields.io/badge/Live-Demo-success?style=for-the-badge&logo=render)](https://digital-kisan-hub.onrender.com/)

[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/Vallabh-01/Project_Kisan_Hub)

<br>

![React](https://img.shields.io/badge/React-Frontend-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)
![Firebase](https://img.shields.io/badge/Firebase-Authentication-orange?logo=firebase)
![Render](https://img.shields.io/badge/Deployment-Render-purple?logo=cloud)
![Status](https://img.shields.io/badge/Status-Active-success)

<br>
⚠️ The live demo may take <b>30–40 seconds to load initially</b> because the server wakes up from sleep.
</div>

---

# 📌 About The Project

Digital Kisan Hub is a **data-driven agriculture dashboard** built to simplify access to mandi price data and help users visualize agricultural market trends.

The platform provides **location-based crop price insights**, interactive charts, and a clean dashboard interface designed for exploring agricultural datasets efficiently.

---

# ✨ Key Features

🌾 **Mandi Price Tracking**
Access mandi price data for agricultural products across districts.

📊 **Price Trend Visualization**
Interactive graphs to analyze price trends over time.

📍 **District-Based Data Filtering**
Filter mandi prices by district across Maharashtra.

👤 **User Authentication**
Secure login system using Firebase Authentication.

📂 **Structured Agricultural Dataset**
Efficient data lookup using a local JSON dataset.

💻 **Desktop Optimized UI**
Currently optimized for **desktop screens**.

---

# 🖥️ Project Structure

```
Project_Kisan_Hub
│
├── public
│   └── data
│       └── maharashtra-mandi-full.json
│
├── src
│   ├── components
│   ├── pages
│   ├── css
│   └── firebase
│
├── server.js
├── package.json
└── README.md
```

---

# 🛠 Tech Stack

## Frontend

* React.js
* React Router
* Custom CSS

## Backend

* Node.js
* Express.js

## Services

* Firebase Authentication
* Firebase Firestore
* Firebase Storage

## Deployment

* Render

---

# ⚠️ Current Limitations

* UI is **not fully responsive yet**
* Optimized mainly for **desktop usage**
* Mobile support will be added in future updates

---

# 📊 Project Motivation

Agriculture generates massive amounts of market data, but much of it is **difficult for farmers to access or analyze**.

Digital Kisan Hub aims to bridge this gap by:

* Aggregating mandi price data
* Presenting it through **clean visual dashboards**
* Enabling **data-driven farming decisions**

---

# ⚙️ Run Locally

Clone the repository

```
git clone https://github.com/Vallabh-01/Project_Kisan_Hub.git
```

Navigate to project

```
cd Project_Kisan_Hub
```

Install dependencies

```
npm install
```

Copy `.env.example` to `.env` and fill in the Firebase and provider settings. Keep `.env` private. Run `npm start` for Express on port 5000 and `npm run dev` in a second terminal for Vite.

## Render configuration

In the Render web service, open **Environment** and set these variables using the corresponding provider credentials. A local `.env` file stays on your machine.

| Server variable | Provider | Features |
| --- | --- | --- |
| `WEATHER_API_KEY` | OpenWeather | Current weather and forecast |
| `NEWS_API_KEY` | NewsData.io | Agriculture news and weather alerts |
| `GNEWS_API_KEY` | GNews | Scheme news |

Use the existing `VITE_FIREBASE_*` names for Firebase web configuration. Use `npm ci && npm run build` as the build command and `npm start` as the start command. Select **Save, rebuild, and deploy** after updating the settings.

Older deployments may have the three provider variables prefixed with `VITE_`. Express accepts these during migration and prioritizes the server names above. Rotate any keys used in previous browser builds, set their replacements under the server names and remove the old variables. Never put keys in GitHub or browser code.

Check `/api/weather/current?district=Pune` and `/api/agri-news` after deployment. A missing key produces a startup warning naming the variable and a 503 on the affected routes. A 502 indicates that the upstream request failed. Check the server logs for the provider status.

---

# 🔮 Future Improvements

📱 Responsive mobile UI
🤖 AI-based crop price prediction
📊 Advanced analytics dashboard
🌍 Multi-language support for farmers

---

# 👨‍💻 Author

**Vallabh Pandav**

Aspiring developer passionate about building **data-driven web applications and impactful tech solutions**.

GitHub
https://github.com/Vallabh-01

---

# ⭐ Support

If you like this project, consider giving it a **⭐ on GitHub**.

It helps others discover the project and motivates further development.

---

<div align="center">

### 🌱 Empowering Farmers With Data

</div>
