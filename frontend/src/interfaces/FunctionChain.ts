  // Interface for function call chains between components
  interface FunctionChain {
    [key: string]: {
      [functionName: string]: {
        calls: {
          [calledFunction: string]: {
            component: string;
            calls?: Record<string, any>; // Nested function calls
          };
        };
      };
    };
  }

  export default FunctionChain;