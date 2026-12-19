import React from "react";
import HighLevelSummary from "../../interfaces/HighLevelSummary";

interface SummaryProps{
    summary: HighLevelSummary,
}
const Summary: React.FC<SummaryProps> = ({summary}) => {
    return (
        <div className="summary">
            <h2>Summary of Codebase</h2>
            <h3>Languages and Frameworks</h3>
            <p>{summary.languages_and_frameworks}</p>

            <h3>Main Purpose</h3>
            <p>{summary.main_purpose}</p>

            <h3>Main Functionalities</h3>
            <p>{summary.functionalities}</p>

            <h3>Key Components</h3>
            <p>{summary.key_components}</p>
        </div>
    )
}

export default Summary;