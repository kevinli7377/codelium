import React, { useState } from "react";
import { Steps } from "../../../interfaces/Steps";

interface StepsProps {
    steps: Steps,
    handleClick: (stepKey:string) => void,
}

const StepsList: React.FC<StepsProps> = ({steps, handleClick}) => {
    const [selectedStep, setSelectedStep] = useState<string | undefined>();

    const handleClickStepsList = (key: string) => {
        handleClick(key)
        setSelectedStep(key);
    }

    return (
        <div className="steps-list-container">
            <div className="steps-list">
                <ul>
                    {Object.entries(steps).map(([key, step]) => (
                        <li
                        key={key}
                        className={selectedStep === key ? 'selected-step' : ''} 
                        onClick={() => handleClickStepsList(key)}>
                            Step {key} : {step.heading}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default StepsList;