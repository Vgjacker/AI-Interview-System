# AI Interview System

An AI-powered Interview Preparation Platform that helps candidates practice interviews based on their resumes. The system automatically extracts skills from uploaded resumes, generates technical interview questions using AI, evaluates answers, analyzes confidence through webcam monitoring, and generates a final interview report.

---

## Features

### Resume Upload & Skill Extraction

* Upload resume in PDF format
* Extract text from resume
* Detect technical skills automatically

### AI Question Generation

* Generates interview questions based on extracted skills
* Uses LLM (Llama 3 via Ollama)
* Provides personalized interview experience

### AI Answer Evaluation

* Evaluates candidate answers
* Checks relevance and technical correctness
* Provides feedback and score

### Voice-Based Interview

* Speech-to-text support
* Answer questions using microphone

### Confidence Monitoring

* Live webcam feed
* Emotion and confidence detection
* Real-time monitoring during interview

### Final Interview Summary

* Total Questions Attempted
* Average Score
* Strong Skills
* Weak Skills
* Confidence Percentage
* Final Recommendation

### PDF Report Generation

* Generates downloadable interview report
* Includes feedback, score, and confidence analysis

### Cloud Database Integration

* Stores interview records in MongoDB Atlas
* Saves resume and interview information

---

## Tech Stack

### Frontend

* React.js
* Tailwind CSS
* Axios

### Backend

* FastAPI
* Python

### Database

* MongoDB Atlas

### AI & Machine Learning

* Ollama
* Llama 3

### Libraries

* PyPDF2
* ReportLab
* PyMongo
* React Webcam
* Face API.js

---

## Project Architecture

User Uploads Resume
↓
React Frontend
↓
FastAPI Backend
↓
Resume Parsing (PyPDF2)
↓
Skill Extraction
↓
Ollama (Llama 3)
↓
Question Generation
↓
Answer Evaluation
↓
Confidence Analysis
↓
MongoDB Storage
↓
PDF Report Generation

---

## Folder Structure

```text
Final_year_project/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│
├── server/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── config/
│   │   └── models/
│   │
│   ├── uploads/
│   └── main.py
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

---

## Backend Setup

```bash
cd server

python -m venv venv

source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run FastAPI server:

```bash
uvicorn main:app --reload
```

---

## Frontend Setup

```bash
cd client

npm install

npm run dev
```

---

## MongoDB Configuration

Create `.env` inside the server folder:

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DATABASE=ai_interview_system
```

---

## Ollama Setup

Install Ollama and pull the model:

```bash
ollama pull llama3.2
```

Run Ollama:

```bash
ollama serve
```

Verify:

```bash
ollama list
```

---

## API Endpoints

### Upload Resume

```http
POST /upload-resume
```

### Generate Questions

```http
POST /generate-questions
```

### Evaluate Answer

```http
POST /evaluate-answer
```

### Generate Report

```http
POST /generate-report
```

---

## Future Enhancements

* User Authentication
* Video Interview Recording
* HR Interview Simulation
* Multi-Language Support
* AI Resume Improvement Suggestions
* Detailed Analytics Dashboard
* Industry-Specific Interview Modules

---

## Author

**Vishal Gaurav**


---

## License

This project is developed for academic and educational purposes.
