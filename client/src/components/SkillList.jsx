function SkillList({ skills }) {

    return (
  
      <div className="bg-slate-900 p-4 sm:p-5 rounded-lg border border-slate-700">
  
        <h2 className="text-xl sm:text-2xl font-bold text-cyan-400 mb-5">
          Skills
        </h2>
  
        <div className="flex flex-wrap gap-3">
  
          {skills.map((skill, index) => (
  
            <div
              key={index}
              className="bg-cyan-500/20 text-cyan-300 px-4 py-2 rounded-lg text-sm font-medium"
            >
              {skill}
            </div>
  
          ))}
  
        </div>
  
      </div>
    );
  }
  
  export default SkillList;
