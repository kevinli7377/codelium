# import json
# import tiktoken
# from openai import OpenAIError

# DEFAULT_PROMPT = """
#     Create a a new comprehensive step-by-step tutorial using analysis data to help a new developer understand the repository. 
#     Please provide the tutorial in a logical sequence of steps that best suits the structure of the repository, starting with an introduction to
#     the repository, including what the repsitory is, and some main functionalities.
#     Each step should focus on a key aspect or component, building upon the previous steps to enhance understanding.
#     Note that an interactive diagram will also be presented with all the components/code files' analysis data provided to you.
# """

# def estimate_token_count(text, model_name='gpt-4o-mini'):
#     encoding = tiktoken.encoding_for_model(model_name)
#     return len(encoding.encode(text))
# def construct_step_by_step_prompt(analysis_results, userInput=None):
#     prompt = """
#             You are a software analysis assistant.
#             """

#     if userInput:
#         prompt += """
#         Focus the tutorial on assisting the understanding of the following as required from the user:
#         """
#         prompt += userInput
#     else:
#         prompt += DEFAULT_PROMPT

#     prompt += """
#         Use clear and concise language, and provide examples where appropriate.

#         Analysis Data:
#         """
#     # Exclude 'step_by_step_instructions' from analysis_results
#     analysis_results_copy = dict(analysis_results)
#     analysis_results_copy.pop('step_by_step_instructions', None)

#     # Convert the analysis_results dictionary to a JSON-formatted string
#     analysis_data_str = json.dumps(analysis_results_copy, indent=2)
#     prompt += analysis_data_str

#     prompt += """

#         Note that an interactive diagram will also be presented alongside the tutorial.

#         **Visual Description of the Diagram:**

#         - The diagram is an interactive, zoomable, and scrollable visual representation of the codebase hierarchy using nested circles.
#         - Directories are represented by larger circles (just lines and not interactable) containing smaller circles for files.
#         - Hovering over a file highlights its child dependencies (not the otherway around), changing colors and showing connections with lines.
#         - Clicking on a file opens a detailed view displaying the file's summary, imports, functions, and properties, as I have provided you as part of the analysis data. 
#         Note that the user cannot see the original code on the app.
#         - Users can zoom and pan to explore different parts of the codebase.
#         - Note that components are not embedded in each other.

#         **Important Instructions:**

#         - **In each step of the tutorial, reference the interactive diagram where appropriate. Guide the user to interact with specific parts of the diagram that relate to the step being explained.**
#         - **Output only the JSON object in the specified format and nothing else. Do not include any explanations or additional text outside of the JSON object.**

#         Please provide the result as a JSON in the following format:

#         {
#         "1": { 
#             "heading": "What this step is about...",
#             "instructions": "Instructions for this step..."
#         },
#         "2": { 
#             "heading": "What this step is about...",
#             "instructions": "Instructions for this step..."
#         }
#         // ...
#         }

#         - Use clear headings for each step.
#         - Provide detailed explanations.
#         - Include bullet points or code snippets where appropriate.
#         - Do not include any markdown text in the response.
#         - **Encourage the user to interact with the diagram, referencing specific visual elements based on the description provided.**
#         - Ensure the tutorial flows naturally.
#         - Use as many steps as you see fit to allow for a good understanding of the user request.
#         """
#     print("PROMPT:", prompt)
#     return prompt

# def create_step_by_step_instructions_call(prompt, client, model_name='gpt-4o-mini'):
#     try:
#         response = client.chat.completions.create(
#             model=model_name,
#             messages=[{'role': 'user', 'content': prompt}],
#             max_tokens=6000,
#             response_format={ "type": "json_object" }
#         )
#         tutorial_text = response.choices[0].message.content.strip()
#         # Parse the JSON string into a Python object
#         tutorial = json.loads(tutorial_text)
#         return tutorial
#     except OpenAIError as e:
#         print(f'OpenAI API Error: {e}')
#         return None
#     except json.JSONDecodeError as e:
#         print(f'JSON parsing error: {e}')
#         print('Response from API was:')
#         print(tutorial_text)
#         return None

