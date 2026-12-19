// Interface for each function call analysis
export interface FunctionCallAnalysis {
  [key: string]: {
    [functionName: string]: {
      calls: { [key: string]: any }; // Adjust type for `calls` as needed
    };
  };
}

export default FunctionCallAnalysis;