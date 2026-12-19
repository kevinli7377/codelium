  // Interface for each function method in a file
interface FunctionMethod {
    function: string;
    purpose: string;
    source: string;
    calls?: {
      [calledFunction: string] : {
        component:string;
        calls?:Record<string, any>
      };
    }
  }

export default FunctionMethod;