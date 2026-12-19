import logging
import tiktoken
import json

def split_files_into_chunks(filepath_code_dict, max_tokens_per_prompt):
    """
    Combines multiple code files into chunks for processing, ensuring each chunk stays within token limits.

    Parameters:
    - filepath_code_dict (dict): A dictionary mapping file paths to code strings.
    - max_tokens_per_prompt (int): Maximum number of tokens per prompt.

    Returns:
    - chunks (list of dict): List of chunks, each is a dict of file paths and code strings.
    """
    encoding = tiktoken.encoding_for_model("gpt-4")  # Use appropriate model

    chunks = []
    current_chunk = {}
    current_chunk_tokens = 0

    for filepath, code in filepath_code_dict.items():
        # Prepare the code with file path included
        code_with_path = f"File: {filepath}\n{code}\n"
        code_tokens = len(encoding.encode(code_with_path))

        if current_chunk_tokens + code_tokens <= max_tokens_per_prompt:
            current_chunk[filepath] = code
            current_chunk_tokens += code_tokens
        else:
            chunks.append(current_chunk)
            current_chunk = {filepath: code}
            current_chunk_tokens = code_tokens

    if current_chunk:
        chunks.append(current_chunk)

    return chunks

def analyze_code_chunk(code_chunk, client):
    '''
    Analyzes a chunk of code files.

    Parameters:
    - code_chunk (dict): A dictionary mapping file paths to code strings.

    Returns:
    - combined_results (dict): Combined analysis of the code chunk.
    '''
    # Prepare the combined code string
    code_str = ""
    for filepath, code in code_chunk.items():
        code_str += f"File: {filepath}\n{code}\n\n"

    max_tokens_per_response = 2000  # Adjust as needed

    prompt = f"""
You are a code analysis assistant. The codebase consists of TypeScript (.tsx) and SCSS (.scss) files.

Analyze the following code files and provide:

1. A list of imported modules or dependencies, including transitive dependencies through SCSS imports.
2. A list of functions or methods defined.
3. Key components or significant properties.
4. A high-level summary of the code.
5. For each function, list the functions it calls in the format:
    [
      {{"caller_function": "function_name", "called_functions": ["function1", "function2", ...]}},
      ...
    ]

Include functions that are imported from other modules as well.

When listing dependencies:
- Include all files that the code depends on, directly or indirectly, including SCSS files imported via other SCSS files.
- For SCSS files, recursively parse any `@import` statements to identify transitive dependencies.
- For each `.tsx` file, list all SCSS files it depends on, including those imported indirectly through other SCSS files.

Provide the output as a JSON object in the following format:
{{
  "imports": [{{"import": "module_or_function_or_entity_name", "purpose": "purpose_description", "type": "class name or data type", "relative_path": "relative_path_to_import.file_extension"}}, ...],
  "functions_methods": [{{"function": "function_name", "purpose": "purpose_description", "source": "source_path"}}, ...],
  "key_properties": [{{"property": "property_name", "type": "property_type", "purpose": "purpose_description"}}, ...],
  "high_level_summary": "",
  "function_call_analysis": [{{"caller_function": "function_name", "called_functions": ["function1", "function2", ...]}}, ...]
}}

Important Instructions:

- For each entry in “imports”, the "module_or_function_or_entity_name" for "import" should only contain the module, entity, function, or file name (e.g., "Dropdown"), not the relative path.
- If the code contains import Dropdown from '../../components/dropdown/Dropdown';, then the "imports" entry should be:

{{
  "import": "Dropdown",
  "purpose": "A reusable dropdown component.",
  "type": "React Component",
  "relative_path": "../../components/dropdown/Dropdown.js"
}}

- If the source of a method is not from an import but local, use "local" for the "source_path".
- For "type" under "key_properties", include the data type. If it is special, i.e., it is a State, then include that.
- If you see a config file, ignore it and return the output using the same JSON format but use empty lists/strings.

Code files:
```{code_str}```
"""

    try:
        response_raw = client.chat.completions.create(
              model="gpt-4o-mini",
              messages=[
                  {"role": "user", "content": prompt}
              ],
              max_tokens=max_tokens_per_response,
              response_format={ "type": "json_object" }
          )
        response_text = response_raw.choices[0].message.content.strip()
    except Exception as e:
          print(f"OpenAI API Error: {e}")

    # Parse the assistant's response
    try:
        # Remove code block markers if present
        if response_text.startswith('```') and response_text.endswith('```'):
            response_text = response_text.strip('```')
            # If language specifier is present (e.g., 'json'), remove it
            if response_text.startswith('json'):
                response_text = response_text[len('json'):].strip()
        parsed_result = json.loads(response_text)
        return parsed_result
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON: {e}")
        print(f"Response content: {response_text}")
        return None


# def analyze_files(filepath_code_dict,client):
#     '''
#     Analyzes code files in batches.

