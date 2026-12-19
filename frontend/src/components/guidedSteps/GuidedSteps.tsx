import React, { useState } from 'react';
import { Steps } from '../../interfaces/Steps';
import StepsList from './stepsList/StepsList';
import CustomizeButton from './customizeButton/CustomizeButton';

interface GuidedStepsProps {
  appName?: string;
  tutorialName?: string;
  steps: Steps;
  onCustomizeClick: () => void;
}

const GuidedSteps: React.FC<GuidedStepsProps> = ({ steps, onCustomizeClick, tutorialName, appName }) => {
  const [selectedStep, selectStep] = useState<string | undefined>();

  const handleClick = (step: string) => {
    selectStep(step);
  };

  const handleCustomizeClick = () => {
    selectStep(undefined);
    onCustomizeClick();
  };

  const defaultMessage: string = 'Click on a step to start understanding the codebase';

  return (
    <div className="guided-steps-container">
      <div className="guided-steps-header">
        <div className="guided-steps-header-text">
          <h2>{appName}</h2>
          <p>{tutorialName}</p>
        </div>
        <CustomizeButton handleOnClick={handleCustomizeClick} />
      </div>

      <div className="steps-content">
        <div className="steps-container">
          <StepsList steps={steps} handleClick={handleClick} />
        </div>
        <div className="step-detail-container">
          {selectedStep ? (
            <>
              <h3 className="step-heading">
                Step {selectedStep} : {steps[selectedStep].heading}
              </h3>
              <p className="step-instructions">{steps[selectedStep].instructions}</p>
            </>
          ) : (
            <div className="step-default-message">
              <p>{defaultMessage}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuidedSteps;