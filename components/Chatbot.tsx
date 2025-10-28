import React, { useState, useRef, useEffect, useCallback } from 'react';
// Službu geminiService již nepotřebujeme volat přímo z frontendu
// import { askGemini } from '../services/geminiService';
import type { Message } from '../types';
import { UserIcon, BotIcon, SendIcon } from './IconComponents';

const Chatbot: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, text: "Dobrý den! Jsem AI asistent pro Půlmaraton Plzeňského kraje 2026. Jak vám mohu pomoci?", sender: 'bot' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = useCallback(async (e?: React.FormEvent<HTMLFormElement>) => {
        if (e) e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now(),
            text: inputValue.trim(),
            sender: 'user',
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            // Voláme náš nový API endpoint
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ question: userMessage.text }),
            });

            if (!response.ok) {
                throw new Error('API request failed');
            }

            const data = await response.json();
            const botResponseText = data.answer || "Nepodařilo se získat odpověď.";

            const botMessage: Message = {
                id: Date.now() + 1,
                text: botResponseText,
                sender: 'bot',
            };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Error fetching from API:", error);
            const errorMessage: Message = {
                id: Date.now() + 1,
                text: "Omlouvám se, došlo k chybě. Zkuste to prosím znovu.",
                sender: 'bot',
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [inputValue, isLoading]);

    return (
        <div className="flex flex-col h-full w-full bg-white dark:bg-gray-800 shadow-2xl rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="flex-grow p-4 sm:p-6 overflow-y-auto">
                <div className="flex flex-col space-y-4">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex items-end gap-2 sm:gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            {message.sender === 'bot' && (
                                <div className="flex-shrink-0">
                                    <BotIcon className="h-8 w-8 text-blue-500 dark:text-blue-400" />
                                </div>
                            )}
                            <div
                                className={`px-4 py-2 rounded-2xl max-w-xs sm:max-w-md md:max-w-lg whitespace-pre-wrap ${
                                    message.sender === 'user'
                                        ? 'bg-blue-500 text-white rounded-br-none'
                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-none'
                                }`}
                            >
                                {message.text}
                            </div>
                            {message.sender === 'user' && (
                                <div className="flex-shrink-0">
                                    <UserIcon className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                                </div>
                            )}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-end gap-3 justify-start">
                             <div className="flex-shrink-0">
                                <BotIcon className="h-8 w-8 text-blue-500 dark:text-blue-400" />
                            </div>
                            <div className="px-4 py-2 rounded-2xl bg-gray-200 dark:bg-gray-700 rounded-bl-none">
                                <div className="flex items-center justify-center space-x-2">
                                    <div className="w-2 h-2 rounded-full bg-gray-500 animate-pulse"></div>
                                    <div className="w-2 h-2 rounded-full bg-gray-500 animate-pulse [animation-delay:0.2s]"></div>
                                    <div className="w-2 h-2 rounded-full bg-gray-500 animate-pulse [animation-delay:0.4s]"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
                <form onSubmit={handleSubmit} className="flex items-center space-x-3">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Zeptejte se na cokoliv..."
                        className="flex-grow w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        className="flex-shrink-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-3 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors duration-200"
                        disabled={isLoading || !inputValue.trim()}
                    >
                        <SendIcon className="h-6 w-6" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;