import csv
import re

INPUT_FILE = 'c:/Users/PC/Desktop/אינטק - סטארטאפ/monorepo/mentalica-monorepo/server/ai-agent/ai-agent-gen/scripts/data/articles-example.csv'
OUTPUT_FILE = 'c:/Users/PC/Desktop/אינטק - סטארטאפ/monorepo/mentalica-monorepo/server/ai-agent/ai-agent-gen/scripts/data/articles-example.cleaned-full.csv'

# דוגמאות ביטויים להסרת קוד, פרסומות, תפריטים וטקסטים טכניים
REMOVE_PATTERNS = [
    r'<[^>]+>',  # HTML tags
    r'\b(פרסומת|תפריט|קוד|הערה טכנית|לחץ כאן|המשך קריאה)\b',  # common ad/menu/code words
    r'\{.*?\}',  # curly braces code
    r'\[.*?\]',  # square brackets code
    r'\(.*?\)',  # parentheses code
    r'\bCBT\b',  # technical terms (example)
]

def clean_text(text):
    if not text:
        return ''
    # Remove unwanted patterns
    for pat in REMOVE_PATTERNS:
        text = re.sub(pat, '', text, flags=re.IGNORECASE|re.MULTILINE)
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text

with open(INPUT_FILE, encoding='utf-8') as infile, open(OUTPUT_FILE, 'w', encoding='utf-8', newline='') as outfile:
    reader = csv.DictReader(infile)
    fieldnames = reader.fieldnames
    writer = csv.DictWriter(outfile, fieldnames=fieldnames)
    writer.writeheader()
    for row in reader:
        manual_content = row.get('manual_content', '')
        cleaned = clean_text(manual_content)
        row['manual_content'] = cleaned
        writer.writerow(row)

print(f'ניקוי הסתיים. קובץ שמור ב-{OUTPUT_FILE}')
