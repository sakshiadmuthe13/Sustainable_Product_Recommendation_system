# 🌱 Sustainable Product Recommendation System

A full-stack web application that helps users identify whether a product is sustainable and recommends eco-friendly alternatives using Machine Learning and Natural Language Processing (NLP). The system aims to promote environmentally conscious purchasing decisions by analyzing product information and suggesting greener options.

---

## 📖 Project Overview

The Sustainable Product Recommendation System is designed to assist users in making eco-friendly purchasing decisions. Users can search for products, view their sustainability status, and receive recommendations for environmentally friendly alternatives.

The application consists of:
- **Frontend:** A responsive React application for user interaction.
- **Backend:** A Python-based API that processes product information and generates sustainability predictions using Machine Learning.

---

## ✨ Features

- 🔍 Search for products
- 🌱 Predict whether a product is sustainable
- ♻️ Recommend eco-friendly alternatives
- 📱 Responsive and user-friendly interface
- 🤖 Machine Learning-based product classification
- ⚡ Fast communication between frontend and backend using REST APIs

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- TypeScript
- Tailwind CSS

### Backend
- Python
- Flask
- Scikit-learn
- Pandas
- NumPy

### Machine Learning
- Logistic Regression
- Cosine Similarity for Recommendations
- Random Forest
---

## 📂 Project Structure

```
Sustainable_Product_Recommendation_system/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── app.py
│   ├── model/
│   ├── dataset/
│   ├── requirements.txt
│   └── README.md
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/sakshiadmuthe13/Sustainable_Product_Recommendation_system.git
```

### 2. Navigate to the Project

```bash
cd Sustainable_Product_Recommendation_system
```

---

## 🚀 How to Run the Frontend

Go to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will run at:

```
http://localhost:5173
```

---

## 🚀 How to Run the Backend

Open another terminal and navigate to the backend folder:

```bash
cd backend
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Run the backend server:

```bash
python app.py
```

The backend API will run at:

```
http://localhost:5000
```

---

## 🔄 Workflow

1. User enters a product name.
2. The frontend sends the request to the backend API.
3. The backend processes the product using the Machine Learning model.
4. The model predicts whether the product is sustainable.
5. The system recommends eco-friendly alternatives.
6. The frontend displays the prediction and recommendations.

---

- GitHub: https://github.com/sakshiadmuthe13
- LinkedIn: https://www.linkedin.com/in/sakshi-admuthe-2a3a14259/
