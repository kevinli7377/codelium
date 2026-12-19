import AnalysisResults from "./AnalysisResults";
import FilepathCode from "./FilePathCode";

export default interface UploadRepsonse{
    analysis_results: AnalysisResults,
    file_path_code_dict: FilepathCode,
}