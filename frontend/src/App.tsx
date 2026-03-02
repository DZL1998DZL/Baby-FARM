import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import FrontPage from './pages/FrontPage';
import PostAction from './pages/PostAction';
import HistorySearch from './pages/HistorySearch';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<FrontPage />} />
          <Route path="post-action" element={<PostAction />} />
          <Route path="history" element={<HistorySearch />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
