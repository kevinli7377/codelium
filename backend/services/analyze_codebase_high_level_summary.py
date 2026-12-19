import json
import tiktoken

def estimate_token_count(text, model_name='gpt-4o-mini'):
    encoding = tiktoken.encoding_for_model(model_name)
    return len(encoding.encode(text))

def construct_high_level_summary_prompt(analysis_results):
    prompt = """
              You are a software analysis assistant.

              Using the following analysis data from a code repository, provide a high-level summary of the entire repository. Highlight the main purpose (what web application it is), main functionalities, and key components.

              Analysis Data:
            """
    # Convert the analysis_results dictionary to a JSON-formatted string
    analysis_data_str = json.dumps(analysis_results, indent=2)
    prompt += analysis_data_str

    prompt += """

    Please provide the high-level summary below in the following format: 

    {
        {
          "languages_and_frameworks": "",
          "main_purpose": "",
          "functionalities": "",
          "key_components": ""
        }
    }
    - Ensure the JSON structure is properly formatted.
    - Provide the output as valid JSON without any additional text or code block markers.
    - langues_and_frameworks should be comma separated
    """
    return prompt

def generate_high_level_summary(prompt, client, model_name='gpt-4o-mini'):
    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[{'role': 'user', 'content': prompt}],
            max_tokens=500,
        )
        summary = response.choices[0].message.content.strip()

        # Remove code block markers if present
        if summary.startswith('```') and summary.endswith('```'):
            summary = summary.strip('```')
            # If there's a language specifier like 'json', remove it
            if summary.startswith('json'):
                summary = summary[len('json'):].strip()
        try:
            summary_dict = json.loads(summary)
            return summary_dict  # Return as a dictionary
        except json.JSONDecodeError:
            # If it's not a valid JSON string, just return the raw summary
            return summary


        return summary
    except Exception as e:
        print(f'OpenAI API Error: {e}')
        return None
    
def analyze_codebase_high_level_summary(filepath_analysis_dict, client):
    prompt = construct_high_level_summary_prompt(filepath_analysis_dict)
    return generate_high_level_summary(prompt, client)