import { createRoot } from 'react-dom/client'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import 'lenis/dist/lenis.css'
import './styles.css'
import App from './App'
createRoot(document.getElementById('root')!).render(<App />)
