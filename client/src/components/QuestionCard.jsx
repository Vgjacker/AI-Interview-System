function QuestionCard({ question }) {

    return (
  
      <div className="bg-slate-800 p-5 sm:p-8 rounded-lg shadow-lg border border-slate-700">
  
        <h2 className="text-2xl sm:text-3xl font-bold text-cyan-300 mb-6">
          Current Question
        </h2>
  
        <p className="text-xl sm:text-2xl text-slate-200 leading-relaxed">
          {question}
        </p>
  
      </div>
    );
  }
  
  export default QuestionCard;
