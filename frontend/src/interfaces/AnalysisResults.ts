import FileAnalysis from './FileAnalysis';
import HighLevelSummary from './HighLevelSummary';
import FunctionChain from './FunctionChain';
import { StepsResponse } from './Steps';
import FilepathCode from './FilePathCode';

  // Main interface for the entire analysis results object
  interface AnalysisResults {
    repo_name:string,
    file_based_analysis: {
      [fileName: string]: FileAnalysis;
    };
    function_chain_analysis: FunctionChain;
    high_level_summary: HighLevelSummary;
    step_by_step_instructions: StepsResponse;
    filepath_code: FilepathCode;
  }
  
  export default AnalysisResults;