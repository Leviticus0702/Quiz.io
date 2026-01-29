import json
import sys
from scrapy.crawler import CrawlerProcess
from scrapy.utils.project import get_project_settings

from opentdb_spider import OpenTDBSpider


def run(amount_per_category: int = 30):
  process = CrawlerProcess(settings={
    'LOG_ENABLED': False,
    'FEEDS': {
      'stdout:': {
        'format': 'jsonlines'
      }
    }
  })
  process.crawl(OpenTDBSpider, amount=amount_per_category)
  process.start()


if __name__ == '__main__':
  amt = int(sys.argv[1]) if len(sys.argv) > 1 else 30
  run(amt)