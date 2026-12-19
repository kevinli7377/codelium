import React, { useState, useEffect } from 'react';
import { CodeBlock } from 'react-code-blocks';
import FunctionCallAnalysis from '../../interfaces/FunctionCallAnalysis';
import DropdownSection from './dropdownSection/DropdownSection';

interface DetailCardProps {
  name?: string;
  imports?: any[];
  functions?: any[];
  properties?: any[];
  summary?: string;
  code?: string;
  filePath?: string;

  functionCallAnalysis?: FunctionCallAnalysis;
  openFunctionChain?: (functionChain: any) => void;
}

const DetailCard: React.FC<DetailCardProps> = ({ name, imports, functions, properties, summary, code, filePath, functionCallAnalysis, openFunctionChain}) => {
  const [activeTab, setActiveTab] = useState<'summary'| 'imports' | 'functions' | 'properties' | 'code'>('summary');
  
  // Independent state tracking of open dropdowns for each tab with dropdowns
   const [importsOpen, setImportsOpen] = useState<boolean[]>([]); // Initialize as empty arrays
   const [functionsOpen, setFunctionsOpen] = useState<boolean[]>([]);
   const [propertiesOpen, setPropertiesOpen] = useState<boolean[]>([]);
   console.log(functionCallAnalysis);

   // use useEffect to update import states whenever imports change (or when initially fetched)
   // Update importsOpen whenever imports change - default to closed for all dropdown
   useEffect(() => {
     setImportsOpen(imports?.map(() => false) || []);
   }, [imports]);
 
   useEffect(() => {
     setFunctionsOpen(functions?.map(() => false) || []);
   }, [functions]);
 
   useEffect(() => {
     setPropertiesOpen(properties?.map(() => false) || []);
   }, [properties]);

   const handleOpenFunctionChainWindow = (functionName: string) => {
    // console.log(functionName);
    // console.log(name);
    // console.log(functionCallAnalysis?.[name]?.[functionName]);
    if (name && functionName){
      const functionData = functionCallAnalysis?.[name]?.[functionName];

      if (functionData) {
        // Include the root function data in the calls
        const calls = {
          [functionName]: {
            component: name,
            calls: functionData.calls,
          },
        };
        console.log(calls);
        if (openFunctionChain) {
          openFunctionChain(calls);
        }
      }
    }
  };


  //-------------------Utilities-------------------

  // Helper functions to determine if any dropdowns are open
  const areAnyOpen = (openStates: boolean[]) => openStates.some(isOpen => isOpen);
  
  const toggleAll = (tab: 'imports' | 'functions' | 'properties' | string) => {
    if (tab === 'imports') {
      if (areAnyOpen(importsOpen)){
        setImportsOpen(importsOpen.map(() => false));
        return;
      } 
      setImportsOpen(importsOpen.map(() => true));

    } else if (tab === 'functions') {
      if (areAnyOpen(functionsOpen)){
        setFunctionsOpen(functionsOpen.map(()=> false));
        return;
      }
      setFunctionsOpen(functionsOpen.map(() => true));

    } else if (tab === 'properties') {
      // console.log("reached");
      if (areAnyOpen(propertiesOpen)){
        setPropertiesOpen(propertiesOpen.map(()=> false));
        return;
      }
      setPropertiesOpen(propertiesOpen.map(() => true));
    }
  };

  const toggleAllButton = (tab: 'summary'| 'imports' | 'functions' | 'properties' | 'code') => {
    let openStates: boolean[] = [];
    if (tab === 'imports') {
      openStates = importsOpen;
    } else if (tab === 'functions') {
      openStates = functionsOpen;
    } else if (tab === 'properties') {
      openStates = propertiesOpen;
    }
  
    return (
      <>
        {openStates.length > 0  && 
          <div className="toggle-all-container">
          <button className="toggle-all-button" onClick={() => toggleAll(tab)}>
            <div className="toggle-all-icon">
              {areAnyOpen(openStates) ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
                  <path fill-rule="evenodd" d="M3.646 14.854a.5.5 0 0 0 .708 0L8 11.207l3.646 3.647a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 0 0 0 .708m0-13.708a.5.5 0 0 1 .708 0L8 4.793l3.646-3.647a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 0-.708M1 8a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13A.5.5 0 0 1 1 8"/>
                </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
                  <path fill-rule="evenodd" d="M3.646 10.146a.5.5 0 0 1 .708 0L8 13.793l3.646-3.647a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 0-.708m0-4.292a.5.5 0 0 0 .708 0L8 2.207l3.646 3.647a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 0 0 0 .708M1 8a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 0 1h-13A.5.5 0 0 1 1 8"/>
                </svg>
                )
              }
            </div>
            {areAnyOpen(openStates) ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
        }
      </>
    );
  };

  const placeholderText = "Click on the nodes for more details";

  const fileLanguageMap: { [key: string]: string } = {
    js: 'javascript',
    jsx:'javascript',
    ts: 'typescript',
    py: 'python',
    java: 'java',
    html: 'html',
    css: 'css',
  };

  const getFileLanguage = () => {
    if (filePath){
      const extension = filePath.split('.').pop() || ''; // Get file extension
      return fileLanguageMap[extension] ? fileLanguageMap[extension] : 'text';
    }
    return 'text';
  }

  const simpleGrayscaleOrangeTheme = {
    backgroundColor: "#f8f8f8",    // light gray background
    textColor: "#333333",          // dark gray for main text
    keywordColor: "#555555",       // medium gray for keywords (e.g., `const`, `let`, `if`)
    stringColor: "#777777",        // lighter gray for strings
    numberColor: "#666666",        // mid-gray for numbers
    punctuationColor: "#444444",   // slightly lighter dark gray for punctuation
    operatorColor: "#333333",      // dark gray for operators
    functionColor: "#ff8800",      // orange for function names
    variableColor: "#333333",      // dark gray for variables
  };

  const codeButton = () => (
    <div className={activeTab === 'code' ? 'active code-button-container' : "code-button-container"}>
      <button className={activeTab === 'code' ? 'active code-button' : "code-button"} onClick={() => setActiveTab('code')}>
        <svg width="24px" height="24px" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M13.476,3.629 C14.2918,3.77285 14.8365,4.55084 14.6927,5.36668 L12.2616,19.154 C12.1178,19.9698 11.3398,20.5146 10.5239,20.3707 C9.7081,20.2269 9.16334,19.4489 9.3072,18.633 L11.7383,4.84574 C11.8821,4.02989 12.6601,3.48514 13.476,3.629 Z M7.56063,6.69652 C8.14641,7.2823 8.14641,8.23205 7.56063,8.81784 L4.37864,11.9998 L7.56063,15.1818 C8.14641,15.7676 8.14641,16.7173 7.56063,17.3031 C6.97484,17.8889 6.02509,17.8889 5.4393,17.3031 L1.19666,13.0605 C0.915359,12.7792 0.757324,12.3976 0.757324,11.9998 C0.757324,11.602 0.915359,11.2205 1.19666,10.9392 L5.4393,6.69652 C6.02509,6.11073 6.97484,6.11073 7.56063,6.69652 Z M18.5606,6.69652 L22.8033,10.9392 C23.0846,11.2205 23.2426,11.602 23.2426,11.9998 C23.2426,12.3976 23.0846,12.7792 22.8033,13.0605 L18.5606,17.3031 C17.9748,17.8889 17.0251,17.8889 16.4393,17.3031 C15.8535,16.7173 15.8535,15.7676 16.4393,15.1818 L19.6213,11.9998 L16.4393,8.81784 C15.8535,8.23205 15.8535,7.2823 16.4393,6.69652 C17.0251,6.11073 17.9748,6.11073 18.5606,6.69652 Z"
            fill="#555"
          />
        </svg>
        Code
      </button>
    </div>
  );

  // ------------------- Render -------------------

  const renderContent = () => {
    switch (activeTab) {
      case 'summary':
        return <p>{summary}</p> 
      case 'imports':
        return imports && imports.length > 0 ? (
            <ul>
            {imports.map((imp: any, index: number) => (
              <li key={index}>
                <DropdownSection
                  title={imp.import} 
                  isOpen={importsOpen[index]}
                  toggleOpen={()=>
                    setImportsOpen(prev => prev.map((isOpen, i) => (i === index ? !isOpen : isOpen)))
                  }>{imp.purpose}</DropdownSection>
              </li>
            ))}
            </ul>
        ) : (
          <p>No imports available.</p>
        );
      case 'functions':
        return functions && functions.length > 0 ? (
            <ul>
              {functions.map((fn: any, index: number) => {
                
                if (name){
                  const functionData = functionCallAnalysis?.[name]?.[fn.function];
                  const hasChildren = functionData?.calls && Object.keys(functionData.calls).length > 0;

                  return (
                  
                    <li key={index}>
                      <DropdownSection
                        title={fn.function} 
                        isOpen={functionsOpen[index]}
                        toggleOpen={()=>
                        setFunctionsOpen(prev => prev.map((isOpen, i) => (i === index ? !isOpen : isOpen)))}
                        >
                          <div className="function-dropdown-content">

                            <p>{fn.purpose}</p>
                            {hasChildren && (
                              <button
                                className="open-function-chain-window-button"
                                onClick={() => handleOpenFunctionChainWindow(fn.function)}
                              >
                                View Function Chain
                              </button>
                            )}

                          </div>
                        </DropdownSection>
                    </li>
                  );
                }
              }
              )}
            </ul>
        ) : (
          <p>No functions available.</p>
        );
      case 'properties':
        return properties && properties.length > 0 ? (
            <ul>
              {properties.map((prop: any, index: number) => (
                  <li key={index}>
                    <DropdownSection
                      title={prop.property} 
                      isOpen={propertiesOpen[index]}
                      toggleOpen={()=>
                        setPropertiesOpen(prev => prev.map((isOpen, i) => (i === index ? !isOpen : isOpen)))}
                      >
                        {prop.purpose}
                      </DropdownSection>
                  </li>
              ))}
            </ul>
        ) : (
          <p>No properties available.</p>
        );
      case 'code':
        return code ? (
          // <div className='code-block-container'>
          <CodeBlock
            text={code}
            language={getFileLanguage()}
            theme={simpleGrayscaleOrangeTheme}
            // wrapLongLines={true}
            />
          // </div>
        ) : (
          <p>No code available.</p>
        );
      default:
        return null;
    }
  };

  return (
    <div className="detail-card">
      {name ? (
        <>
        <div className='header'>
          <div className="header-row">
            <></>
            <h2 className="name">{name}</h2>
            { codeButton() }
          </div>

          <div className="tabs">
            <button
                className={activeTab === 'summary' ? 'active' : ''}
                onClick={() => setActiveTab('summary')}
              >
                Summary
            </button>
            <button
              className={activeTab === 'imports' ? 'active' : ''}
              onClick={() => setActiveTab('imports')}
            >
              Imports
            </button>
            <button
              className={activeTab === 'functions' ? 'active' : ''}
              onClick={() => setActiveTab('functions')}
            >
              Functions
            </button>
            <button
              className={activeTab === 'properties' ? 'active' : ''}
              onClick={() => setActiveTab('properties')}
            >
              Properties
            </button>
          </div>
          
          </div>

          {toggleAllButton(activeTab)}

          <div className="detail-content">{
            renderContent()}
          </div>
        </>
      ) : (
        <div className="placeholder-text">
          <p>{placeholderText}</p>
        </div>
      )}
    </div>
  );
};

export default DetailCard;