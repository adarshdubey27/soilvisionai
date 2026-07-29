# SoilVisionAI

### Intelligent Soil & Crop Recommendation System

SoilVisionAI is an **AI-powered precision agriculture system** that helps farmers determine the **most suitable crop for cultivation** based on soil nutrients and environmental conditions.

The system integrates **Machine Learning, Mobile Application Development, and Cloud APIs** to provide farmers with **data-driven crop recommendations within seconds**.

This project was developed as part of the **Master of Computer Applications (MCA) Capstone Project** at the **University of Mumbai (2025–2026)**. 

---

# Project Overview

Agriculture in India often relies on traditional crop selection methods, which can lead to poor yields and financial losses due to mismatches between soil conditions and crop requirements.

**SoilVisionAI solves this problem by:**

• Analysing soil nutrient levels
• Evaluating environmental conditions
• Applying machine learning models
• Providing instant crop recommendations through a mobile app

The system acts as a **digital agricultural advisor** for farmers.

---

# Machine Learning Model

The crop recommendation engine is based on a **Random Forest Classifier** trained on an agricultural dataset containing soil and climate parameters.

### Input Features

The model uses **7 soil and environmental parameters**:

* Nitrogen (N)
* Phosphorus (P)
* Potassium (K)
* Temperature
* Humidity
* Soil pH
* Rainfall

### Dataset

The dataset includes **22 crop types**, such as:

Rice, Maize, Chickpea, Kidney Beans, Pigeon Peas, Mung Bean, Lentil, Banana, Mango, Grapes, Watermelon, Coconut, Cotton, Coffee and others.

### Model Performance

Random Forest achieved approximately:

**Accuracy: ~99.3% on test dataset** 

This ensemble algorithm was selected due to its robustness and high classification performance.

---

# System Architecture

The system follows a **three-tier architecture**:

### Presentation Layer

React Native mobile application

Responsibilities:

* User interface
* Soil parameter input
* Display crop recommendations
* Weather information dashboard

### Application Layer

Flask REST API (Python)

Responsibilities:

* Receive prediction requests
* Process soil parameters
* Run machine learning prediction
* Return recommended crop

### Data Layer

Includes:

* Firebase Authentication
* Firebase Cloud Firestore
* Machine Learning model (.pkl file)
* OpenWeather API

---

# Technology Stack

### Mobile Application

* React Native
* Expo CLI
* TypeScript
* Axios

### Machine Learning

* Python
* Scikit-learn
* Pandas
* NumPy

### Backend

* Flask REST API
* Render Cloud Deployment

### Cloud Services

* Firebase Authentication
* Firebase Cloud Firestore
* OpenWeather API

### Development Tools

* Node.js
* Git
* Visual Studio Code

---

# System Workflow

1. User registers or logs in using **Firebase Authentication**
2. Dashboard displays **real-time weather data** from OpenWeather API
3. User enters soil parameters
4. App sends data to **Flask API**
5. API processes data using **trained ML model**
6. System returns **recommended crop**
7. Prediction result is saved in **Firestore database**
8. User can view **prediction history**

---

# Project Structure

```
soilvisionai
│
├── app/                # React Native screens and UI
├── components/         # UI components
├── backend/            # Flask API
│   ├── app.py
│   ├── train_model.py
│   └── predict.py
│
├── models/             # Trained ML model
│   └── crop_model.pkl
│
├── data/
│   └── Crop_recommendation.csv
│
├── assets/
├── package.json
└── README.md
```

---

# Installation

## Clone Repository

```
git clone https://github.com/adarshdubey27/soilvisionai.git
cd soilvisionai
```

---

## Install Mobile App Dependencies

```
npm install
```

---

## Start React Native App

```
npx expo start
```

You can run the app using:

* Android Emulator
* iOS Simulator
* Expo Go App

---

# Backend Setup

Install Python dependencies:

```
pip install -r requirements.txt
```

Train the ML model:

```
python train_model.py
```

Run prediction test:

```
python predict.py --N 90 --P 40 --K 40 --temperature 25 --humidity 80 --ph 6.5 --rainfall 200
```

Start Flask API:

```
python app.py
```

API will run at:

```
http://localhost:5000
```

Prediction endpoint:

```
POST /predict
```

---

# Application Features

• Secure user authentication
• Soil nutrient input interface
• AI-based crop recommendation
• Fertilizer suggestions
• Real-time weather integration
• Prediction history storage
• Fast ML predictions (<50ms server processing time)

---

# Testing & Validation

Comprehensive testing was performed including:

| Test Type               | Test Cases | Result |
| ----------------------- | ---------- | ------ |
| Unit Testing            | 12         | PASS   |
| Integration Testing     | 7          | PASS   |
| Functional Testing      | 15         | PASS   |
| User Acceptance Testing | 10         | PASS   |

Overall system testing achieved **100% pass rate**. 

---

# Benefits for Farmers

* Better crop selection decisions
* Reduced crop failure risk
* Data-driven farming practices
* Lower dependence on soil testing labs
* Instant AI-based agricultural advice

---

# Limitations

* Requires internet connection for predictions
* Dataset may not represent all regional soil types
* Soil data currently entered manually
* Fertilizer suggestions are rule-based

---

# Future Enhancements

Planned improvements include:

* IoT soil sensor integration
* Crop disease detection using computer vision
* Multi-language support
* Offline ML prediction model
* Market price integration
* Push notifications for weather alerts

---

# Academic Information

**Project Title:** SoilVisionAI – Intelligent Soil and Crop Recommendation System

**Course:** Master of Computer Applications (MCA)
**University:** University of Mumbai
**Academic Year:** 2025–2026

**Developed By**

Adarsh Dubey &
Vijay Gaud

**Project Guide**

Dr. Padma Mishra

---

# License

This project is developed for **academic and research purposes**.

---

# ⭐ Support

If you like this project, please **star the repository** on GitHub.
