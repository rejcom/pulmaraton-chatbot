import React from 'react';
import Chatbot from './components/Chatbot';

const App: React.FC = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
            <div className="w-full max-w-4xl h-[90vh] flex flex-col">
                <header className="mb-4 text-center">
                    <h1 className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400">Půlmaraton Plzeňského kraje 2026</h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300">Váš AI asistent pro všechny dotazy</p>
                </header>
                <main className="flex-grow w-full h-full">
                    <Chatbot />
                </main>
            </div>
        </div>
    );
};

export default App;