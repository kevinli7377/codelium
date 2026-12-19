import React, { useState, useEffect } from "react";

interface CustomizeWindowProps {
    closeModal: () => void;
    handleGenerateTutorial: (prompt:string) => Promise<void>;
    loading: boolean;
    error: string | null;
}

const CustomizeWindow: React.FC<CustomizeWindowProps> = ({closeModal, handleGenerateTutorial, loading, error}) => {
    const [prompt, setPrompt] = useState('');
    const [feedbackMessage, setFeedbackMessage] = useState<string|null>(null);
    const [showFeedback, setShowFeedback] = useState<boolean>(false);

    useEffect(()=>{ // To prevent scrolling of content under overlay
        document.body.classList.add('no-scroll'); // Runs when component is mounted + dependency changes (in this case [] to specify run once on mount and cleanup during unmount)

        return () => {
            document.body.classList.remove('no-scroll')
        };
    }, []);

    const handlePromptChange= (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setPrompt(e.target.value);
    };

    const handleGenerateClick = async(customPrompt:string) => {
        setFeedbackMessage(null);
        try{
            await handleGenerateTutorial(customPrompt);
            setFeedbackMessage("Tutorial generated successfully and updated in tutorial panel!");
        } catch (error){
            setFeedbackMessage("Failed to generate tutorial. \nPlease try again.");
        } finally {
            setShowFeedback(true);
        }
    }

    const handleCloseClick = () => {
        setShowFeedback(false);
        closeModal();
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Customize Tutorial</h2>
                    {!loading ? (<button onClick={handleCloseClick} className="close-btn">
                        <svg className="close-svg"
                            viewBox="0 0 512 512">
                            <polygon points="512,59.076 452.922,
                                                0 256,196.922 59.076,
                                                0 0,59.076 196.922,256 0,
                                                452.922 59.076,512 256,315.076 
                                                452.922,512 512,452.922 315.076,256"/>
                        </svg>
                    </button>) : (<></>)}
                </div>

                {loading ? (
                    // Loading state: Display spinner or loading message
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Generating tutorial steps with AI, please wait...</p>
                    </div>
                    ) : (
                    <>
                        { showFeedback ? (
                            // Feedback message
                            <div className="feedback-container">
                                <p>
                                    {feedbackMessage}
                                </p>
                            </div>
                        ) : (
                        <>
                            {/* Regular form */}
                            <textarea
                                value={prompt}
                                onChange={handlePromptChange}
                                placeholder="Enter prompt to customize your tutorial with AI"
                                className="prompt-input"
                            />

                            {error && <p className="error">{error}</p>}

                            <div className="modal-actions">
                            <button onClick={() => handleGenerateClick('')} className="generate-default-btn">
                                Use default tutorial
                            </button>
                            <button onClick={() => handleGenerateClick(prompt)} className="generate-btn">
                                Submit
                            </button>
                            </div>
                        </>
                        )
                        }
                    </>
                    )}
            </div>
        </div>
    )
}

export default CustomizeWindow