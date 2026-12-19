import zipfile
import os 
import shutil

EXTRACT_PATH = 'Upload'

# Helper function to extract the zip file and read code files
def unzip_repository(zip_path, extract_path=EXTRACT_PATH):
    """
    Unzips the repository zip file into the specified directory.
    """
    if os.path.exists(extract_path):
        shutil.rmtree(extract_path)
        print(f"Removed existing extracted file from server.")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_path)
    print(f"Repository unzipped to '{extract_path}'")

def read_code_files(extract_path=EXTRACT_PATH):
    """
    Reads code files from the extracted repository directory and stores them in a dictionary.
    """
    code_files = {}
    for root, dirs, files in os.walk(extract_path):
        if '__MACOSX' in root:
            continue
        for file in files:
            if file.startswith('._'):
                continue
            if file.endswith(('.js', '.jsx', '.ts', '.tsx', '.py', '.css', '.scss', '.java')):
                file_path = os.path.join(root, file)
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        code = f.read()
                    code_files[file_path] = code
                except UnicodeDecodeError:
                    print(f"UnicodeDecodeError reading {file_path}: Skipping this file.")
                except Exception as e:
                    print(f"Error reading {file_path}: {e}")
    print(f"Collected code from {len(code_files)} files.")
    return code_files
    
def extract_app_name(zip_path):
    """
    Extracts the app name from the ZIP file path.
    """
    return os.path.splitext(os.path.basename(zip_path))[0]

def extract_zip(zip_path):
    unzip_repository(zip_path)
    return read_code_files()
