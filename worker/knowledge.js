// Copy of the site knowledge used as the relay's fixed system prompt (keep in sync with PortfolioChatbot.jsx).
export default `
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
