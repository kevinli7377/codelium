import FileAnalysis from "./FileAnalysis";

interface FileData {
  name: string;
  filePath?: string;
  children?: FileData[];
  data?: FileAnalysis;
}

export default FileData;