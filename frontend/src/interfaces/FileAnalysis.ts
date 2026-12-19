import FunctionCallAnalysis from "./FunctionCallAnalysis";
import FunctionMethod from "./FunctionMethod";
import ImportStatement from "./ImportStatement";
import KeyProperty from "./KeyProperty";

// Interface for file analysis in the result
interface FileAnalysis {
    imports: ImportStatement[];
    functions_methods: FunctionMethod[];
    key_properties: KeyProperty[];
    function_call_analysis: FunctionCallAnalysis[];
    high_level_summary: string;
    code?: string;
    fileExtension?: string;
  }

export default FileAnalysis;