const ResumeUpload = ({
  setFile,
  handleUpload,
  generateQuestions,
  loadingQuestions,
  skills
}) => {

  return (

    <div className="bg-slate-900 p-4 sm:p-6 rounded-lg border border-slate-700 mb-8">

      <h2 className="text-2xl sm:text-3xl font-bold text-cyan-400 mb-6">
        Upload Resume
      </h2>

      <input
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-cyan-600"
      />

      <div className="flex flex-col sm:flex-row gap-4 mt-4">

        <button
          onClick={handleUpload}
          className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Upload Resume
        </button>

        <button
          onClick={generateQuestions}
          disabled={loadingQuestions || !skills?.length}
          className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loadingQuestions
            ? "Generating..."
            : "Generate Questions"}
        </button>

      </div>

    </div>
  );
};

export default ResumeUpload;
