import React from 'react';
import SampleUploadButton from './sampleUploadButton/SampleUploadButton';

interface UploadProps {
    handleFileChange: (file: File | null) => void;
    error: string | null;
    isProcessing: boolean;
}

const Upload: React.FC<UploadProps> = ({ handleFileChange, error, isProcessing}) => {

    const sampleRepoName = 'counter-app (By arnab-datta).zip';
    const sampleRepoPath = `${import.meta.env.BASE_URL}sampleRepo/${encodeURIComponent(sampleRepoName)}`;

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        console.log("User file uploaded.");
        handleFileChange(file); // Validate and initiate upload directly
    };
    const handleSampleUploadClick = async () => {
        try {
            const response = await fetch(sampleRepoPath);
            if (!response.ok) {
                throw new Error(`Failed to fetch sample repo: ${response.statusText}`);
            }
            const blob = await response.blob();
            const file = new File([blob], sampleRepoName, { type: 'application/zip' });
            console.log("Uploaded sample repo.");
            handleFileChange(file);
        } catch (error) {
            console.error(error);
            handleFileChange(null);
        }
    };

    const uploadSVG = () => {
        return(
            <svg className="upload-icon" viewBox="0 0 256 256">
                <path d="M77.51367,90.47363a12.00063,12.00063,0,0,1,.00195-16.9707l42-41.98926a11.99917,11.99917,0,0,1,16.96876,0l42,41.98926a12.0001,12.0001,0,0,1-16.96876,16.97266L140,68.96558V152a12,12,0,0,1-24,0V68.96558l-21.51562,21.51A12.00153,12.00153,0,0,1,77.51367,90.47363ZM216,140a12.00028,12.00028,0,0,0-12,12v52H52V152a12,12,0,0,0-24,0v56a20.02229,20.02229,0,0,0,20,20H208a20.02229,20.02229,0,0,0,20-20V152A12.00028,12.00028,0,0,0,216,140Z"/>
            </svg>
        )
    }

    return (
        <div className="upload-container">
            <div className='upload-box'>
                <input type='file' id='fileInput' onChange={onFileChange} accept='.zip'/>
                <div className="button-row">
                    <label htmlFor="fileInput" className="upload-input-button"> 
                        <div className="upload-label">
                            {isProcessing ? (
                                <div className="processing">
                                    <span className="spinner"></span>
                                    Processing...
                                </div>
                            ) : (
                                <>
                                    {uploadSVG()}
                                    Upload .zip
                                </>
                            )}
                        </div>
                    </label>
                    
                    {!isProcessing && 
                        <SampleUploadButton
                            handleClick={handleSampleUploadClick}
                        />
                    }
                </div>

                <div className="upload-secondary-text">
                    <p className={isProcessing ? "" : "inactive"}>This may take up to a few minutes...</p>
                    <p className={error ? "error-message": "inactive"}>{error}</p>
                </div>
            </div>
        </div>
    )
}

export default Upload;
