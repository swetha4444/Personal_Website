// Single source of truth for site content.
export const projects = [
    {
        title: "COSDA: Open-Source Wearable Data Acquisition (Shimmer)",
        description: "A configurable, open-source platform pairing Shimmer wearables, an Android app and an AWS backend for hands-free, high-fidelity remote monitoring.",
        para: "COSDA (Configurable Open Source System for Data Acquisition) targets the gap between data fidelity and scalability in free-living, longitudinal studies. Built on the open-source Shimmer wearable ecosystem, it combines dual wearable devices, a custom Android app and a secure cloud backend into an automated end-to-end pipeline for multi-modal, high-frequency raw sensor data. Wearables cache data locally and, on detecting a recharge, offload it over Bluetooth to the phone, which relays it to AWS over Wi-Fi or cellular, so participants never have to stay near the phone. A custom Bluetooth time-synchronization protocol keeps multiple nodes temporally aligned without RF interference on co-located sensors such as UWB proximity modules. The AWS-hosted backend stores datasets and automatically runs demultiplexing, temporal alignment and multi-sensor calibration, while a web frontend lets researchers monitor data quality and participant compliance in real time. Medical trials are in progress at Northwestern University Feinberg School of Medicine.",
        images: [
            process.env.PUBLIC_URL + "/images/projects/shimmer-hardware.png",
            process.env.PUBLIC_URL + "/images/projects/shimmer-system.png",
        ],
        tags: ["Android", "Java", "Bluetooth", "AWS", "FastAPI", "Wearables", "Open Source", "Digital Health"],
    },
    {
        title: "End-to-End Neuron Detection & Identification in Multicolor Whole-Brain Volumes",
        description: "A PyTorch pipeline that detects and identifies individual neurons in multicolor whole-brain volumes: 0.81 mAP@0.5 detection and 87% F1 identity classification.",
        para: "An end-to-end pipeline for detecting and identifying neurons in multicolor, whole-brain 3D volumes. It combines YOLOv8 and Cellpose for detection and segmentation, depth-aware 2D-to-3D stitching to assemble per-slice detections into 3D neurons, and graph attention networks to classify each neuron's identity from its color signature and spatial context. It reaches 0.81 mAP@0.5 for detection and 87% F1 for neuron identity classification. The figure shows correct predictions on a held-out specimen (128 neurons).",
        link: "https://www.umassmed.edu/news/articles/2026/07/umass-chan-scientist-receives-award-to-develop-ai-capable-of-identifying-neuron-types/",
        linkLabel: "In the news",
        images: [process.env.PUBLIC_URL + "/images/projects/neurons.png"],
        tags: ["PyTorch", "YOLOv8", "Cellpose", "Graph Attention Networks", "3D Vision", "Neuroscience"],
    },
    {
        title: "Self-Supervised Human Activity Recognition with Spiking Networks",
        description: "A spiking-Transformer model for wearable motion data, trained with self-supervised learning: 69.5% accuracy and 69.3% macro-F1 across 18 activities.",
        para: "A PyTorch pipeline that learns activity representations from phone and watch motion data (accelerometer and gyroscope, sampled at 20 Hz in 10-second windows with a 5-second stride). A spiking-Transformer encoder with hybrid spike encoding is pre-trained with self-supervised, augmentation-prediction pretext tasks (reversed, permuted, scaled and warped signals); the frozen encoder then feeds linear-probe and MLP classification heads for transfer learning, and the deployed head is tested on held-out data. The model reaches 69.5% accuracy and 69.3% macro-F1 across 18 activities, and the study analyses the accuracy-versus-sparsity trade-offs of spiking networks.",
        github_link: "https://github.com/swetha4444/Spiking-HAR-SSL",
        images: [process.env.PUBLIC_URL + "/images/projects/snn-har.webp"],
        tags: ["PyTorch", "SimCLR", "Spiking Neural Networks", "Self-Supervised Learning", "Transformers", "IMU", "Human Activity Recognition"],
    },
    {
        title: "AirgapAgentLite - Privacy-Preserving LLM Framework",
        description: "RL-based two-LLM AirGapAgent pipeline for PII sharing decisions; 11–14× faster inference, +48% utility and +10% privacy.",
        para: "Built a RL-based two-LLM AirGapAgent pipeline using Mistral-7B on GPU and enforced contextual privacy via a hybrid, lightweight data minimizer (rule-based + small LLM/transformer) optimized with GRPO, Grouped PPO, RL, targeting privacy retention under adversarial prompt attacks while preserving utility. Achieved 11–14× faster inference than the LLM baseline, +48% utility and +10% privacy, and near-perfect utility and privacy with deterministic outputs versus high-variance LLM decisions. Evaluated baseline LLM minimizers (Qwen2.5, Mistral, Llama) on 2K+ samples.",
        github_link: "https://github.com/swetha4444/AirGapLite-RL-Pipeline-for-PII-Sharing-Decisions",
        link: "https://drive.google.com/file/d/1f-h5DRFUigan5_noC8H2RUyELZYG1fjw/view?usp=sharing",
        linkLabel: "More Info",
        images: [process.env.PUBLIC_URL + "/images/projects/airgap-poster.webp"],
        tags: ["RL", "Privacy", "Mistral-7B", "GRPO", "PPO", "Python", "GPU"],
    },
    {
        title: "PyTrackX: Open Source Python Package",
        description: "An open-source Python library to track 80+ objects and body movements with a single function call.",
        para: "Built with Sriram Kannan, PyTrackX is my first open-source Python library. It's an automated tool that tracks up to 80 different objects and body movements from a simple video input, returning real-time coordinates with minimal setup. We were inspired to simplify the complex process of posture and object tracking into a single, easy-to-use function call. The package is published on PyPI and available for anyone to use in their projects.",
        github_link: "https://github.com/swetha4444/PyTrackX",
        link: "https://pypi.org/project/PytrackX/",
        linkLabel: "More Info",
        video: process.env.PUBLIC_URL + "/images/projects/pytrackx.mp4",
        tags: ["Python", "Open Source", "Computer Vision", "YOLO", "Mediapipe", "PyPI"],
    },
    {
        title: "Poker AI Agent",
        description: "AI agents for Texas Hold’em, including Expectiminimax, Q-learning, and a hybrid MCTS-Minimax agent.",
        para: "Engineered and benchmarked a suite of advanced AI agents for No-Limit Texas Hold’em. This project features an Expectiminimax agent enhanced with statistical opponent modeling to exploit player tendencies, a Q-learning agent using strategic state abstraction to navigate the vast decision space, and a novel hybrid MCTS-Minimax agent. This hybrid model integrates Monte Carlo Tree Search for robust long-term planning with a dynamic Bayesian network for real-time opponent profiling, allowing it to adapt its strategy against a wide range of playing styles.",
        github_link: "https://github.com/swetha4444/Poker-AI-Agent",
        link: "https://drive.google.com/file/d/1hCysYV0ltOEmch1f2bd1Zy1_hpisVHWJ/view?usp=sharing",
        linkLabel: "More Info",
        images: [
            process.env.PUBLIC_URL + "/images/projects/poker1.png",
            process.env.PUBLIC_URL + "/images/projects/poker2.png",
        ],
        tags: ["AI", "Game Theory", "Python", "Reinforcement Learning"],
    },
    {
        title: "OpenCV Project - Posture Tracking",
        description: "A fun Tkinter animation that mimics your actions using Mediapipe for real-time posture tracking.",
        para: "A fun animation built using Tkinter that imitates your actions. The posture is tracked using the Mediapipe library, an open-source framework by Google. The coordinates of certain landmarks such as knees, elbows, etc., are passed to the animation, and it changes according to your actions following some basic rules of geometry.",
        github_link: "https://github.com/swetha4444/OpenCV-Project",
        video: process.env.PUBLIC_URL + "/images/projects/mediapipe.mp4",
        tags: ["Python", "OpenCV", "Mediapipe", "Tkinter", "Animation"],
    },
    {
        title: "Resume Analyser Software",
        description: "A Python-based tool to parse, analyze, and categorize resumes using NLP and machine learning.",
        para: "A comprehensive tool designed to streamline recruitment by converting unstructured resume data into a structured format. It leverages regular expressions and NLP techniques to parse resumes, summarize work experience, and extract keywords using TF-IDF and Distilbert. The software can batch process multiple resumes, categorizing applicants and generating a CSV for easy filtering. It also provides data analysis features, including graphical insights, a knowledge graph of skills, and a CNN-based model for job classification.",
        github_link: "https://github.com/swetha4444/Resume-Analyser-Software",
        video: process.env.PUBLIC_URL + "/images/projects/resume.mp4",
        tags: ["Python", "NLP", "Machine Learning", "TF-IDF", "Distilbert", "CNN", "Knowledge Graph", "Data Analysis", "HTML5", "CSS3"],
    },
    {
        title: "Analysing Factors Affecting House Prices in the US",
        description: "A data analytics project exploring the economic and social factors that influence the US housing market.",
        para: "This project conducts an in-depth analysis of the factors affecting house prices in the United States. By integrating diverse datasets—including Zillow home prices, national GDP, mortgage rates, employment statistics, income ratios, and commodity prices—it uncovers key correlations and trends. The analysis uses time-series techniques and statistical modeling to explain the dynamics of the housing market, providing insights into how macroeconomic indicators and social trends impact property values. The findings are compiled in a detailed report with visualizations and statistical evidence.",
        github_link: "https://github.com/swetha4444/Analysing-Factors-affecting-House-Prices-in-the-US/tree/main/notebooks",
        link: "https://github.com/swetha4444/Analysing-Factors-affecting-House-Prices-in-the-US/blob/main/US%20House%20Price%20Factors%20Report.pdf",
        linkLabel: "More Info",
        images: [
            process.env.PUBLIC_URL + "/images/projects/house1.png",
            process.env.PUBLIC_URL + "/images/projects/house2.png",
            process.env.PUBLIC_URL + "/images/projects/house3.png",
            process.env.PUBLIC_URL + "/images/projects/house4.png",
        ],
        tags: ["Python", "Data Analysis", "Machine Learning", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Jupyter"],
    },
    {
        title: "Product Review Analysis",
        description: "An NLP project to classify and analyze product reviews from social media using Transformers.",
        para: "This project helps users determine product quality by analyzing social media reviews. It uses a robust pipeline of web scraping, data cleaning, and transformation to prepare the data for analysis. The core of the project is built around Transformer models, specifically fine-tuned BERT variants, to classify reviews into positive, negative, or neutral sentiments. Additionally, it extracts key topics and trends from the reviews using advanced NLP techniques, providing valuable insights into customer opinions and product performance.",
        github_link: "https://github.com/swetha4444/Product-Review-Analysis",
        video: process.env.PUBLIC_URL + "/images/projects/review.mp4",
        tags: ["Python", "NLP", "Transformers", "BERT", "Data Analysis", "Web Scraping"],
    },
    {
        title: "Path Finding Visualizer",
        description: "A visualization tool for various pathfinding algorithms like A*, BFS, and DFS.",
        para: "This is a visualization tool to visualize various pathfinding algorithms. There are various options to choose, like creating a randomized maze, choosing an algorithm to visualize, and selecting a heuristic to calculate. The visualization starts when the SPACE key is pressed. Supported algorithms include A* Search, Breadth First Search, Depth First Search, Greedy Search, and Uniform Cost Search.",
        github_link: "",
        images: [
            process.env.PUBLIC_URL + "/images/projects/ai1.gif",
        ],
        tags: ["Python", "Pygame", "TKinter", "Pathfinding", "A* Search", "BFS", "DFS", "Visualization"],
    },
    {
        title: "TeamX: Fantasy Sports Platform",
        description: "A full-stack fantasy sports platform with real-time scoring, built with Flutter, Spring Boot, and Kafka.",
        para: "TeamX is a full-stack fantasy sports platform where users create virtual teams and compete based on real-time player performance. The system is built on a microservices architecture, featuring a Flutter app for the frontend and a robust backend powered by Spring Boot and Java. Real-time data processing is handled by a Kafka cluster, which streams live match updates and point calculations. Data is stored across multiple MongoDB databases for scalability and integrity. A key innovation was developing a mock data generator to simulate live sports data, overcoming API rate limits during development and ensuring continuous testing of the real-time scoring and leaderboard features.",
        github_link: "https://github.com/swetha4444/TeamX-Backend",
        github_link_frontend: "https://github.com/hrudayaditya/TeamX",
        link: "https://drive.google.com/drive/folders/1fk1Zr_XQ_SoOmo6TTpFnDIjrtAWQG4ht?usp=share_link",
        linkLabel: "Live Demo",
        images: [
            process.env.PUBLIC_URL + "/images/projects/teamx1.png",
            process.env.PUBLIC_URL + "/images/projects/teamx2.png",
            process.env.PUBLIC_URL + "/images/projects/teamx3.png",
            process.env.PUBLIC_URL + "/images/projects/teamx4.png",
            process.env.PUBLIC_URL + "/images/projects/teamx5.png",
            process.env.PUBLIC_URL + "/images/projects/teamx6.png",
            process.env.PUBLIC_URL + "/images/projects/teamx7.png",
        ],
        tags: ["Full-Stack", "System Design", "Microservices", "Flutter", "Spring Boot", "Java", "Kafka", "Python", "MongoDB"],
    }
];
export const experience = [
    {
        id: 'job1',
        company: 'Fidelity Investments',
        role: 'AI Engineer Intern',
        period: 'Jul 2026 – Dec 2026',
        description: [
            'Architected a reusable LLM Agent Execution Harness for internal coding agents with Python/FastAPI, asynchronous workers, SSE token/tool streaming, persistent sessions, shared caching, resumable execution, scoped tools and AWS Bedrock retries/tracing; validated by 102 passing tests.',
            'Developed a LangChain/LangGraph unit-testing agent with MCP tool calling, code-context retrieval, PL/SQL/JUnit test generation, sandboxed execution and failure-driven self-correction; automated regression workflows reaching 95.3% coverage and saving 8+ hours per cycle.',
            'Built a Software Factory with a spec-driven Karate agent ingesting Confluence specs, Jira tickets and PR diffs; generated 30 E2E tests in 43m 24s using Maven/Karate.',
            'Built GraphQL-backed data-lineage views for decommissioning analysis across 430 AutoSys jobs, 157 Oracle objects and 44 Informatica workflows, reducing investigation from 2 hours to 3 minutes (40x faster).',
        ],
        skills: ['LangGraph', 'LangChain', 'MCP', 'FastAPI', 'AWS Bedrock', 'GraphQL', 'Karate'],
    },
    {
        id: 'job2',
        company: 'UMass Amherst, Center for Data Science',
        role: 'AI & Software Engineering Intern, Cloud Platforms & Applied AI',
        period: 'Mar 2025 – Present',
        description: [
            'Developed KeyMaker FastAPI services for LLM model routing, quotas and usage metering; provisioned AWS ECS Fargate/Aurora with Terraform for students and faculty at UMass and other institutions.',
            'Built an Android/Java Shimmer wearable app with Bluetooth discovery, scheduled docking, resilient background transfers and AWS synchronization; achieved 99% sync over about 14 hours/day of device wear.',
            'Shipped a React/TypeScript, React Query, FastAPI admin portal for KeyMaker authentication, tenant configuration and monitoring.',
            'Developed a PyTorch 3D neuron pipeline using YOLOv8, Cellpose, depth-aware 2D-to-3D stitching and graph attention networks; achieved 0.81 mAP@0.5 detection and 87% F1 neuron identity classification.',
            'Shipped the BirdFluMap React UI and R analytics REST API; automated ingestion with AWS ECS/EventBridge, Docker and GitHub Actions CI/CD; Redis caching cut I/O wait 70%.',
        ],
        skills: ['FastAPI', 'Terraform', 'AWS ECS', 'Android', 'React', 'PyTorch', 'YOLOv8'],
        links: [
            { label: "KeyMaker overview", href: "https://docs.campusgenai.org/keymaker/overview/" },
            { label: "KeyMaker usage docs", href: "https://docs.campusgenai.org/keymaker/getting-started/" },
            { label: "Campus GenAI", href: "https://www.campusgenai.org/about" },
            { label: "Shimmer app (GitHub)", href: "https://github.com/cosda-umass/shimmer-docking-android" },
            { label: "BirdFluMap live UI", href: "https://www.birdflumap.org/" },
            { label: "BirdFlow API (GitHub)", href: "https://github.com/UMassCDS/BirdFlowAPI" },
        ],
    },
    {
        id: 'job3',
        company: 'Bloomberg',
        role: 'AI Engineering Extern, Knowledge Graphs & Evaluation',
        period: 'Spring 2026',
        description: [
            'Built Python agent-assisted legal event extraction over 300+ court opinions, generating role-aware knowledge graphs; achieved 70% micro-F1, +10.8% over a BERT baseline.',
            'Built GraphRAG with BM25, reciprocal rank fusion and graph traversal/reranking; increased retrieval F1 by 26% and supported 150+ lookups/day at sub-2s latency.',
            'Evaluated outputs with LLM-as-judge/G-Eval, human annotation checks and GEPA prompt optimization. Published at EMNLP 2026.',
        ],
        skills: ['GraphRAG', 'BM25', 'Knowledge Graphs', 'G-Eval', 'GEPA', 'Python'],
        links: [
            { label: "EMNLP 2026 paper", href: "https://arxiv.org/pdf/2609.30184" },
        ],
    },
    {
        id: 'job4',
        company: 'AHHA Lab, UMass Amherst',
        role: 'AI / Multimodal Research Assistant',
        period: 'Sep 2025 – May 2026',
        description: [
            'Fine-tuned 7B+ vision-language models using PyTorch, LoRA, SFT and GRPO on 100+ hours of clinical video with Harvard/Mass General Brigham; reached 92%+ accuracy, reducing inference time 30% using FlashAttention-2.',
        ],
        skills: ['PyTorch', 'LoRA', 'GRPO', 'Vision-Language Models', 'FlashAttention-2'],
    },
    {
        id: 'job5',
        company: 'Citi',
        role: 'Software Engineer II, Backend Platforms & Data Systems',
        period: 'Aug 2022 – Dec 2024',
        description: [
            'Engineered secure Java/Spring REST/gRPC microservices and an asynchronous Kafka-backed API proxy spanning 200+ APIs; standardized authentication and request routing to reduce client API latency by 60%.',
            'Built an OpenAPI-driven code generation workflow for Spring Boot mock endpoints and reusable API contracts, unblocking downstream integration one sprint earlier; added Jenkins validation to release workflows.',
            'Developed an Angular observability dashboard tracking latency, errors and service health across 50+ services and 1.5M+ telemetry records; optimized PostgreSQL indexes to cut refresh time from 4.2s to sub-second.',
            'Built Scala/Spark/Databricks ETL pipelines for multi-source financial feeds with Python/SQL data-quality checks, reducing reporting cycles by 30%; supported Docker/Kubernetes deployments.',
        ],
        skills: ['Java', 'Spring Boot', 'Kafka', 'gRPC', 'Angular', 'Spark', 'PostgreSQL'],
    },
    {
        id: 'job6',
        company: 'First Insight',
        role: 'AI / Data Science Intern',
        period: 'Jul 2021 – Dec 2021',
        description: [
            'Built Python/SQL/Airflow pipelines to ingest, clean and process 1M+ multilingual customer reviews; developed BERT sentiment analysis and LDA aspect extraction, achieving 92% F1 and 20% better topic coherence.',
            'Developed semantic search with contextual embeddings and MarianMT translation; automated model monitoring and retraining with Azure MLOps.',
        ],
        skills: ['BERT', 'LDA', 'Airflow', 'Azure MLOps', 'Semantic Search'],
    },
];

export const publications = [
    {
        title: "ARGUS: Role-Aware Event Knowledge Graphs for U.S. Employment-Discrimination Complaints",
        authors: "S. Kannan, S. Saseendran, V. V. R. Kandi, L. Barrett, M. Seshadri, E. Santus",
        journal: "arXiv preprint, NLLP",
        year: 2026,
        link: "https://arxiv.org/abs/2609.30184",
        abstract: "ARGUS is a source-grounded pipeline that builds document-level Event Knowledge Graphs from CourtListener employment-discrimination complaints, combining a 5W1H-inspired schema, legal-domain models and LLM-based structured generation. Chunk-level event graphs are merged per document and evaluated by humans and multiple models. On downstream tasks, a graph-structured classifier beats raw-text and linearized baselines for claim classification, and EKG-only retrieval improves document-scoped legal QA; open-retrieval gains remain limited by first-stage candidate recall.",
    },
    {
        title: "Analysis of Player Tracking Data Extracted from Football Match Feed",
        authors: "S. Saseendran, S. P. V. Thanalakshmi, S. Prabakaran, P. Ravisankar",
        journal: "Romanian Journal of Information Technology and Automatic Control, Vol. 33, No. 2",
        year: 2023,
        link: "https://doi.org/10.33436/v33i2y202307",
        abstract: "This paper presents a system to extract player tracking data from match feeds for little to no cost, a significant saving compared to the typical £60,000 per season. The computer vision pipeline utilizes YOLOv5 for robust player and ball detection and DeepSORT for assigning unique IDs and tracking objects frame-by-frame using a Kalman Filter and deep association metrics. K-Means clustering automates team identification based on jersey color. To map video coordinates to a 2D pitch view, a GAN pix2pix model performs perspective transformation by generating a homography matrix. Finally, a mathematical model integrating pitch control and expected threat (xT) metrics assesses player decision-making.",
    },
    {
        title: "Comparison of Lossy Image Compression Technique",
        authors: "Swetha S., et al.",
        journal: "IIHI Journal, Vol. 2, No. 2",
        year: 2023,
        link: "https://dx.doi.org/10.1504/IJHI.2023.129342",
        abstract: "Image compression is a crucial task in the current era, driven by the need to transmit ubiquitous images efficiently while maintaining quality. This paper provides an insight into the challenges of image compression by comparing different models. Autoencoders, SVDs, GANs, JPEG, K-means, and PCA models are used to perform image compression, and their performance is evaluated to determine the most preferable output.",
    },
    {
        title: "Classification of Hate Speech and Offensive Content Using DistilBERT",
        authors: "Swetha S., et al.",
        journal: "FIRE-WN 2021",
        year: 2021,
        link: "https://ceur-ws.org/Vol-3159/T1-14.pdf",
        abstract: "Built an NLP pipeline using DistilBERT, LSTM, and ensemble ML models to detect hate, offensive, and profane content; achieved 77.7% accuracy for binary classification and 65% for multi-class categorization on social media datasets, leveraging TF-IDF, profanity filters, and hierarchical modeling, ranked 24th globally.",
    },
];

export const profile = {
  name: "Swetha Saseendran",
  roles: ["AI Engineer", "Agent Builder", "Full-Stack Engineer", "Cloud Builder"],
  tagline: "I build LLM agents and the platforms beneath them, from model to cloud to a polished interface.",
  about: "I thrive at the intersection of artificial intelligence and software engineering, architecting intelligent systems from the ground up. My journey spans the full development lifecycle, from LLM agents and evaluation pipelines to web and Android apps deployed on AWS. I care about reusable components, rigorous testing and building things that are robust, efficient and a pleasure to use.",
  email: "ssaseendran@umass.edu",
  emailPersonal: "swethasaseendran44@gmail.com",
  github: "https://github.com/swetha4444",
  linkedin: "https://www.linkedin.com/in/swetha-saseendran-794749194/",
  scholar: "https://scholar.google.com/citations?user=CmC9cIoAAAAJ",
  resume: process.env.PUBLIC_URL + "/resume/Swetha_Saseendran_Resume.pdf",
  photo: process.env.PUBLIC_URL + "/images/me.jpg",
};

export const skills = {
  Languages: ["Python", "TypeScript", "JavaScript", "Java", "Go", "Scala", "SQL", "Shell"],
  "AI / Agents": ["LangGraph", "LangChain", "MCP", "Anthropic SDK", "OpenAI APIs", "PyTorch", "Hugging Face", "LoRA", "GRPO", "GEPA"],
  "Frontend / Backend": ["React", "React Query", "Next.js", "Angular", "FastAPI", "Spring Boot", "REST", "GraphQL", "gRPC", "JWT"],
  Data: ["PostgreSQL", "Aurora", "Redis", "MongoDB", "Neo4j", "Elasticsearch", "BM25", "Spark", "Airflow"],
  "Cloud & DevOps": ["AWS ECS", "Lambda", "S3", "CloudWatch", "Docker", "Kubernetes", "Terraform", "Jenkins", "GitHub Actions"],
  "Security / Testing": ["MiniLM", "spaCy", "Prometheus", "JUnit", "Karate"],
};

export const stats = [
  { value: "10+", label: "forward deployments" },
  { value: "100k+", label: "users served" },
  { value: "40×", label: "faster data-lineage analysis" },
  { value: "92%+", label: "accuracy on clinical video VLMs" },
  { value: "60%", label: "lower client API latency" },
  { value: "14×", label: "faster private inference" },
];

export const education = [
  { school: "University of Massachusetts Amherst", degree: "MS Computer Science", when: "Expected Dec 2026", gpa: "3.95 / 4.0" },
  { school: "SSN College of Engineering, Anna University", degree: "BE Computer Science Engineering, First Class with Distinction", when: "May 2022", gpa: "3.98 / 4.0" },
];

export const awards = [
  "Citi A-Star Award (2022)",
  "Citi Developer GOLD (2023), SILVER (2024)",
  "ICG Hackathon Winner (2023)",
  "AWS Solutions Architect – Associate (In Progress)",
  "GSDC Certified Full Stack Data Scientist",
];
