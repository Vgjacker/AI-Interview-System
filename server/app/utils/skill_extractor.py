SKILLS_DB = {
    "Python": ["python"],
    "Java": ["java"],
    "C": ["c"],
    "C++": ["c++", "cpp"],
    "JavaScript": ["javascript", "java script"],
    "React": ["react", "react.js", "reactjs"],
    "Node.js": ["node.js", "nodejs", "node js"],
    "Express.js": ["express", "express.js", "expressjs"],
    "MongoDB": ["mongodb", "mongo db"],
    "MySQL": ["mysql", "my sql"],
    "SQL": ["sql"],
    "Machine Learning": ["machine learning"],
    "Deep Learning": ["deep learning"],
    "FastAPI": ["fastapi", "fast api"],
    "Django": ["django"],
    "HTML": ["html"],
    "CSS": ["css"],
    "Git": ["git"],
    "GitHub": ["github", "git hub"],
    "Docker": ["docker"],
    "Postman": ["postman"],
    "Data Science": ["data science"],
    "TensorFlow": ["tensorflow", "tensor flow"],
    "PyTorch": ["pytorch", "py torch"],
    "AWS": ["aws"],
}

def extract_skills(text):

    found_skills = []

    text_lower = text.lower()

    for skill, aliases in SKILLS_DB.items():

        if any(alias in text_lower for alias in aliases):
            found_skills.append(skill)

    return found_skills