# def create_step_by_step_instructions(filepath_analysis_dict, client, userInput=DEFAULT_PROMPT):
#     prompt = construct_step_by_step_prompt(filepath_analysis_dict, userInput)
#     return create_step_by_step_instructions_call(prompt, client)


# ABOVE FROM PREVIOUS ITERATION

import json
import tiktoken
from openai import OpenAIError

TOKEN_LIMIT = 120000  # 128K for GPT-4o mini; leaving some buffer
DEFAULT_PROMPT = """
Create a new comprehensive step-by-step tutorial using analysis data to help a new developer understand the repository.
Please provide the tutorial in a logical sequence of steps that best suits the structure of the repository, starting with an introduction to
the repository, including what the repository is, and some main functionalities.
Each step should focus on a key aspect or component, building upon the previous steps to enhance understanding.
Note that an interactive diagram will also be presented with all the components/code files' analysis data provided to you.
"""

def estimate_token_count(text, model_name='gpt-4o-mini'):
    encoding = tiktoken.encoding_for_model(model_name)
    return len(encoding.encode(text))

def create_tutorial_prompt(analysis_results, code_snippets=None, userInput=None):
    prompt = """
    You are a software analysis assistant.
    """

    if userInput:
        prompt += """
        Focus the tutorial on assisting the understanding of the following as required from the user:
        """
        prompt += userInput
    else:
        prompt += DEFAULT_PROMPT

    prompt += """
    Use clear and concise language, and provide examples where appropriate.

    Analysis Data:
    """

    if code_snippets:
        prompt += "\n\nRelevant Code Snippets:\n"
        for filepath, code in code_snippets.items():
            prompt += f"\nFile: {filepath}\n```\n{code}\n```\n"
    else:
        # If code_snippets are not provided, then simply use the analysis_results
        # Exclude 'step_by_step_instructions' from analysis_results
        analysis_results_copy = dict(analysis_results)
        analysis_results_copy.pop('step_by_step_instructions', None)

        # Convert the analysis_results dictionary to a JSON-formatted string
        analysis_data_str = json.dumps(analysis_results_copy, indent=2)
        prompt += analysis_data_str

    prompt += """
    Note that an interactive diagram will also be presented alongside the tutorial.

    **Visual Description of the Diagram:**

    - The diagram is an interactive, zoomable, and scrollable visual representation of the codebase hierarchy using nested circles.
    - Directories are represented by larger circles (just lines and not interactable) containing smaller circles for files. Each small circle is labeled (i.e., Component.jsx) without its filepath.
    - 'Upload' is the repository that the zip file is unzipped into. Do not include this in instructions when referencing relative paths and start with the child folder of 'Upload'.
    - Clicking on a node highlights it and its child dependencies (not the other way around), changing colors.
    - Clicking on a file opens a detailed view displaying the file's summary, imports, functions, and properties, as I have provided you as part of the analysis data. 
    Note that the user cannot see the original code on the app.
    - Users can zoom and pan to explore different parts of the codebase.
    - Note that components are not embedded in each other.

    **Important Instructions:**

    - **In each step of the tutorial, reference the interactive diagram where appropriate. 
    Guide the user to interact with specific parts of the diagram that relate to the step being explained.**
    - **Output only the JSON object in the specified format and nothing else. Do not include any explanations or additional text outside of the JSON object.**
    - Also provide me with a short description of the purpose of the tutorial. Make this short and succinct. Start with 'Understanding'.
    - Also note that for function calls with function chains (i.e., functions that call on other functions from same/other components), there will be a function chain tree for each function that users can navigate to under the functions tab of the detail card. Prompt the user to open the function chain analysis window where appropriate.

    Please provide the result as a JSON in the following format:

    {
    "tutorialDescription":"Understanding...",
    "steps":{
        "1": { 
            "heading": "What this step is about...",
            "instructions": "Instructions for this step..."
        },
        "2": { 
            "heading": "What this step is about...",
            "instructions": "Instructions for this step..."
        }
        // ...
    }
    }

    - Use clear headings for each step.
    - Provide detailed explanations.
    - Include bullet points or code snippets where appropriate.
    - Do not include any markdown text in the response.
    - **Encourage the user to interact with the diagram, referencing specific visual elements based on the description provided.**
    - Ensure the tutorial flows naturally.
    - Use as many steps as you see fit to allow for a good understanding of the user request.
    """
    # print("PROMPT:", prompt)
    return prompt

