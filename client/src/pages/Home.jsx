import Navbar from "../components/Navbar";
import QuestionCard from "../components/QuestionCard";
import WebcamFeed from "../components/WebcamFeed";
import ResumeUpload from "../components/ResumeUpload";
import AnswerBox from "../components/AnswerBox";
import SkillList from "../components/SkillList";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";
const MAX_QUESTIONS = 5;

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const inferQuestionTopic = (question, skills, fallbackIndex = 0) => {
  const normalizedQuestion = question.toLowerCase();
  const matchedSkill = skills.find((skill) =>
    normalizedQuestion.includes(skill.toLowerCase())
  );

  return matchedSkill || skills[fallbackIndex % Math.max(skills.length, 1)] || "General Interview";
};

const uniqueTopics = (topics) => [...new Set(topics.filter(Boolean))];

function Home() {
  const recognitionRef = useRef(null);
  const shouldKeepListeningRef = useRef(false);
  const [file, setFile] = useState(null);
  const [student, setStudent] = useState(null);
  const [skills, setSkills] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState("");
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [timer, setTimer] = useState(0);
  const [allScores, setAllScores] = useState([]);
  const [evaluationRecords, setEvaluationRecords] = useState([]);
  const [evaluatedQuestions, setEvaluatedQuestions] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  // ── Timer ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (showSummary) return;
    const interval = setInterval(() => setTimer((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [showSummary]);

  useEffect(() => {
    return () => {
      shouldKeepListeningRef.current = false;
      recognitionRef.current?.stop();
    };
  }, []);

  // ── Derived state (memoised) ───────────────────────────────────────────────
  const progress = useMemo(
    () =>
      questions.length > 0
        ? ((currentQuestionIndex + 1) / questions.length) * 100
        : 0,
    [currentQuestionIndex, questions.length]
  );

  const averageScore = useMemo(
    () =>
      allScores.length > 0
        ? (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1)
        : 0,
    [allScores]
  );

  const recommendation = useMemo(() => {
    if (averageScore >= 8) return "Recommended for Developer Role";
    if (averageScore >= 6) return "Recommended with Improvements";
    return "Needs More Practice";
  }, [averageScore]);

  const currentQuestion = questions[currentQuestionIndex] || "";
  const hasEvaluation = Boolean(evaluatedQuestions[currentQuestionIndex]);

  const appendAnswer = useCallback((transcript) => {
    const cleanedTranscript = transcript.trim();

    if (!cleanedTranscript) {
      return;
    }

    setAnswer((prev) => {
      const currentAnswer = prev.trim();
      return currentAnswer
        ? `${currentAnswer} ${cleanedTranscript}`
        : cleanedTranscript;
    });
  }, []);

  const topicStats = useMemo(() => {
    const scoresByTopic = evaluationRecords.reduce((acc, record) => {
      if (!acc[record.topic]) {
        acc[record.topic] = [];
      }

      acc[record.topic].push(Number(record.score));
      return acc;
    }, {});

    const rankedTopics = Object.entries(scoresByTopic)
      .map(([topic, topicScores]) => ({
        topic,
        average:
          topicScores.reduce((total, item) => total + item, 0) / topicScores.length,
      }))
      .sort((a, b) => b.average - a.average);

    const strongTopics = uniqueTopics(
      rankedTopics
        .filter((item) => item.average >= 7)
        .map((item) => item.topic)
    );

    const weakTopics = uniqueTopics(
      rankedTopics
        .filter((item) => item.average < 6)
        .sort((a, b) => a.average - b.average)
        .map((item) => item.topic)
    );

    return {
      strongTopics,
      weakTopics,
    };
  }, [evaluationRecords]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleUpload = useCallback(async () => {
    if (!file) {
      alert("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setStatusMessage("Uploading resume and extracting skills...");

      const response = await fetch(`${API_BASE}/upload-resume`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "Resume upload failed.");
      }

      if (data.skills?.length > 0) {
        setStudent(data.student || null);
        setSkills(data.skills);
        setStatusMessage(
          data.database?.saved
            ? `Detected ${data.skills.length} skills and saved student details to MongoDB.`
            : `Detected ${data.skills.length} skills. MongoDB not connected: ${data.database?.error || "save skipped or unavailable."}`
        );
      } else {
        setStudent(data.student || null);
        setSkills([]);
        setStatusMessage("Resume uploaded, but no known skills were detected.");
      }
    } catch (error) {
      console.error("Upload failed:", error);
      setStatusMessage(
        error.message === "Failed to fetch"
          ? "Could not reach the backend. Start FastAPI on port 8000 and refresh this page."
          : error.message || "Upload failed. Please try again."
      );
    }
  }, [file]);

  const generateQuestions = useCallback(async () => {
    if (skills.length === 0) {
      alert("Please upload your resume first.");
      return;
    }

    try {
      setLoadingQuestions(true);

      const response = await axios.post(`${API_BASE}/generate-questions`, {
        skills,
      });

      const limitedQuestions = response.data.questions.slice(0, MAX_QUESTIONS);
      setQuestions(limitedQuestions);
      setCurrentQuestionIndex(0);
      setShowSummary(false);
      setAllScores([]);
      setEvaluationRecords([]);
      setEvaluatedQuestions({});
      setFeedback("");
      setScore("");
      setAnswer("");
      setTimer(0);
      setStatusMessage("Questions generated. Start answering when you are ready.");
    } catch (error) {
      console.error("Failed to generate questions:", error);
      setStatusMessage("Could not generate questions. Make sure the backend and Ollama are running.");
    } finally {
      setLoadingQuestions(false);
    }
  }, [skills]);

  const evaluateAnswer = useCallback(async () => {
    if (!answer.trim()) {
      alert("Please provide an answer first.");
      return;
    }

    if (hasEvaluation) {
      return;
    }

    try {
      setLoadingEvaluation(true);

      const response = await axios.post(`${API_BASE}/evaluate-answer`, {
        question: currentQuestion,
        answer,
      });

      setFeedback(response.data.feedback);
      setScore(response.data.score);
      const numericScore = Number(response.data.score);
      const topic = inferQuestionTopic(currentQuestion, skills, currentQuestionIndex);

      setEvaluatedQuestions((prev) => ({
        ...prev,
        [currentQuestionIndex]: true,
      }));
      setEvaluationRecords((prev) => [
        ...prev,
        {
          question: currentQuestion,
          answer,
          feedback: response.data.feedback,
          score: Number.isNaN(numericScore) ? 0 : numericScore,
          topic,
        },
      ]);

      if (!isNaN(numericScore)) {
        setAllScores((prev) => [...prev, numericScore]);
      }
    } catch (error) {
      console.error("Evaluation failed:", error);
      setStatusMessage("Could not evaluate answer. Please try again.");
    } finally {
      setLoadingEvaluation(false);
    }
  }, [answer, currentQuestion, currentQuestionIndex, hasEvaluation, skills]);

  const nextQuestion = useCallback(() => {
    if (!answer.trim()) {
      alert("Please answer the question first.");
      return;
    }

    if (!hasEvaluation) {
      alert("Please evaluate this answer before moving ahead.");
      return;
    }

    setFeedback("");
    setScore("");
    setAnswer("");
    shouldKeepListeningRef.current = false;
    recognitionRef.current?.stop();
    setIsListening(false);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  }, [answer, currentQuestionIndex, hasEvaluation, questions.length]);

  const endInterview = useCallback(() => {
    if (window.confirm("Are you sure you want to end the interview?")) {
      shouldKeepListeningRef.current = false;
      recognitionRef.current?.stop();
      setIsListening(false);
      setShowSummary(true);
    }
  }, []);

  const resetSession = useCallback(() => {
    setFile(null);
    setSkills([]);
    setQuestions([]);
    setStudent(null);
    setCurrentQuestionIndex(0);
    setAnswer("");
    setFeedback("");
    setScore("");
    setAllScores([]);
    setEvaluationRecords([]);
    setEvaluatedQuestions({});
    setShowSummary(false);
    setStatusMessage("");
    setTimer(0);
    shouldKeepListeningRef.current = false;
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const downloadReport = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE}/generate-report`,
        {
          skills,
          averageScore,
          totalQuestions: questions.length,
          questionsAttempted: allScores.length,
          confidence: Number(averageScore) * 10,
          recommendation,
          strongTopics: topicStats.strongTopics,
          weakTopics: topicStats.weakTopics,
          evaluations: evaluationRecords,
        },
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Interview_Report.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Report download failed:", error);
      alert("Could not generate report. Please try again.");
    }
  }, [
    skills,
    averageScore,
    questions.length,
    allScores.length,
    recommendation,
    topicStats,
    evaluationRecords,
  ]);

  const startListening = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;
    shouldKeepListeningRef.current = true;

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];

        if (result.isFinal) {
          finalTranscript += `${result[0].transcript} `;
        }
      }

      appendAnswer(finalTranscript);
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech") {
        setStatusMessage("Listening paused. Speak again and your answer will continue.");
        return;
      }

      setIsListening(false);
      shouldKeepListeningRef.current = false;
      setStatusMessage("Speech recognition stopped. You can type your answer instead.");
    };

    recognition.onend = () => {
      if (shouldKeepListeningRef.current) {
        try {
          recognition.start();
          setIsListening(true);
        } catch (error) {
          console.error("Speech recognition restart failed:", error);
          shouldKeepListeningRef.current = false;
          setIsListening(false);
        }
        return;
      }

      setIsListening(false);
    };

    recognition.start();
    setIsListening(true);
    setStatusMessage("Listening. You can pause while speaking; it will keep your previous answer.");
  }, [appendAnswer, isListening]);

  const stopListening = useCallback(() => {
    shouldKeepListeningRef.current = false;
    recognitionRef.current?.stop();
    setIsListening(false);
    setStatusMessage("Voice listening stopped. Your dictated answer is kept.");
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────────
  const isInterviewActive = questions.length > 0 && !showSummary;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      {/* ── Top bar ── */}
      <div className="px-4 pt-6 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="text-2xl font-bold text-cyan-400">
            AI Interview Dashboard
          </h2>

          <div className="flex flex-wrap gap-4 items-center">
            {questions.length > 0 && (
              <span className="text-lg font-semibold text-cyan-400">
                Question {currentQuestionIndex + 1}/{questions.length}
              </span>
            )}
            <span className="text-lg font-semibold text-yellow-400">
              Time {formatTime(timer)}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-700 h-3 rounded-full mb-6">
          <div
            className="bg-cyan-400 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Skills chips */}
        {skills.length > 0 && (
          <div className="mb-6">
            <SkillList skills={skills} />
          </div>
        )}

        {statusMessage && (
          <div className="mb-6 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
            {statusMessage}
          </div>
        )}
      </div>

      {/* ── Body ── */}
      <div className="flex flex-col lg:flex-row">
        {/* Left sidebar – webcam */}
        <div className="w-full lg:w-72 bg-slate-900 border-y lg:border-y-0 lg:border-r border-slate-800 p-5 flex-shrink-0">
          <WebcamFeed isActive={isInterviewActive} />
        </div>

        {/* Main content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-10">

          {/* ── State: no questions yet ── */}
          {questions.length === 0 && !showSummary && (
            <ResumeUpload
              loadingQuestions={loadingQuestions}
              skills={skills}
              setFile={setFile}
              handleUpload={handleUpload}
              generateQuestions={generateQuestions}
            />
          )}

          {/* ── State: interview in progress ── */}
          {isInterviewActive && (
            <>
              {loadingQuestions ? (
                <div className="flex items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-cyan-400" />
                </div>
              ) : (
                <div className="mb-8">
                  <QuestionCard question={currentQuestion} />
                </div>
              )}

              <AnswerBox
                loadingEvaluation={loadingEvaluation}
                answer={answer}
                setAnswer={setAnswer}
                evaluateAnswer={evaluateAnswer}
                nextQuestion={nextQuestion}
                endInterview={endInterview}
                feedback={feedback}
                score={score}
                startListening={startListening}
                stopListening={stopListening}
                isListening={isListening}
                downloadReport={downloadReport}
                hasEvaluation={hasEvaluation}
              />
            </>
          )}

          {/* ── State: summary ── */}
          {showSummary && (
            <div className="bg-slate-900 p-6 sm:p-8 rounded-lg border border-slate-700 max-w-2xl">
              <h2 className="text-3xl sm:text-4xl font-bold text-cyan-400 mb-8">
                Final Interview Summary
              </h2>

              <div className="space-y-4 text-lg">
                {student && (
                  <p>
                    <span className="font-bold text-cyan-400">Student: </span>
                    {[student.name, student.email].filter(Boolean).join(" | ")}
                  </p>
                )}

                <p>
                  <span className="font-bold text-green-400">Total Questions: </span>
                  {questions.length}
                </p>

                <p>
                  <span className="font-bold text-yellow-400">Average Score: </span>
                  {averageScore}/10
                </p>

                <p>
                  <span className="font-bold text-cyan-400">Questions Attempted: </span>
                  {allScores.length}/{questions.length}
                </p>

                <p>
                  <span className="font-bold text-cyan-400">Strong Skills: </span>
                  {topicStats.strongTopics.join(", ") || "Not enough high-scoring answers yet"}
                </p>

                <p>
                  <span className="font-bold text-red-400">Weak Skills: </span>
                  {topicStats.weakTopics.join(", ") || "No weak topic detected from attempted answers"}
                </p>

                <p>
                  <span className="font-bold text-purple-400">Confidence: </span>
                  {Number(averageScore) * 10}%
                </p>

                <p className="text-2xl font-bold text-green-400 mt-6">
                  {recommendation}
                </p>
              </div>

              {/* Summary actions */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button
                  onClick={downloadReport}
                  className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-colors"
                >
                  Download Report
                </button>

                <button
                  onClick={resetSession}
                  className="bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-xl font-semibold transition-colors"
                >
                  Start New Interview
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Home;
