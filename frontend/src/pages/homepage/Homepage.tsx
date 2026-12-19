import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import the useNavigate hook
import Upload from '../../components/upload/Upload';
import { uploadAndProcess } from '../../utils/uploadAndProcess';
import Step1GIF from './media/Step-1.gif';
import Step2GIF from './media/Step-2.gif';
import Step3GIF from './media/Step-3.gif';
import SampleResultsPage from './media/SampleResultsPage.png';

const isShowcase = import.meta.env.MODE === 'pages' || import.meta.env.MODE === 'showcase';
const setupUrl = 'https://github.com/kevinli7377/codelium#run-codelium-locally';

const Homepage: React.FC = () => {
    const [error, setError] = useState<string | null>(null);
    const [processing, setProcessing] = useState<boolean>(false);
    const navigate = useNavigate(); // Initialize
    
    const handleFileChange = async (file: File | null) => {
        if (file && file.name.endsWith('.zip')) {
            setError(null);
    
            try {
                setProcessing(true);
                const data = await uploadAndProcess(file); // Start processing immediately
                setProcessing(false);
                navigate('/results', { state: { data } }); // Navigate to results after successful processing
            } catch (err) {
                setProcessing(false);
                setError('Error processing file');
            }
        } else {
            setError('Please upload a valid .zip file');
        }
    };

    return ( 
        <div className="homepage">
            <section className={isShowcase ? 'hero-section hero-section--showcase section' : 'hero-section section'}>
                <div className="intro-content column">
                    <h1 className="hero-text fade-in">
                        Understand Your <br />Web App with <br /><span className="hero-text-orange">AI-Powered Insights</span>
                    </h1>
                    <p>{isShowcase
                        ? 'Explore how Codelium visualizes codebases and generates tutorials in the walkthroughs below.'
                        : 'Upload your component-based web application and start building an understanding using AI.'}</p>
                    
                    <div className="upload-buttons-container">
                        {isShowcase ? (
                            <a className="local-setup-button" href={setupUrl}>
                                Run Codelium locally
                            </a>
                        ) : (
                            <Upload
                                handleFileChange={handleFileChange}
                                error={error}
                                isProcessing={processing}
                            />
                        )}
                    </div>
                </div>
                <div className="sample-image column">
                    <img src={SampleResultsPage} alt="Sample results page"></img>
                </div>

            </section>
            
            <section className="info-section section">
                <div className="content-wrapper">
                    <div className="explanatory-text column">
                        <h1>
                            What is Codelium? 
                        </h1>
                        <p>
                            Codelium is an AI-powered platform that transforms your component-based web applications 
                            into interactive diagrams, complete with AI-generated tutorials. 
                            Whether you're a developer, student, or new hire, 
                            Codelium helps you grasp even the most intricate codebases with ease.
                        </p>
                    </div>

                    <div className="info-section-image column">
                        <div className="venn-diagram">
                            <div className="circle visualize">
                                <b>Visualize</b>
                                <span>your codebase in a diagram</span>
                                </div>
                            <div className="circle analyze">
                                <b>Analyze</b>
                                <span>code structure and dependencies</span></div>
                            <div className="circle interact">
                                 <b>Interact</b>
                                 <span>with diagram and customize tutorials</span>
                            </div>
                            <div className="center-text">Effective<br></br>Understanding</div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="steps-section section">
                <div className="steps-section-heading-container">
                    <h1>How It Works</h1>
                </div>

                <div className="steps-container">
                <div className="step">

                    <div className="step-graphic">
                        <div className="graphic-placeholder">
                            <img src={Step1GIF}/>
                        </div>
                    </div>
                    <div className="step-content">
                        <div className="step-icon"><b>1</b></div>
                        <h2>Upload</h2>
                        <p>
                        Upload your component-based web application as a .zip file and let our AI process the codebase. 
                        This may take up to a few minutes.
                        </p>
                    </div>
                </div>
                <div className="step">
                    <div className="step-graphic">
                        <div className="graphic-placeholder">
                            <img src={Step2GIF}/>
                        </div>
                    </div>
                    <div className="step-content">
                        <div className="step-icon"><b>2</b></div>
                        <h2>Explore</h2>
                        <p>
                        Follow the AI-generated guide to understand the repository. Interact with visual diagrams and analyses. Understand inter/intra-component function chains with comprehensive tree diagrams.
                        </p>
                    </div>
                </div>
                <div className="step">
                    <div className="step-graphic">
                        <div className="graphic-placeholder">
                            <img src={Step3GIF}/>
                        </div>
                    </div>
                    <div className="step-content">
                        <div className="step-icon"><b>3</b></div>
                        <h2>Customize</h2>
                        <p>
                        Have more questions? Use AI to customize your tutorial and dive deeper into specific areas of interest.
                        </p>
                    </div>
                </div>
                </div>
            </section>

            <section className="video-section section">
                <div className="video-section-content-wrapper">
                    <div className="video-section-text">
                        <h1>Learn more about Codelium</h1>
                        <p>Watch the video here to learn more how about Codelium analyzes your codebase, 
                            visualizes component relationships, and provides 
                            AI-powered insights to help you understand your web application.</p>

                    </div>
                    <div className="video-container">
                        <iframe 
                            src="https://www.youtube.com/embed/cjdEjyUCjDs?si=NiUQn_KJ5CVxeqL_" 
                            title="YouTube video player" 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                            referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Homepage;
