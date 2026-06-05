function AnswerBox({
  answer,
  setAnswer,
  evaluateAnswer,
  nextQuestion,
  endInterview,
  feedback,
  score,
  startListening,
  stopListening,
  isListening,
  downloadReport,
  loadingEvaluation,
  hasEvaluation,
}) {
  const showEvaluation = hasEvaluation && feedback && score !== "";
  const hasAnswer = answer.trim().length > 0;

  return (
    <div className="bg-slate-900 p-4 sm:p-6 rounded-lg border border-slate-700">

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <h2 className="text-2xl font-bold text-cyan-400">Your Answer</h2>

        <button
          onClick={isListening ? stopListening : startListening}
          type="button"
          className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors
            ${isListening
              ? "bg-red-700 hover:bg-red-600 text-red-100"
              : "bg-slate-700 hover:bg-slate-600 text-white"
            }`}
        >
          <span className={`w-2 h-2 rounded-full ${isListening ? "bg-red-400 animate-pulse" : "bg-slate-400"}`} />
          {isListening ? "Stop listening" : "Speak answer"}
        </button>
      </div>

      {/* Textarea */}
      <textarea
        rows={6}
        placeholder="Type your answer here, or use the speak button above..."
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={loadingEvaluation || hasEvaluation}
        className="w-full bg-slate-800 border border-slate-600 rounded-2xl p-4 text-white
                   outline-none resize-none focus:border-cyan-500 transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      />

      {/* Character hint */}
      <p className="text-xs text-slate-500 mt-1 text-right">
        {answer.trim().length} characters
      </p>

      {/* Primary action row */}
      <div className="flex flex-wrap gap-3 mt-4">

        {/* Evaluate — only when there's an answer and no evaluation yet */}
        {!showEvaluation && (
          <button
            onClick={evaluateAnswer}
            disabled={loadingEvaluation || !hasAnswer}
            className="bg-indigo-500 hover:bg-indigo-600 px-6 py-3 rounded-lg font-semibold
                       disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loadingEvaluation ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Evaluating...
              </span>
            ) : (
              "Evaluate answer"
            )}
          </button>
        )}

        {/* Next / End — only shown after evaluation */}
        {showEvaluation && (
          <>
            <button
              onClick={nextQuestion}
              className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Next question
            </button>

            <button
              onClick={downloadReport}
              className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Download report
            </button>
          </>
        )}

        {/* End interview — always available */}
        <button
          onClick={endInterview}
          className="bg-transparent border border-red-500 text-red-400 hover:bg-red-500
                     hover:text-white px-6 py-3 rounded-lg font-semibold transition-colors sm:ml-auto"
        >
          End interview
        </button>

      </div>

      {/* Feedback panel — shown after evaluation */}
      {showEvaluation && (
        <div className="mt-6 bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">

          {/* Score banner */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
            <h3 className="text-base font-bold text-green-400">AI Feedback</h3>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">Score</span>
              <span className={`text-2xl font-bold
                ${Number(score) >= 8 ? "text-green-400"
                  : Number(score) >= 5 ? "text-yellow-400"
                  : "text-red-400"}`}>
                {score}
                <span className="text-sm font-normal text-slate-400">/10</span>
              </span>
            </div>
          </div>

          {/* Feedback text */}
          <p className="px-5 py-4 text-slate-300 leading-relaxed text-sm">
            {feedback}
          </p>

        </div>
      )}

    </div>
  );
}

export default AnswerBox;
