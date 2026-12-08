import React from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/react'
import App from './App'
import './styles.css'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const application = publishableKey
  ? <ClerkProvider publishableKey={publishableKey}><App /></ClerkProvider>
  : <App />

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{application}</React.StrictMode>,
)
