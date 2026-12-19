import React, { useEffect } from "react";
import FunctionChainDiagram from "./functionChainDiagram/FunctionChainDiagram";

interface FunctionChainWindowProps{
    closeModal: () => void;
    calls?: { [key: string]: { component: string; calls?: any } };
}

const FunctionChainWindow:React.FC<FunctionChainWindowProps> = (
    {closeModal, calls}) => {

    const handleCloseClick = () => {
        closeModal();
    }

    useEffect(()=>{ // To prevent scrolling of content under overlay
        document.body.classList.add('no-scroll'); // Runs when component is mounted + dependency changes (in this case [] to specify run once on mount and cleanup during unmount)

        return () => {
            document.body.classList.remove('no-scroll')
        };
    }, []);

    const functionName = calls ? Object.keys(calls)[0] : '';
    const componentName = calls ? calls[functionName]?.component : '';

    return(
        <div className="modal-overlay">
            <div className="modal-content-function-chain-window">
                <div className="modal-header">
                    <div className="model-header-text">
                        <h3>Function Chain Diagram</h3>
                        <p>{functionName} <span className="component-name-text">({componentName})</span></p>
                    </div>
                    <button onClick={handleCloseClick} className="close-btn">
                        <svg className="close-svg"
                            viewBox="0 0 512 512">
                            <polygon points="512,59.076 452.922,
                                                0 256,196.922 59.076,
                                                0 0,59.076 196.922,256 0,
                                                452.922 59.076,512 256,315.076 
                                                452.922,512 512,452.922 315.076,256"/>
                        </svg>
                    </button>
                </div>

                <div className="function-chain-diagram-container">
                    <FunctionChainDiagram
                        calls={calls}/>
                </div>
                <p>Swipe to pan and zoom.</p>
            </div>
        </div>
    )
}

export default FunctionChainWindow;