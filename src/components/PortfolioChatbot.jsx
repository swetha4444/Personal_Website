import React, { useState, useRef, useEffect } from 'react';
import { FaTimes, FaPaperPlane, FaSpinner } from 'react-icons/fa';
import WalkieIcon from './WalkieIcon';
import WalkieLauncher from './WalkieLauncher';
import { answer as localAnswer, GREETING } from '../chatbot/engine';

// Knowledge base extracted from portfolio
const portfolioKnowledge = `
SWETHA SASEENDRAN - Portfolio Information

ABOUT ME:
I thrive at the intersection of artificial intelligence and software engineering, architecting intelligent systems from the ground up. My journey spans the full development lifecycle, from crafting intuitive web and Android applications to deploying scalable solutions on AWS. My passion lies in creating a powerful synergy between these domains, focusing on code automation and building reusable components that work seamlessly across platforms. From high-level system design to hands-on implementation and cloud deployment, I am dedicated to developing end-to-end solutions that are not only intelligent but also robust, efficient, and user-friendly.

I am a Software Developer & AI Enthusiast.

PROJECTS:

1. AirgapAgentLite - Privacy-Preserving LLM Framework
- RL-based two-LLM AirGapAgent pipeline for PII sharing decisions; 11–14× faster inference, +48% utility and +10% privacy.
- Built using Mistral-7B on GPU; GRPO, Grouped PPO, RL; evaluated baseline LLM minimizers (Qwen2.5, Mistral, Llama) on 2K+ samples.
- GitHub: https://github.com/swetha4444/AirGapLite-RL-Pipeline-for-PII-Sharing-Decisions
- More Info: https://drive.google.com/file/d/1f-h5DRFUigan5_noC8H2RUyELZYG1fjw/view?usp=sharing

2. PyTrackX: Open Source Python Package
- An open-source Python library to track 80+ objects and body movements with a single function call.
- Built with Sriram Kannan, PyTrackX is my first open-source Python library. It's an automated tool that tracks up to 80 different objects and body movements from a simple video input, returning real-time coordinates with minimal setup. We were inspired to simplify the complex process of posture and object tracking into a single, easy-to-use function call. The package is published on PyPI and available for anyone to use in their projects.
- Technologies: Python, Open Source, Computer Vision, YOLO, Mediapipe, PyPI
- GitHub: https://github.com/swetha4444/PyTrackX
- Link: https://pypi.org/project/PytrackX/

3. Poker AI Agent
- AI agents using Expectiminimax, Q-learning, and hybrid MCTS–Minimax; reduced state space to ~1K per decision, 80% win rate.
- GitHub: https://github.com/swetha4444/Poker-AI-Agent
- More Info: https://drive.google.com/file/d/1hCysYV0ltOEmch1f2bd1Zy1_hpisVHWJ/view?usp=sharing

4. TeamX: Fantasy Sports Platform
- A full-stack fantasy sports platform with real-time scoring, built with Flutter, Spring Boot, and Kafka.
- TeamX is a full-stack fantasy sports platform where users create virtual teams and compete based on real-time player performance. Built on a microservices architecture with Flutter app frontend and Spring Boot/Java backend.
- Technologies: Full-Stack, System Design, Microservices, Flutter, Spring Boot, Java, Kafka, Python, MongoDB
- GitHub Backend: https://github.com/swetha4444/TeamX-Backend
- Live Demo (520 Presentation Video): https://drive.google.com/drive/folders/1fk1Zr_XQ_SoOmo6TTpFnDIjrtAWQG4ht?usp=share_link

5. Resume Analyser Software
- A Python-based tool to parse, analyze, and categorize resumes using NLP and machine learning.
- Comprehensive tool designed to streamline recruitment by converting unstructured resume data into structured format. Uses regular expressions and NLP techniques to parse resumes, summarize work experience, and extract keywords using TF-IDF and Distilbert.
- Technologies: Python, NLP, Machine Learning, TF-IDF, Distilbert, CNN, Knowledge Graph, Data Analysis
- GitHub: https://github.com/swetha4444/Resume-Analyser-Software

6. Analysing Factors Affecting House Prices in the US
- A data analytics project exploring the economic and social factors that influence the US housing market.
- In-depth analysis integrating diverse datasets including Zillow home prices, national GDP, mortgage rates, employment statistics, income ratios, and commodity prices to uncover key correlations and trends.
- Technologies: Python, Data Analysis, Machine Learning, Pandas, NumPy, Matplotlib, Seaborn, Jupyter
- GitHub: https://github.com/swetha4444/Analysing-Factors-affecting-House-Prices-in-the-US

7. Product Review Analysis
- An NLP project to classify and analyze product reviews from social media using Transformers.
- Helps users determine product quality by analyzing social media reviews. Uses a robust pipeline of web scraping, data cleaning, and transformation. Built around Transformer models, specifically fine-tuned BERT variants.
- Technologies: Python, NLP, Transformers, BERT, Data Analysis, Web Scraping
- GitHub: https://github.com/swetha4444/Product-Review-Analysis

8. OpenCV Project - Posture Tracking
- A fun Tkinter animation that mimics your actions using Mediapipe for real-time posture tracking.
- Fun animation built using Tkinter that imitates your actions. Posture is tracked using Mediapipe library. Coordinates of landmarks such as knees, elbows, etc., are passed to the animation, and it changes according to your actions following basic rules of geometry.
- Technologies: Python, OpenCV, Mediapipe, Tkinter, Animation
- GitHub: https://github.com/swetha4444/OpenCV-Project

HIGHLIGHTS:
- 10+ forward deployments serving 100k+ users.

WORK EXPERIENCE:

1. Fidelity Investments - AI Engineer Intern (Jul 2026 – Dec 2026)
- Built an LLM Agent Execution Harness (FastAPI, async workers, SSE streaming, AWS Bedrock; 102 passing tests), a LangGraph unit-testing agent (95.3% coverage, saves 8+ hours per cycle), a spec-driven Karate agent (30 E2E tests in 43m) and GraphQL data-lineage views (investigation from 2 hours to 3 minutes, 40x faster).

2. UMass Amherst Center for Data Science - AI & Software Engineering Intern (Mar 2025 – Present)
- KeyMaker LLM routing/quota/metering platform on AWS ECS Fargate/Aurora with Terraform; Android/Java Shimmer wearable app (99% sync); React/TypeScript admin portal; PyTorch 3D neuron pipeline (0.81 mAP@0.5, 87% F1); BirdFluMap React UI and R API (Redis cut I/O wait 70%).

3. Bloomberg - AI Engineering Extern, Knowledge Graphs & Evaluation (Spring 2026)
- Agent-assisted legal event extraction over 300+ court opinions (70% micro-F1, +10.8% over BERT); GraphRAG with BM25, RRF and graph reranking (+26% retrieval F1, 150+ lookups/day, sub-2s); LLM-as-judge/G-Eval and GEPA prompt optimization; published at EMNLP 2026.

4. AHHA Lab, UMass Amherst - AI / Multimodal Research Assistant (Sep 2025 – May 2026)
- Fine-tuned 7B+ vision-language models with PyTorch, LoRA, SFT and GRPO on 100+ hours of clinical video with Harvard/Mass General Brigham; 92%+ accuracy, 30% faster inference with FlashAttention-2.

5. Citi - Software Engineer II, Backend Platforms & Data Systems (Aug 2022 – Dec 2024)
- Java/Spring REST/gRPC microservices and a Kafka-backed API proxy over 200+ APIs (60% lower latency); OpenAPI-driven mock/code generation; Angular observability dashboard over 50+ services; Scala/Spark/Databricks ETL (30% shorter reporting cycles).

6. First Insight - AI / Data Science Intern (Jul 2021 – Dec 2021)
- Pipelines over 1M+ multilingual reviews; BERT sentiment and LDA aspects (92% F1, 20% better topic coherence); semantic search and Azure MLOps.

EDUCATION:
- MS Computer Science, UMass Amherst (expected Dec 2026), GPA 3.95/4.0
- BE Computer Science Engineering, SSN College of Engineering, Anna University (May 2022), GPA 3.98/4.0
- Awards: Citi A-Star (2022), Citi Developer GOLD (2023) and SILVER (2024), ICG Hackathon Winner (2023); AWS Solutions Architect Associate (in progress); GSDC Certified Full Stack Data Scientist

SKILLS:

Languages: Python, TypeScript, JavaScript, Java, Go, Scala, SQL, Shell
AI/Agents: LangGraph, LangChain, MCP, Anthropic SDK, OpenAI APIs, PyTorch, Hugging Face, LoRA, GRPO, GEPA
Frontend/Backend: React, React Query, Next.js, Angular, FastAPI, Spring Boot, REST, GraphQL, gRPC, JWT
Data/Cloud: PostgreSQL, Aurora, Redis, MongoDB, Neo4j, Elasticsearch, BM25, Spark, Airflow, AWS ECS, Lambda, S3, CloudWatch, Docker, Kubernetes, Terraform, Jenkins, GitHub Actions
Security/Testing: MiniLM, spaCy, Prometheus, JUnit, Karate

CONTACT:
- Email (university): ssaseendran@umass.edu
- Email (personal): swethasaseendran44@gmail.com
- GitHub: https://github.com/swetha4444
- LinkedIn: https://www.linkedin.com/in/swetha-saseendran-794749194/
- Portfolio: https://swetha4444.github.io/Personal_Website/
- Google Scholar: https://scholar.google.com/citations?user=CmC9cIoAAAAJ
- Resume: Available for download on portfolio
`;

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
        // Try free APIs first, then fallback to keyword-based
        
        // 0. Secure relay (Cloudflare Worker): the API key stays on the server, never in this website's code
        const proxyUrl = process.env.REACT_APP_CHAT_PROXY_URL;
        if (proxyUrl) {
            try {
                const reply = await fetchProxyResponse(userQuery, proxyUrl);
                if (reply) {
                    return { response: reply, apiUsed: 'openrouter' };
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
                    return { response: geminiResponse, apiUsed: 'gemini' };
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
                    return { response: orResponse, apiUsed: 'openrouter' };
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
                    return { response: openaiResponse, apiUsed: 'openai' };
                }
            } catch (error) {
                console.log('❌ OpenAI API error:', error);
            }
        }
        
        // 4. Fallback to the built-in answers (no key needed)
        await new Promise((r) => setTimeout(r, 450)); // a short typing pause
        const a = localAnswer(userQuery);
        return { response: a.text, suggestions: a.suggestions, apiUsed: 'keyword' };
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
                                content: `You are the assistant on Swetha Saseendran's portfolio website. Answer questions about her using ONLY the information below. Be concise, friendly and accurate. If the answer is not in the information, say you don't have that detail and suggest emailing her.\n\n${portfolioKnowledge}`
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

