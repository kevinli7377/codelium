import os
import logging
from pathlib import Path
from tempfile import TemporaryDirectory
from flask import Flask, jsonify, request
from openai import OpenAI
from services.extract_zip import extract_app_name, extract_zip
from services.process_codebase import process_codebase
from services.create_tutorial import create_custom_tutorial, create_general_tutorial
from utils.save_load_analysis_results import save_analysis_results, load_analysis_results

from flask_cors import CORS

app = Flask(__name__)
cors = CORS(app, origins=os.environ.get(
    'CODELIUM_CLIENT_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173'
).split(','))
client = OpenAI()

@app.route('/')
def hello():
    return "Hello from the Flask server!"

@app.route('/uploadAndProcess', methods=['POST'])
def upload_and_process():
    logging.info("uploadAndProcess route called")

    if 'file' not in request.files:
        logging.error("No file part in the request")
        return jsonify({"error": "No file part"})

    zipFile = request.files['file']

    if zipFile.filename == '':
        logging.error("No file selected")
        return jsonify({"error": "No file part"})

    if not zipFile.filename.endswith('.zip'):
        return jsonify({"error": "Only .zip files are allowed"})
    
    # Extract zip file to read code
    try: 
        logging.info("Attempting to extract zip file")
        with TemporaryDirectory() as directory:
            zip_path = Path(directory) / 'repository.zip'
            zipFile.save(zip_path)
            filepath_code_dict = extract_zip(zip_path)
        repo_name = extract_app_name(zipFile.filename)
        logging.info(f"Extraction successful, extracted files: {filepath_code_dict.keys()}")
    except Exception as e: 
        return jsonify({"error":f"Error extracting zip file: {e}"})
    
    # Process the codebase
    try: 
        analysis_results = process_codebase(filepath_code_dict, client)
        # Consider adding in the original code file. 
    except Exception as e: 
        return jsonify({"error": f"Error extracting zip file: {e}"})
    
    analysis_results['repo_name'] = repo_name
    save_analysis_results(analysis_results)
    logging.info("Processing complete.")
    # print("Analyses generated for individual files.")
    # print(analysis_results)

    return jsonify(analysis_results)

@app.route('/generateTutorial', methods=['POST'])
def generate_tutorial():
    request_data = request.get_json()
    logging.info("generate_step_by_step_tutorial route called")

    # Load and clean analysis results
    analysis_results = load_analysis_results()
    if analysis_results is None:
        return jsonify({"error": "Upload a repository before generating a tutorial."}), 400

    try:
        prompt_input = request_data.get('prompt', '').strip()
        if prompt_input:
            steps_results = create_custom_tutorial(
                filepath_analysis_dict=analysis_results['file_based_analysis'], 
                filepath_code_dict=analysis_results['filepath_code'],
                client=client,
                user_input=prompt_input)
        else:
            # if no user prompt, generate general tutorial
            steps_results = create_general_tutorial(
                filepath_analysis_dict=analysis_results['file_based_analysis'], 
                client=client
            )

        # Update and save analysis results
        analysis_results['step_by_step_instructions'] = steps_results
        save_analysis_results(analysis_results)
        # logging.info(analysis_results)
    except Exception as e:
        return jsonify({"error": f"Error generating tutorial: {e}"})

    return jsonify(analysis_results)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host=os.environ.get('CODELIUM_HOST', '127.0.0.1'), port=port)
