import React from 'react';
import ResultspageDummyImage from './ResultspageDummyImage.png';

const Aboutpage: React.FC = () => {
    return(
        <div className="aboutpage-container">
            <div className="explanatory-text">

                <h1>
                    What is Codelium? 
                </h1>
                <p>
                Are you struggling to understand how a complex web application works? Feeling overwhelmed by tangled dependencies and interwoven components? Or perhaps you’re onboarding for a new software role and trying to get up to speed quickly?
                </p>
                <p>
                Codelium is here to simplify that journey. 
                Our AI-powered platform transforms your component-based web applications into interactive diagrams, complete with auto-generated tutorials. 
                Just upload your project, and watch as Codelium breaks down your codebase into clear, digestible insights. 
                Whether you are a developer, a student, or a new hire, Codelium helps you grasp even the most intricate codebases with ease.
                </p>

            </div>
            <img src={ResultspageDummyImage} className="resultspage-dummy-image"/>
        </div>

    )
}

export default Aboutpage;