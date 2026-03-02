import PyPDF2

# Read Fitzy.pdf
print('='*80)
print('FITZY.PDF - Full Content Extraction')
print('='*80)

try:
    with open('Fitzy.pdf', 'rb') as f:
        reader = PyPDF2.PdfReader(f)
        print(f"Number of pages: {len(reader.pages)}\n")
        
        full_text = ""
        for page_num, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                # Clean up the text - join broken words
                cleaned = ' '.join(text.split())
                print(f'\n--- Page {page_num + 1} ---')
                print(cleaned)
                full_text += cleaned + "\n"
                
except Exception as e:
    print(f'Error reading PDF: {e}')
