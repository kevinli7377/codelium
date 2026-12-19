import React from 'react';

interface DropdownSectionProps {
    title: string, 
    children: React.ReactNode,
    isOpen: boolean,
    toggleOpen: () => void,
}

const DropdownSection: React.FC<DropdownSectionProps> = ({title, children, isOpen, toggleOpen}) => {
    const chevronDown = () =>{
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"  viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"/>
            </svg>
        );
    }

    const chevronRight = () =>{
        return(
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"/>
            </svg>
        );
    }
    return(
        <div className="dropdown-section">
            <div className="dropdown-header" onClick={toggleOpen}>
                <h4>{title}</h4>
                <button>{isOpen ? chevronDown() : chevronRight()}</button>
            </div>
            {isOpen && 
                <div className="dropdown-content">
                    {children}
                </div>
            }
        </div>
    );
};

export default DropdownSection;