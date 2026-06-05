from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit


def draw_wrapped_text(pdf, text, x, y, max_width, line_height=16, font="Helvetica", size=12):
    pdf.setFont(font, size)
    lines = simpleSplit(str(text), font, size, max_width)

    for line in lines:
        pdf.drawString(x, y, line)
        y -= line_height

    return y


def generate_report(data):

    file_path = "Interview_Report.pdf"

    c = canvas.Canvas(file_path, pagesize=letter)

    width, height = letter

    # Title
    c.setFont("Helvetica-Bold", 22)
    c.drawString(170, 760, "AI Interview Report")

    # Content
    c.setFont("Helvetica", 14)

    y = 700
    left = 50
    max_width = width - 100

    y = draw_wrapped_text(
        c,
        f"Skills: {', '.join(data['skills'])}",
        left,
        y,
        max_width,
        font="Helvetica",
        size=14,
    )
    y -= 20

    c.drawString(
        left,
        y,
        f"Average Score: {data['averageScore']}/10"
    )

    y -= 40

    c.drawString(
        left,
        y,
        f"Total Questions: {data['totalQuestions']}"
    )

    y -= 40

    c.drawString(
        left,
        y,
        f"Questions Attempted: {data['questionsAttempted']}"
    )

    y -= 40

    c.drawString(
        left,
        y,
        f"Confidence: {data['confidence']}%"
    )

    y -= 40

    c.drawString(
        left,
        y,
        f"Recommendation: {data['recommendation']}"
    )

    y -= 45

    strong_topics = data.get("strongTopics") or []
    weak_topics = data.get("weakTopics") or []

    c.setFont("Helvetica-Bold", 16)
    c.drawString(left, y, "Performance Topics")
    y -= 28

    y = draw_wrapped_text(
        c,
        f"Strong Topics: {', '.join(strong_topics) if strong_topics else 'Not enough high-scoring answers yet.'}",
        left,
        y,
        max_width,
    )
    y -= 10

    y = draw_wrapped_text(
        c,
        f"Weak Topics: {', '.join(weak_topics) if weak_topics else 'No weak topic detected from attempted answers.'}",
        left,
        y,
        max_width,
    )
    y -= 35

    c.setFont("Helvetica-Bold", 16)
    c.drawString(left, y, "Interview Summary")

    y -= 30

    c.setFont("Helvetica", 12)

    summary = (
        f"The candidate attempted "
        f"{data['questionsAttempted']} out of "
        f"{data['totalQuestions']} questions and achieved "
        f"an average score of {data['averageScore']}/10."
    )

    text = c.beginText(left, y)

    for line in summary.split("\n"):
        text.textLine(line)

    c.drawText(text)
    y -= 65

    evaluations = data.get("evaluations") or []

    if evaluations:
        c.setFont("Helvetica-Bold", 16)
        c.drawString(left, y, "Question-wise Evaluation")
        y -= 26

        for index, evaluation in enumerate(evaluations, start=1):
            if y < 120:
                c.showPage()
                y = height - 60

            topic = evaluation.get("topic", "General")
            score = evaluation.get("score", 0)
            question = evaluation.get("question", "")
            feedback = evaluation.get("feedback", "")

            c.setFont("Helvetica-Bold", 12)
            c.drawString(left, y, f"{index}. {topic} - Score: {score}/10")
            y -= 18

            y = draw_wrapped_text(c, f"Question: {question}", left + 12, y, max_width - 12)
            y -= 4
            y = draw_wrapped_text(c, f"Feedback: {feedback}", left + 12, y, max_width - 12)
            y -= 16

    c.save()

    return file_path