#     INPUT: {'file.js':'code as string', ...}
#     OUTPUT: result (dict): Combined analysis of code files
#     '''
#     result = {
#         "imports": [],
#         "functions_methods": [],
#         "key_properties": [],
#         "high_level_summary": "",
#         "function_call_analysis": []
#     }

#     max_model_tokens = 8192
#     max_tokens_per_response = 2000
#     max_tokens_per_prompt = max_model_tokens - max_tokens_per_response - 500  # Reserve tokens for prompt overhead

#     # Split the files into chunks
#     code_chunks = split_files_into_chunks(filepath_code_dict, max_tokens_per_prompt)

#     for chunk in code_chunks:
#         analysis = analyze_code_chunk(chunk,client)
#         if analysis:
#             # Merge the analysis into the result
#             for key in result:
#                 if key == "high_level_summary":
#                     result[key] += analysis.get(key, "") + " "
#                 else:
#                     result[key].extend(analysis.get(key, []))
#         else:
#             print("Analysis failed for a chunk.")

#     # Deduplicate and clean up the result
#     def deduplicate(lst, key):
#         seen = set()
#         result_list = []
#         for item in lst:
#             identifier = item.get(key)
#             if identifier and identifier not in seen:
#                 seen.add(identifier)
#                 result_list.append(item)
#         return result_list

#     result["imports"] = deduplicate(result["imports"], "import")
#     result["functions_methods"] = deduplicate(result["functions_methods"], "function")
#     result["key_properties"] = deduplicate(result["key_properties"], "property")
#     result["function_call_analysis"] = deduplicate(result["function_call_analysis"], "caller_function")
#     print(result)
#     return result


def split_input_into_chunks(input, max_tokens_per_prompt):
    """
    Splits code into chunk for later processing to account for input token limits

    Parameters:
    - code (str): Code to split
    - max_token_per_prompt (int) : Maximum number of tokens model can handle per prompt

    Returns:
    - chunks ([str]): List of code chunks, each less than the max_token_per_prompt
    """
    # Use tiktoken to count tokens
    encoding = tiktoken.encoding_for_model("gpt-4o-mini")

    lines = input.split('\n') # Split code into lines (List)
    chunks = []
    current_chunk = ""
    current_chunk_tokens = 0

    for line in lines:
        line_tokens = len(encoding.encode(line + '\n'))
        if current_chunk_tokens + line_tokens <= max_tokens_per_prompt:
            current_chunk += line + '\n'
            current_chunk_tokens += line_tokens
        else:
            chunks.append(current_chunk)
            current_chunk = line + '\n'
            current_chunk_tokens = line_tokens

    if current_chunk:
        chunks.append(current_chunk)

    return chunks

