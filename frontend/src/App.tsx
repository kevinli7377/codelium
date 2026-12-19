import Homepage from './pages/homepage/Homepage';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Resultspage from './pages/resultspage/Resultspage';
import Hero from './components/hero/Hero';
import Footer from './components/footer/Footer';

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Hero/>
      <Routes>
        <Route path="/" element={<Homepage/>}/>
        <Route path="/results" element={<Resultspage/>}/>
      </Routes>
      <Footer/>
    </Router>
  )
}

export default App
