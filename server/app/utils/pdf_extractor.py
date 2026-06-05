import pdfplumber

def extract_text_from_pdf(file_path):

    extracted_text = ""

    try:
        with pdfplumber.open(file_path) as pdf:

            for page in pdf.pages:
                text = page.extract_text()

                if text:
                    extracted_text += text + "\n"

        return extracted_text

    except Exception as e:
        return f"Error extracting PDF: {str(e)}"