import json
import html
import scrapy

DESIRED_CATEGORY_NAMES = {
  'General Knowledge': 9,
  'Science': 17,
  'Entertainment': 11,
  'Geography': 22,
  'Sports': 21,
  'Politics': 24
}

DIFFICULTIES = ['easy', 'medium', 'hard']

DIFFICULTY_MAP = {
  'easy': 2,
  'medium': 3,
  'hard': 4
}

class OpenTDBSpider(scrapy.Spider):
  name = 'opentdb_spider'

  def start_requests(self):
    # total number of questions per category
    total_per_category = int(getattr(self, 'amount', 30))
    if total_per_category < 30:
      total_per_category = 30

    base = total_per_category // len(DIFFICULTIES)
    rem = total_per_category % len(DIFFICULTIES)
    per_diff_counts = [base + (1 if i < rem else 0) for i in range(len(DIFFICULTIES))]
    # at least 1 per difficulty
    per_diff_counts = [max(1, n) for n in per_diff_counts]

    for display_name, category_id in DESIRED_CATEGORY_NAMES.items():
      for i, diff in enumerate(DIFFICULTIES):
        amt = per_diff_counts[i]
        url = f'https://opentdb.com/api.php?amount={amt}&category={category_id}&difficulty={diff}&type=multiple'
        yield scrapy.Request(url, callback=self.parse, cb_kwargs={'category': display_name, 'difficulty': diff})

  def parse(self, response, category, difficulty):
    data = json.loads(response.text)
    results = data.get('results', [])
    for r in results:
      question_text = html.unescape(r.get('question', ''))
      correct_answer = html.unescape(r.get('correct_answer', ''))
      incorrect_answers = [html.unescape(a) for a in r.get('incorrect_answers', [])]
      answers = [correct_answer] + incorrect_answers

      yield {
        'category': category,
        'difficulty': DIFFICULTY_MAP.get(difficulty, 3),
        'questionText': question_text,
        'correctAnswer': correct_answer,
        'answers': answers
      }
