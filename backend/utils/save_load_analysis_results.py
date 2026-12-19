import json
import logging
from pathlib import Path
from tempfile import gettempdir

ANALYSIS_RESULTS_PATH = Path(gettempdir()) / 'analysis_results.json'

# Save analysis results (this will overwrite the previous file)
def save_analysis_results(analysis_results):
    try:
        with ANALYSIS_RESULTS_PATH.open('w', encoding='utf-8') as outfile:
            json.dump(analysis_results, outfile)
        logging.info("Analysis results saved successfully.")
    except Exception as e:
        logging.error(f"Error saving analysis results: {e}")

# Load analysis results (if file exists)
def load_analysis_results():
    try:
        with ANALYSIS_RESULTS_PATH.open('r', encoding='utf-8') as infile:
            return json.load(infile)
    except FileNotFoundError:
        logging.error("Analysis results file not found.")
        return None
    except Exception as e:
        logging.error(f"Error loading analysis results: {e}")
        return None
