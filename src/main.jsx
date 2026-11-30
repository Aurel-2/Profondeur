import { render } from 'preact';
import { registerFormulas } from './data/formulas.js';
import { App } from './App.jsx';
import './styles/main.css';

registerFormulas();

render(<App />, document.getElementById('app'));
