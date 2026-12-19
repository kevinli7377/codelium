import json

def construct_interfile_function_call_analysis_prompt(analysis_results):
    prompt = """
              You are a code analysis assistant.

              Given the following analysis results from a codebase, generate a function chain analysis that maps out the function call chains between different components/files. Focus on how functions in one component call functions in another component.

              **Analysis Results**:
              """
    analysis_results_str = json.dumps(analysis_results, indent=2)
    prompt += analysis_results_str

    prompt += """
              Instructions:

              - Use the provided analysis results to map out the function call chains between different components/files.
              - Include the component information for each function in the chain.
              - **Only include the following properties for each function:**
              - `"component"`: The component or file the function belongs to. This should just be the component name without relative path. Include the components file extension.
              - `"calls"`: An object representing functions called by this function.
              - **Do not include any other properties** (e.g., `additionalFunctions`, `metadata`, etc.).
              - Always include the `"component"` field for every function, even if the function belongs to the same component as the caller.
              - Do not omit the `"component"` field, regardless of redundancy or implied context.
              - Present the output as a nested JSON structure, following this format, where ComponentA calls function1 which in turn calls function 2 belonging to ComponentB:

              ```json
              {
                "ComponentA.jsx": {
                  "function1": {
                    "calls": {
                      "function2": {
                        "component": "ComponentB.jsx",
                        "calls": {
                          // Continue mapping as needed
                        }
                      }
                      // More called functions in other components
                    }
                  }
                  // More functions in ComponentA that call functions in other components
                }
                // More components
              }
              - Only include functions that are present in the analysis results.
              - Ensure the JSON structure is properly formatted.
              - Provide the output as valid JSON without any additional text or code block markers.

              """
    return prompt

def send_function_chain_request(prompt, client):
    # Client - openai class object
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=16000,
            response_format={ "type": "json_object" }
        )
        response_content = response.choices[0].message.content.strip()
        return response_content
    except Exception  as e:
        print(f"OpenAI API Error: {e}")
        return None
    
def parse_part_2_response(response_content):
    if not response_content:
        print("No response received from the API.")
        return None

    # Remove code block markers if present
    response_content = response_content.strip()
    if response_content.startswith('```') and response_content.endswith('```'):
        response_content = response_content.strip('```')
        # If there's a language specifier like 'json', remove it
        if response_content.startswith('json'):
            response_content = response_content[len('json'):].strip()

    # Parse the JSON content
    try:
        result = json.loads(response_content)
        return result
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON: {e}")
        print("Response content:")
        print(response_content)
        return None
    
def analyze_function_chains(filepath_analysis_dict, client):
    """
    Generates the function chain structure by analyzing inter-component function calls
    using OpenAI's API.

    Parameters:
        analysis_results (dict): Analysis data in the specified format.

    Returns:
        dict: Nested JSON structure representing the function call chains between components.
    """
    # Step 1: Construct the prompt
    prompt = construct_interfile_function_call_analysis_prompt(filepath_analysis_dict)
    # print(prompt)
    # Step 2: Make the API call
    response_content = send_function_chain_request(prompt, client)

    # Step 3: Parse results
    result = parse_part_2_response(response_content)
    return result
