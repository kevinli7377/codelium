import React from 'react';
import { Link } from 'react-router-dom';
import CodeliumWhiteLogo from "../../assets/Codelium-white-logo.svg";
const Hero: React.FC = () => {
    
    return(
        <header className="hero-container">
            <div className="logo-container">
                <Link to="/">
                    <img className="logo" src={CodeliumWhiteLogo}/>
                </Link>
            </div>
            {/* <nav className="links-container">
                <Link to="/about" className="nav-link">About</Link>
            </nav> */}
        </header>

    )
}

export default Hero;