import React, { useState, useRef, useEffect } from 'react';
import { FaTimes, FaPaperPlane, FaSpinner } from 'react-icons/fa';
import WalkieIcon from './WalkieIcon';
import WalkieLauncher from './WalkieLauncher';
import { answer as localAnswer, GREETING } from '../chatbot/engine';
import { buildKnowledge, SYSTEM_RULES } from '../chatbot/knowledge';
import { findDestination } from '../voice/commands';
import { profile, skills, stats, experience, projects, publications, education, awards } from '../data/content';

// Complete facts for the AI, generated from the site's own data (src/data/content.js) so they never go stale.
const portfolioKnowledge = `${SYSTEM_RULES}\n\n${buildKnowledge({ profile, skills, stats, experience, projects, publications, education, awards })}`;

const SPLIT = /(https?:\/\/[^\s)]+|[\w.+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z]{2,})+)/;
function Linkified({ text }) {
    return text.split(SPLIT).map((part, i) => {
        if (/^https?:\/\//.test(part)) return <a key={i} href={part} target="_blank" rel="noreferrer" className="underline text-red-300 hover:text-red-200 break-all">{part}</a>;
        if (/^[\w.+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z]{2,})+$/.test(part)) return <a key={i} href={`mailto:${part}`} className="underline text-red-300 hover:text-red-200">{part}</a>;
        return <React.Fragment key={i}>{part}</React.Fragment>;
    });
}

function PortfolioChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: GREETING.text,
            suggestions: GREETING.suggestions,
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [apiStatus, setApiStatus] = useState('checking'); // 'checking', 'gemini', 'openai', 'keyword'
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const handleSend = () => sendMessage(input);

    const sendMessage = async (text) => {
        if (!text.trim() || isLoading) return;

        const userMessage = {
            role: 'user',
            content: text.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');

        // "take me to ...": go there, and say so
        const dest = findDestination(userMessage.content);
        if (dest) {
            window.dispatchEvent(new CustomEvent('guide:go', { detail: dest }));
            setMessages(prev => [...prev, { role: 'assistant', content: `Taking you to ${dest.label}.`, timestamp: new Date(), apiUsed: 'keyword' }]);
            return;
        }
        setIsLoading(true);

        try {
            setApiStatus('checking');
            // Use OpenAI API or a simple RAG approach
            const { response, apiUsed, suggestions } = await fetchChatbotResponse(userMessage.content);
            setApiStatus(apiUsed);
            
            const assistantMessage = {
                role: 'assistant',
                content: response,
                suggestions: suggestions,
                timestamp: new Date(),
                apiUsed: apiUsed
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Chatbot error:', error);
            const errorMessage = {
                role: 'assistant',
                content: "I'm sorry, I encountered an error. Please try again or check if the API key is configured.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchChatbotResponse = async (userQuery) => {
        // Hybrid: questions the built-in engine recognises (projects, companies, skills, contact, the suggestion
        // chips...) get its exact, always-correct answer. Only open-ended questions go to the AI.
        const local = localAnswer(userQuery);
        const longQuestion = userQuery.trim().split(/\s+/).length > 5;
        if (!local.unsure && !(local.generic && longQuestion)) {
            await new Promise((r) => setTimeout(r, 350)); // a short typing pause
            return { response: local.text, suggestions: local.suggestions, apiUsed: 'keyword' };
        }
        const withChips = (r) => ({ ...r, suggestions: local.suggestions });
        
        // 0. Secure relay (Cloudflare Worker): the API key stays on the server, never in this website's code
        const proxyUrl = process.env.REACT_APP_CHAT_PROXY_URL;
        if (proxyUrl) {
            try {
                const reply = await fetchProxyResponse(userQuery, proxyUrl);
                if (reply) {
                    return withChips({ response: reply, apiUsed: 'openrouter' });
                }
            } catch (error) {
                console.log('Chat relay error:', error);
            }
        }

        // 1. Try Google Gemini (FREE tier available) - Priority
        const geminiKey = process.env.REACT_APP_GEMINI_API_KEY;
        if (geminiKey) {
            try {
                console.log('🤖 Attempting Gemini API...');
                const geminiResponse = await fetchGeminiResponse(userQuery, geminiKey);
                if (geminiResponse) {
                    console.log('✅ Gemini API response received!');
                    return withChips({ response: geminiResponse, apiUsed: 'gemini' });
                }
            } catch (error) {
                console.log('❌ Gemini API error:', error);
            }
        }
        
        // 2. Try OpenRouter (one key, many models; free models available)
        const openrouterKey = process.env.REACT_APP_OPENROUTER_API_KEY;
        if (openrouterKey) {
            try {
                const orResponse = await fetchOpenRouterResponse(userQuery, openrouterKey);
                if (orResponse) {
                    return withChips({ response: orResponse, apiUsed: 'openrouter' });
                }
            } catch (error) {
                console.log('OpenRouter error:', error);
            }
        }

        // 3. Try OpenAI (if API key is set)
        const openaiKey = process.env.REACT_APP_OPENAI_API_KEY;
        if (openaiKey) {
            try {
                console.log('🤖 Attempting OpenAI API...');
                const openaiResponse = await fetchOpenAIResponse(userQuery, openaiKey);
                if (openaiResponse) {
                    console.log('✅ OpenAI API response received!');
                    return withChips({ response: openaiResponse, apiUsed: 'openai' });
                }
            } catch (error) {
                console.log('❌ OpenAI API error:', error);
            }
        }
        
        // 4. Fallback to the built-in answers (no key needed)
        await new Promise((r) => setTimeout(r, 350)); // a short typing pause
        return { response: local.text, suggestions: local.suggestions, apiUsed: 'keyword' };
    };


    // Google Gemini API - FREE tier (Get key from: https://makersuite.google.com/app/apikey)
    const fetchGeminiResponse = async (userQuery, apiKey) => {
        // First, try to list available models to see what's accessible
        try {
            const listModelsUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
            const listResponse = await fetch(listModelsUrl);
            if (listResponse.ok) {
                const modelsData = await listResponse.json();
                console.log('📋 Available Gemini models:', modelsData.models?.map(m => m.name) || 'Unable to list');
            }
        } catch (error) {
            console.log('Could not list models:', error);
        }

        // Use available models from the list - try the latest/best ones first
        const modelsToTry = [
            'gemini-2.5-flash',        // Latest fast model
            'gemini-flash-latest',     // Latest flash
            'gemini-2.0-flash',        // Stable 2.0 version
            'gemini-2.5-pro',          // Pro version for better quality
            'gemini-pro-latest',       // Latest pro
        ];

        const endpointsToTry = modelsToTry.flatMap(model => [
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`,
        ]);

        for (const endpoint of endpointsToTry) {
            try {
                console.log(`🔗 Trying Gemini API endpoint...`);
                
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `You are Swetha Saseendran's AI assistant. Answer questions about her portfolio based on:\n\n${portfolioKnowledge}\n\nQuestion: ${userQuery}\n\nBe concise and friendly.`
                            }]
                        }],
                        generationConfig: {
                            temperature: 0.7,
                            maxOutputTokens: 300,
                        }
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.candidates && data.candidates[0]?.content?.parts) {
                        console.log(`✅ Gemini API success!`);
                        return data.candidates[0].content.parts[0].text;
                    }
                } else {
                    const errorData = await response.json().catch(() => ({}));
                    const errorMsg = errorData.error?.message || 'Unknown error';
                    console.log(`❌ Endpoint failed:`, errorMsg);
                    
                    // If the error suggests enabling the API, show helpful message
                    if (errorMsg.includes('API has not been used') || errorMsg.includes('enable')) {
                        console.error('💡 You may need to enable the Generative AI API in Google Cloud Console');
                    }
                }
            } catch (error) {
                console.log(`❌ Endpoint error:`, error.message);
            }
        }
        
        console.error('❌ All Gemini API attempts failed. The API key might need the Generative AI API enabled in Google Cloud Console.');
        return null;
    };

    // OpenAI API (Paid, but has free credits for new users)
    const fetchOpenAIResponse = async (userQuery, apiKey) => {
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: `You are Swetha Saseendran's AI assistant. Answer questions about her portfolio, projects, experience, and skills based on the following information:\n\n${portfolioKnowledge}\n\nBe concise, friendly, and accurate. If asked about something not in the portfolio, politely say you don't have that information.`
                        },
                        ...messages.slice(-4).map(msg => ({
                            role: msg.role,
                            content: msg.content
                        })),
                        {
                            role: 'user',
                            content: userQuery
                        }
                    ],
                    max_tokens: 300,
                    temperature: 0.7
                })
            });

            const data = await response.json();
            return data.choices[0]?.message?.content || null;
        } catch (error) {
            console.error('OpenAI API error:', error);
        }
        return null;
    };

    // Calls the relay in /worker (see worker/README.md). It adds the key and talks to OpenRouter.
    const fetchProxyResponse = async (userQuery, url) => {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: userQuery,
                history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content }))
            })
        });
        if (!response.ok) {
            console.log('Chat relay returned status', response.status);
            return null;
        }
        const data = await response.json();
        return data.reply || null;
    };

    // OpenRouter: one key for many models. Keys: https://openrouter.ai/keys
    // Model(s) can be set with REACT_APP_OPENROUTER_MODEL (comma-separated, tried in order).
    // Default: OpenRouter's free-models router, with two free models as backups (free model names change often).
    const fetchOpenRouterResponse = async (userQuery, apiKey) => {
        const models = (process.env.REACT_APP_OPENROUTER_MODEL || 'openrouter/free,google/gemma-4-31b-it:free,nvidia/nemotron-3.5-lightning:free')
            .split(',').map((m) => m.trim()).filter(Boolean);

        for (const model of models) {
            try {
                const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'HTTP-Referer': window.location.origin,
                        'X-Title': "Swetha Saseendran's Portfolio",
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model,
                        messages: [
                            {
                                role: 'system',
                                content: portfolioKnowledge
                            },
                            ...messages.slice(-6).filter((m) => m.role === 'user' || m.role === 'assistant').map((m) => ({ role: m.role, content: m.content })),
                            { role: 'user', content: userQuery }
                        ],
                        max_tokens: 400,
                        temperature: 0.4
                    })
                });
                if (!response.ok) {
                    console.log(`OpenRouter model ${model} failed with status ${response.status}`);
                    continue; // try the next model
                }
                const data = await response.json();
                const text = data.choices?.[0]?.message?.content?.trim();
                if (text) return text;
            } catch (error) {
                console.log(`OpenRouter model ${model} error:`, error);
            }
        }
        return null;
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            {/* Chat Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[100] w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-red-600 via-red-700 to-red-900 border-2 border-red-300/70 shadow-2xl shadow-red-600/40 hover:shadow-red-500/60 transition-all duration-300 hover:scale-110 flex items-center justify-center group"
                aria-label="Chatbot"
            >
                {isOpen ? (
                    <FaTimes className="text-white text-xl" />
                ) : (
                    <WalkieLauncher />
                )}
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-400 rounded-full animate-ping"></span>
                )}
                {/* hover label */}
                <span
                    className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded px-3 py-0.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{ fontFamily: "var(--mono)", fontSize: 20, letterSpacing: ".14em", textTransform: "uppercase", color: "#ffd9d2", background: "rgba(14,3,5,.92)", border: "1px solid rgba(255,70,80,.7)", textShadow: "0 0 8px rgba(255,42,61,.8)" }}
                >
                    {isOpen ? "Close" : "Chatbot"}
                </span>
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 sm:bottom-28 right-4 sm:right-6 z-[100] w-[calc(100vw-2rem)] sm:w-96 h-[min(600px,72vh)] bg-gradient-to-br from-slate-900/95 via-red-950/95 to-red-950/95 backdrop-blur-xl border-2 border-red-500/40 rounded-2xl shadow-2xl shadow-red-500/20 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-red-600/80 to-red-600/80 p-4 flex items-center justify-between border-b border-red-400/30">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                <WalkieIcon className="text-white text-2xl" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-white font-bold text-lg">Swetha's AI Assistant</h3>
                                <div className="flex items-center gap-2">
                                    <p className="text-red-100 text-xs">Ask me anything!</p>
                                    {apiStatus === 'gemini' && (
                                        <span className="text-xs bg-green-500/30 text-green-200 px-2 py-0.5 rounded-full border border-green-400/50">
                                            🤖 Gemini AI
                                        </span>
                                    )}
                                    {apiStatus === 'openrouter' && (
                                        <span className="text-xs bg-purple-500/30 text-purple-200 px-2 py-0.5 rounded-full border border-purple-400/50">
                                            🤖 OpenRouter
                                        </span>
                                    )}
                                    {apiStatus === 'openai' && (
                                        <span className="text-xs bg-blue-500/30 text-blue-200 px-2 py-0.5 rounded-full border border-blue-400/50">
                                            🤖 OpenAI
                                        </span>
                                    )}
                                    {apiStatus === 'keyword' && (
                                        <span className="text-xs bg-yellow-500/30 text-yellow-200 px-2 py-0.5 rounded-full border border-yellow-400/50">
                                            📖 Portfolio Q&A
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-red-500/30 scrollbar-track-transparent">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[88%] rounded-2xl px-4 py-2 ${
                                        message.role === 'user'
                                            ? 'bg-gradient-to-br from-red-500 to-red-500 text-white'
                                            : 'bg-white/10 backdrop-blur-sm text-gray-200 border border-red-500/30'
                                    }`}
                                >
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap"><Linkified text={message.content} /></p>
                                </div>
                            </div>
                        ))}
                        {!isLoading && messages[messages.length - 1]?.role === 'assistant' && messages[messages.length - 1].suggestions?.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {messages[messages.length - 1].suggestions.map((sug) => (
                                    <button
                                        key={sug}
                                        onClick={() => sendMessage(sug)}
                                        className="text-xs px-3 py-1 rounded-full border border-red-400/50 text-red-100 bg-red-500/10 hover:bg-red-500/25 transition-colors"
                                        style={{ fontFamily: 'var(--mono)', fontSize: 15, letterSpacing: '.04em' }}
                                    >
                                        {sug}
                                    </button>
                                ))}
                            </div>
                        )}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white/10 backdrop-blur-sm text-gray-200 border border-red-500/30 rounded-2xl px-4 py-2">
                                    <FaSpinner className="animate-spin text-red-400" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t border-red-500/30 bg-slate-900/50">
                        <div className="flex gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Ask about projects, experience, skills..."
                                className="flex-1 bg-white/10 backdrop-blur-sm border border-red-500/30 rounded-xl px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-red-400/50 focus:ring-2 focus:ring-red-500/30 transition-all"
                                disabled={isLoading}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-500 text-white flex items-center justify-center hover:from-red-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                            >
                                {isLoading ? (
                                    <FaSpinner className="animate-spin" />
                                ) : (
                                    <FaPaperPlane />
                                )}
                            </button>
                        </div>
                        <div className="mt-2 space-y-1">
                            {process.env.REACT_APP_GEMINI_API_KEY ? (
                                <p className="text-xs text-green-300/80">
                                    ✅ Gemini API configured - AI responses enabled
                                </p>
                            ) : process.env.REACT_APP_CHAT_PROXY_URL ? (
                                <p className="text-xs text-purple-300/80">
                                    ✅ AI answers via secure relay
                                </p>
                            ) : process.env.REACT_APP_OPENROUTER_API_KEY ? (
                                <p className="text-xs text-purple-300/80">
                                    ✅ OpenRouter configured - AI responses enabled
                                </p>
                            ) : process.env.REACT_APP_OPENAI_API_KEY ? (
                                <p className="text-xs text-blue-300/80">
                                    ✅ OpenAI API configured - AI responses enabled
                                </p>
                            ) : (
                                <p className="text-xs text-yellow-300/70">
                                    Answers come straight from Swetha's portfolio. Try the suggestions above.
                                </p>
                            )}
                            {process.env.REACT_APP_GEMINI_API_KEY && (
                                <p className="text-xs text-gray-400">
                                    
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default PortfolioChatbot;