def analyze_code(code, client):
    '''
    Main function containing detailed prompt to analyze codebase and derive insights. Takes account
    of max token input limits.

    Parameters:
    - code (str): Code file to analyze

    Returns:
    - combined_results (dict): Analysis of code file
      {
        {
          "imports": [{{"import": "module_name", "purpose": "purpose_description", "type":"class name or data type", "relative_path":"relative_path_to_import"}}, ...],
          "functions_methods": [{{"function": "function_name", "purpose": "purpose_description", "source":"source_path"}}, ...],
          "key_properties": [{{"property": "property_name", "type":"property_type","purpose": "purpose_description"}}, ...],
          "high_level_summary": "",
          "function_call_analysis": [{{"caller_function": "function_name", "called_functions": ["function1", "function2", ...]}}, ...]
          }}
        }
      }
    '''

    '''Sub helper functions--------------------------------------------------'''
    def combine_analysis_results(results):
        """
        Combines the results for multiple analyses

        Parameters:
        - results (list): A list of strings; each string a JSON

        Returns:
        - combined (dict): A dictionary containing merged results from individual chunks
            - imports: List of import statements
            - functions_methods: List of functions and methods
            - key_properties: List of key properties identified
            - high_level_summary: A combined high-level summary of all results.
            - function_call_analysis: A list of function call analyses.
        """

        combined = {
            "imports": [],
            "functions_methods": [],
            "key_properties": [],
            "high_level_summary": "",
            "function_call_analysis": []
        }

        def deduplicate(lst, key):
            seen = set()
            result = []
            for item in lst:
                identifier = item.get(key)
                if identifier and identifier not in seen:
                    seen.add(identifier)
                    result.append(item)
            return result
        
        def clean_imports(imports_list):
            for imp in imports_list:
                # Extract the module or entity name from the 'import' field
                # Remove any path components if they are present
                imp_name = imp['import'].split('/')[-1].split('\\')[-1]
                # Remove file extension if present
                imp_name = imp_name.split('.')[0]
                imp['import'] = imp_name
            return imports_list

        for result in results:
            # Remove code block markers if present
            result = result.strip() 
            if result.startswith('```') and result.endswith('```'):
                result = result.strip('```')
                # If language specifier is present (e.g., 'json'), remove it
                if result.startswith('json'):
                    result = result[len('json'):].strip()
            try:
                parsed_result = json.loads(result)

                combined["imports"].extend(clean_imports(parsed_result.get('imports', [])))
                combined["functions_methods"].extend(parsed_result.get("functions_methods", []))
                combined["key_properties"].extend(parsed_result.get("key_properties", []))
                combined["high_level_summary"] += parsed_result.get("high_level_summary", "") + " "
                combined["function_call_analysis"].extend(parsed_result.get("function_call_analysis", []))
            except json.JSONDecodeError as e:
                print(f"Error parsing JSON: {e}")
                print(f"Result content: {result}")
                continue  # Skip this result if parsing fails

        # Deduplicate entries
        combined["imports"] = deduplicate(combined["imports"], "import")
        combined["functions_methods"] = deduplicate(combined["functions_methods"], "function")
        combined["key_properties"] = deduplicate(combined["key_properties"], "property")
        combined["function_call_analysis"] = deduplicate(combined["function_call_analysis"], "caller_function")

        return combined

    '''Main function below--------------------------------------------------------------------'''

    max_model_tokens = 8192
    max_tokens_per_response = 4000
    max_tokens_per_prompt = max_model_tokens - max_tokens_per_response - 500  # Reserve tokens for prompt overhead

    # Split code into chunks that fit within token limits as necessary
    code_chunks = split_input_into_chunks(code, max_tokens_per_prompt)

    results = []
    for idx, chunk in enumerate(code_chunks):
        # Determine if continuation is needed
        if idx == 0:
            continuation_text = ""
        else:
            continuation_text = "Note: This is a continuation of the code analysis from the previous chunk."

        prompt = f"""
                  You are a code analysis assistant. Analyze the following code and provide:
                  1. A list of imported modules or dependencies, including transitive dependencies through SCSS imports.
                  2. A list of functions or methods defined.
                  3. Key components or significant properties.
                  4. A high-level summary of the code.
                  5. For each function, list the functions it calls in the format ```json
                      [
                        {{"caller_function": "function_name", "called_functions": ["function1", "function2", ...]}},
                        ...
                      ].

                  Include functions that are imported from other modules as well.

                  When listing dependencies:
                    - Include all files that the code depends on, directly or indirectly, including SCSS files imported via other SCSS files.
                    - For SCSS files, recursively parse any `@import` statements to identify transitive dependencies.
                    - For each `.tsx` file, list all SCSS files it depends on, including those imported indirectly through other SCSS files.

                  Provide the output as a JSON object in the following format:
                  {{
                    "imports": [{{"import": "module_name", "purpose": "purpose_description", "type":"class name or data type","relative_path":"relative_path_to_import.file_extension"}}, ...],
                    "functions_methods": [{{"function": "function_name", "purpose": "purpose_description", "source":"source_path"}}, ...],
                    "key_properties": [{{"property": "property_name", "type":"property_type","purpose": "purpose_description"}}, ...],
                    "high_level_summary": "",
                    "function_call_analysis": [{{"caller_function": "function_name", "called_functions": ["function1", "function2", ...]}}, ...]
                  }}

                  If the source of a method is not from an import but local, use "local" for the "source_path".

                  For "type" under "key_properties", include the data type. If it is special special, i.e., it is a State, then include that.
                  If you see a config file, ignore it and return the output using the same JSON format but use empty lists/strings.

                  {continuation_text}

                  Code:
                  ```{chunk}```
                  """
        try:
          response_raw = client.chat.completions.create(
              model="gpt-4o-mini",
              messages=[
                  {"role": "user", "content": prompt}
              ],
              temperature=0, # For more deterministic output
              max_tokens=max_tokens_per_response,
              response_format={ "type": "json_object" }
          )
        except Exception as e:
          print(f"OpenAI API Error: {e}")

        results.append(response_raw.choices[0].message.content)

    # Combine results from all chunks
    combined_results = combine_analysis_results(results)

    return combined_results

def analyze_files(filepath_code_dict, client):
    '''
    Part 1 of pipeline. 
    
    INPUT: {'file.js':'code as string', ...}
    OUTPUT: result (dict): Analysis of code file
      {
        {
          "imports": [{{"import": "module_name", "purpose": "purpose_description", "type":"class name or data type"}}, ...],
          "functions_methods": [{{"function": "function_name", "purpose": "purpose_description", "source":"source_path"}}, ...],
          "key_properties": [{{"property": "property_name", "type":"property_type","purpose": "purpose_description"}}, ...],
          "high_level_summary": "",
          "function_call_analysis": [{{"caller_function": "function_name", "called_functions": ["function1", "function2", ...]}}, ...]
          }}
        }
      }

    '''
    result = {}
    num_items = len(filepath_code_dict)  # Use len(filepath_code_dict) directly instead of len(...items())
    counter = 1
    logging.info("Starting processing of individual files.")

    for filepath, code in filepath_code_dict.items():
        analysis = analyze_code(code, client)
        print(f"{counter}/{num_items} files processed.")  # Use f-string for cleaner formatting
        result[filepath] = analysis
        counter += 1  # Increment the counter after each iteration

    return result
