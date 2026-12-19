import logging
from services.merge_function_and_function_chain_analyses import merge_function_calls
from services.analyze_files import analyze_files
from services.analyze_codebase_high_level_summary import analyze_codebase_high_level_summary
from services.analyze_function_chains import analyze_function_chains
from services.create_tutorial import create_general_tutorial

def process_codebase(filepath_code_dict, client):
    """
    Main function to process the codebase by analyzing the files, generating a high-level summary,
    and constructing inter-component function call chains.

    Parameters:
    - filepath_code_dict (dict): Dictionary of file paths and code content.
    - client (OpenAI client): The OpenAI API client for analysis.

    Returns:
    - dict: A dictionary containing the file-based analysis, high-level summary, and function chain analysis.

    {
    "repo_name": "repo",
    "file_based_analysis": {
        "file1.js": {
        "imports": [],
        "functions_methods": [],
        "key_properties": [],
        "high_level_summary": "",
        "function_call_analysis": []
        },
        "file2.ts": {
        "imports": [],
        "functions_methods": [],
        "key_properties": [],
        "high_level_summary": "",
        "function_call_analysis": []
        }
    },
    "high_level_summary": {
        "main_purpose": "Web application for handling payments",
        "functionalities": "User authentication, payment processing, report generation",
        "key_properties": "Payment integration, secure storage"
    },
    "function_chain_analysis": {
        "ComponentA": {
        "function1": {
            "calls": {
            "function2": {
                "component": "ComponentB",
                "calls": {}
            }
            }
        }
        }
    "filepath_code" : {
        "Code as string"
        }
    }
    }
    """
    
    try:
        # 1. Analyze each file in the codebase
        print("Starting file-based analysis...")
        file_based_analysis = analyze_files(filepath_code_dict, client)
        print("File-based analysis completed.")

        # Comment out for now: Not presented on UI
        # 2. Generate a high-level summary of the codebase
        # print("Starting high-level summary generation...")
        # high_level_summary = analyze_codebase_high_level_summary(file_based_analysis, client)
        # print("High-level summary generation completed.")

        # 3. Perform function chain analysis across the codebase
        logging.info("Starting function chain analysis...")
        function_chain_analysis = analyze_function_chains(file_based_analysis, client)
        print("Function chain analysis completed.")

        # Merge the funcitno chain analysis with the individual functions for each
        merged_analysis = merge_function_calls(file_based_analysis, function_chain_analysis)

        # 4. Tutorial generation:
        print("Generating step by step instructions...")
        step_by_step_instructions = create_general_tutorial(file_based_analysis, client, userInput=None)
        # print(step_by_step_instructions)
        print("Step-by-step instructions generated.")

        # 4. Combine all the results into a unified JSON structure
        final_analysis = {
            "file_based_analysis": merged_analysis,
            # "file_based_analysis": file_based_analysis,
            "high_level_summary": {},
            "function_chain_analysis": function_chain_analysis,
            "step_by_step_instructions":step_by_step_instructions,
            "filepath_code":filepath_code_dict,
        }

        return final_analysis

    except Exception as e:
        print(f"Error processing the codebase: {e}")
        return {"error": str(e)}



