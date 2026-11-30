// Standalone preview document for the reference Pro block.
//
// The docs app is not Tailwind-first: its base CSS resets spacing and typography, which wins over
// utility classes, so the block renders unstyled inside `src/App.jsx`. This document loads Tailwind
// itself, the way a consumer's project would, and renders the block unmodified.
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
