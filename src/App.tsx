import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Status from './pages/Status';
import OpenClaw from './pages/OpenClaw';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/status" element={<Status />} />
        <Route path="/openclaw" element={<OpenClaw />} />
      </Routes>
    </Router>
  );
}

export default App;