def create_tutorial_call(prompt, client, model_name='gpt-4o'):
    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[{'role': 'user', 'content': prompt}],
            max_tokens=16000,  # Adjusted for GPT-4o mini output limit
            response_format={ "type": "json_object" }
        )
        tutorial_text = response.choices[0].message.content.strip()
        # Parse the JSON string into a Python object
        tutorial = json.loads(tutorial_text)
        return tutorial
    except OpenAIError as e:
        print(f'OpenAI API Error: {e}')
        return None
    except json.JSONDecodeError as e:
        print(f'JSON parsing error: {e}')
        print('Response from API was:')
        print(tutorial_text)
        return None

def select_relevant_files_call(user_input, analysis_results, client, model_name='gpt-4o-mini'):
    prompt = f"""
    You are an assistant helping to identify relevant code files for a detailed tutorial based on the user's request.

    User Input:
    {user_input}

    Based on the above user input and the following analysis data, list the file paths that are most relevant for an in-depth analysis to address the user's request.

    Analysis Data:
    {json.dumps(analysis_results, indent=2)}

    Provide the list of file paths as a JSON object with a key "files".

    Example:
    {{ "files": ["file1.js", "dir/file2.ts"] }}

    If you think the analysis data suffices, simply return:
    {{ "files": ["analysis_data"] }}
    """

    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[{'role': 'user', 'content': prompt}],
            max_tokens=1000,
            temperature=0,
            response_format={ "type": "json_object" }
        )
        files_text = response.choices[0].message.content.strip()
        # Ensure the response is a valid JSON object
        relevant_files_obj = json.loads(files_text)
        relevant_files = relevant_files_obj.get('files', [])
        return relevant_files
    except OpenAIError as e:
        print(f'OpenAI API Error: {e}')
        return []
    except json.JSONDecodeError as e:
        print(f'JSON parsing error: {e}')
        print('Response from API was:')
        print(files_text)
        return []

def create_custom_tutorial(filepath_analysis_dict, filepath_code_dict, client, user_input=DEFAULT_PROMPT):
    '''
    Two step RAG-like architecture to generate custom tutorials
    based on user input. 

    Step 1: Ask GPT to select the relevant files
    Step 2: Retrieve the code for the relevant files
    '''

    # Step 1:
    relevant_files = select_relevant_files_call(user_input, filepath_analysis_dict, client)
    print(relevant_files)

    if not relevant_files or relevant_files == ["analysis_data"]:
        print("Proceeding with analysis data only.")
        code_snippets = None
    else:
        code_snippets = {filepath: filepath_code_dict[filepath] for filepath in relevant_files if filepath in filepath_code_dict}

        # Estimate token count
        prompt_without_code = create_tutorial_prompt(filepath_analysis_dict, userInput=user_input)
        tokens_without_code = estimate_token_count(prompt_without_code)

        code_token_count = sum(estimate_token_count(code) for code in code_snippets.values())

        total_token_count = tokens_without_code + code_token_count

        if total_token_count > TOKEN_LIMIT:
            print("Total token count exceeds the limit. Proceeding with analysis data only.")
            code_snippets = None

    # Construct final prompt
    prompt = create_tutorial_prompt(filepath_analysis_dict, code_snippets=code_snippets, userInput=user_input)
    tutorial = create_tutorial_call(prompt, client)
    print(tutorial)

    return tutorial  # Return the tutorial

def create_general_tutorial(filepath_analysis_dict, client, userInput=None):
    """
    Generates a custom step-by-step tutorial based on the user's input.
    
    Parameters:
    - filepath_analysis_dict (dict): Analysis data for each file.
    - filepath_code_dict (dict): Code content for each file.
    - client: OpenAI API client instance.
    - user_input (str): The user's specific request or focus area.
    
    Returns:
    - tutorial (dict): The generated tutorial as a dictionary.
    """
    # print('Prompt')
    prompt = create_tutorial_prompt(filepath_analysis_dict, code_snippets=None, userInput=userInput)
    tutorial = create_tutorial_call(prompt, client)
    # print(tutorial)
    return tutorial
