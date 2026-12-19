import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import AnalysisResults from '../../interfaces/AnalysisResults';
import VisualizationWindow from '../../components/visualizationWindow/VisualizationWindow';
import GuidedSteps from '../../components/guidedSteps/GuidedSteps';
import DetailCard from '../../components/detailCard/DetailCard';
import FileData from '../../interfaces/FileData';
import { generateTutorial } from '../../utils/generateTutorial';

import CustomizeWindow from '../../components/guidedSteps/customizeWindow/CustomizeWindow';
import FunctionChainWindow from '../../components/functionChainWindow/FunctionChainWindow';

const Resultspage: React.FC = () => {
    const location = useLocation();
    const [data, setData] = useState<AnalysisResults>(location.state.data);

    console.log(data);
    
    const [ selectedComponent, setSelectedComponent ] = useState<FileData|null>(null);
    const [ isCustomizeWindowOpen, setIsCustomizeWindowOpen ] = useState<Boolean>(false);

    const [ isFunctionChainWindowOpen, setIsFunctionChainWindowOpen ] = useState<Boolean>(false);
    const [selectedFunctionChain, setSelectedFunctionChain] = useState<
                                                                        { [key: string]: { component: string; calls?: any } } | undefined
                                                                        >(undefined);

    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const openCustomizeWindow = () => {
        setIsCustomizeWindowOpen(true);
    }

    const closeCustomizeWindow = () => {
        setIsCustomizeWindowOpen(false);
    }

    const openFunctionChainWindow = (functionChain:any) =>{
        setSelectedFunctionChain(functionChain);
        console.log(selectedFunctionChain);
        setIsFunctionChainWindowOpen(true);
    }

    const closeFunctionChainWindow = () =>{
        setIsFunctionChainWindowOpen(false);
    }

    const handleGenerateTutorial = async (prompt:string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await generateTutorial(prompt);
            setData(response);
            console.log("Tutorial updated sucessfully");
        } catch (err) {
            console.log("Error generating tutorial:", err);
            setError("Failed to generate tutorial. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="resultspage">
            <GuidedSteps 
                appName={data.repo_name}
                tutorialName={data.step_by_step_instructions.tutorialDescription}
                steps={data.step_by_step_instructions.steps}
                onCustomizeClick={openCustomizeWindow}
                />

            <div className="visualization-detail-container">
                <VisualizationWindow 
                    data={data}
                    onNodeClick={setSelectedComponent}/>
               <DetailCard
                    name = {selectedComponent?.name}
                    imports = {selectedComponent?.data?.imports}
                    functions = {selectedComponent?.data?.functions_methods}
                    properties = {selectedComponent?.data?.key_properties}
                    summary = {selectedComponent?.data?.high_level_summary}
                    code = {selectedComponent?.data?.code}
                    filePath={selectedComponent?.filePath}
                    functionCallAnalysis={data.function_chain_analysis}
                    openFunctionChain = {openFunctionChainWindow}/>
            </div>

            {isCustomizeWindowOpen && 
                        <CustomizeWindow 
                            closeModal={closeCustomizeWindow}
                            handleGenerateTutorial={handleGenerateTutorial}
                            loading={loading}
                            error={error}
                        />
            }

            {isFunctionChainWindowOpen &&
                <FunctionChainWindow
                    calls={selectedFunctionChain}
                    closeModal={closeFunctionChainWindow}/>
            }
        </div>

        
    )
}

export default Resultspage;