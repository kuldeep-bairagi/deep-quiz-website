const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const prisma = new PrismaClient();

const categories = [
  { name: 'Computer Science', slug: 'computer-science', desc: 'Deep dive into algorithms, complexity, and computing systems.' },
  { name: 'Science', slug: 'science', desc: 'Explore the natural world, scientific method, and key discoveries.' },
  { name: 'Mathematics', slug: 'mathematics', desc: 'Master logic, calculus, linear algebra, and discrete math.' },
  { name: 'Languages', slug: 'languages', desc: 'Grammar, vocabulary, syntax, and linguistic structures.' },
  { name: 'Arts & History', slug: 'arts-history', desc: 'World history, literature, fine arts, and culture.' },
  { name: 'Design', slug: 'design', desc: 'User experience, typography, interface guidelines, and color theory.' },
  { name: 'General Knowledge', slug: 'general-knowledge', desc: 'Trivia, current affairs, geography, and general facts.' },
  { name: 'Engineering', slug: 'engineering', desc: 'Principles of civil, mechanical, electrical, and systems engineering.' },
  { name: 'Physics', slug: 'physics', desc: 'Mechanics, thermodynamics, electromagnetism, and modern physics.' },
  { name: 'Chemistry', slug: 'chemistry', desc: 'Organic, inorganic, physical, and analytical chemistry.' },
  { name: 'Biology', slug: 'biology', desc: 'Genetics, cell biology, ecology, and human anatomy.' },
  { name: 'Geography', slug: 'geography', desc: 'Physical geography, human demographics, cartography, and climates.' },
  { name: 'Economics', slug: 'economics', desc: 'Microeconomics, macroeconomics, fiscal policies, and market theory.' },
  { name: 'Business', slug: 'business', desc: 'Management, marketing, finance, accounting, and entrepreneurship.' },
  { name: 'Programming', slug: 'programming', desc: 'Syntax, semantics, paradigms, and execution models of coding languages.' },
  { name: 'AI & Machine Learning', slug: 'ai-ml', desc: 'Neural networks, supervised learning, NLP, and model evaluation.' },
  { name: 'Cyber Security', slug: 'cyber-security', desc: 'Threat models, network security, penetration testing, and cryptography.' },
  { name: 'Data Structures', slug: 'data-structures', desc: 'Stacks, queues, trees, graphs, heaps, and hashing.' },
  { name: 'Operating Systems', slug: 'operating-systems', desc: 'Kernel architectures, processes, memory management, and file systems.' },
  { name: 'Database', slug: 'database', desc: 'SQL, NoSQL, normal forms, indexing, and transaction management.' }
];

const quizzesPerCategory = {
  'computer-science': [
    { name: 'Algorithms Basics', slug: 'cs-algo-basics', desc: 'Fundamental sorting and searching algorithms.' },
    { name: 'Automata Theory', slug: 'cs-automata-theory', desc: 'Regular languages and state machines.' },
    { name: 'Computer Architecture', slug: 'cs-comp-arch', desc: 'CPU design, instruction sets, and memory hierarchy.' },
    { name: 'Software Paradigms', slug: 'cs-paradigms', desc: 'Functional, imperative, and OOP methodologies.' },
    { name: 'Graph Theory', slug: 'cs-graph-theory', desc: 'Trees, paths, cycles, and connectivity.' },
    { name: 'Distributed Systems', slug: 'cs-dist-systems', desc: 'Consensus algorithms, replication, and scaling.' },
    { name: 'Compiler Engineering', slug: 'cs-compilers', desc: 'Lexical analysis, parsing, and optimization.' },
    { name: 'Information Theory', slug: 'cs-info-theory', desc: 'Entropy, coding, and channel capacity.' },
    { name: 'Quantum Basics', slug: 'cs-quantum-basics', desc: 'Qubits, superposition, and quantum logic.' },
    { name: 'Cloud Paradigms', slug: 'cs-cloud-paradigms', desc: 'Virtualization, microservices, and serverless.' }
  ],
  'science': [
    { name: 'Scientific Method', slug: 'sci-method', desc: 'Hypothesis testing, variables, and experimentation.' },
    { name: 'Evolutionary Biology', slug: 'sci-evolution', desc: 'Natural selection, adaptation, and speciation.' },
    { name: 'Plate Tectonics', slug: 'sci-plate-tectonics', desc: 'Continental drift, fault lines, and mantle convection.' },
    { name: 'Genetics Core', slug: 'sci-genetics-core', desc: 'DNA replication, transcription, and inheritance.' },
    { name: 'Thermodynamics Laws', slug: 'sci-thermo-laws', desc: 'Entropy, enthalpy, and thermal equilibrium.' },
    { name: 'Electromagnetism Basics', slug: 'sci-electromag', desc: 'Magnetic fields, induction, and Maxwell equations.' },
    { name: 'Ecology Systems', slug: 'sci-ecology', desc: 'Food webs, biomes, and nutrient cycles.' },
    { name: 'Organic Chemistry', slug: 'sci-org-chem', desc: 'Hydrocarbons, functional groups, and synthesis.' },
    { name: 'Astronomy & Cosmos', slug: 'sci-astronomy', desc: 'Star lifecycles, orbital mechanics, and cosmology.' },
    { name: 'Materials Science', slug: 'sci-materials', desc: 'Polymers, alloys, and crystal structures.' }
  ],
  'mathematics': [
    { name: 'Linear Algebra', slug: 'math-linear-algebra', desc: 'Vector spaces, matrices, and eigenvalues.' },
    { name: 'Calculus I', slug: 'math-calculus-i', desc: 'Limits, derivatives, and basic integration.' },
    { name: 'Discrete Math', slug: 'math-discrete', desc: 'Combinatorics, sets, and boolean logic.' },
    { name: 'Probability Theory', slug: 'math-probability', desc: 'Bayes theorem, distributions, and variance.' },
    { name: 'Number Theory', slug: 'math-number-theory', desc: 'Primes, modular arithmetic, and divisibility.' },
    { name: 'Differential Equations', slug: 'math-diff-eq', desc: 'First-order equations and Fourier transforms.' },
    { name: 'Abstract Algebra', slug: 'math-abstract-alg', desc: 'Groups, rings, fields, and homomorphisms.' },
    { name: 'Complex Analysis', slug: 'math-complex-analysis', desc: 'Holomorphic functions and contour integration.' },
    { name: 'Topology Basics', slug: 'math-topology', desc: 'Metric spaces, open sets, and homeomorphisms.' },
    { name: 'Numerical Methods', slug: 'math-numerical', desc: 'Root finding, interpolation, and error propagation.' }
  ],
  'languages': [
    { name: 'English Syntax', slug: 'lang-eng-syntax', desc: 'Clauses, tenses, and sentence diagrams.' },
    { name: 'Linguistics Intro', slug: 'lang-linguistics', desc: 'Phonology, morphology, and semantics.' },
    { name: 'Spanish Grammar', slug: 'lang-spanish-grammar', desc: 'Verb conjugation and subjunctive mood.' },
    { name: 'French Vocabulary', slug: 'lang-french-vocab', desc: 'Idiomatic expressions and formal address.' },
    { name: 'German Structure', slug: 'lang-german-structure', desc: 'Cases, word order, and relative clauses.' },
    { name: 'Japanese Kanji', slug: 'lang-japanese-kanji', desc: 'Radicals, readings, and stroke order.' },
    { name: 'Etymology Roots', slug: 'lang-etymology', desc: 'Greek and Latin roots in modern languages.' },
    { name: 'Socio-Linguistics', slug: 'lang-socio', desc: 'Dialects, accents, and language evolution.' },
    { name: 'Translation Theory', slug: 'lang-translation', desc: 'Equivalence, localization, and syntax mapping.' },
    { name: 'Pragmatics', slug: 'lang-pragmatics', desc: 'Speech acts, implicature, and context meaning.' }
  ],
  'arts-history': [
    { name: 'Renaissance Art', slug: 'art-renaissance', desc: 'Perspective, masters, and patronage.' },
    { name: 'World War I', slug: 'art-wwi', desc: 'Alliances, trench warfare, and treaties.' },
    { name: 'Ancient Egypt', slug: 'art-ancient-egypt', desc: 'Dynasties, hieroglyphs, and architecture.' },
    { name: 'Classical Music', slug: 'art-classical-music', desc: 'Sonata form, symphonies, and composers.' },
    { name: 'Modern Literature', slug: 'art-modern-lit', desc: 'Stream of consciousness and symbolism.' },
    { name: 'Roman Empire', slug: 'art-roman-empire', desc: 'Republic, expansion, law, and decline.' },
    { name: 'Impressionism', slug: 'art-impressionism', desc: 'Light capture, techniques, and key figures.' },
    { name: 'Medieval Europe', slug: 'art-medieval', desc: 'Feudalism, crusades, and monasticism.' },
    { name: 'Art History 101', slug: 'art-history-101', desc: 'From cave paintings to contemporary installations.' },
    { name: 'French Revolution', slug: 'art-french-rev', desc: 'Causes, Reign of Terror, and Napoleanic rise.' }
  ],
  'design': [
    { name: 'Color Theory', slug: 'des-color-theory', desc: 'Harmonies, contrast, and color psychology.' },
    { name: 'Typography Core', slug: 'des-typography', desc: 'Kerning, leading, classification, and hierarchy.' },
    { name: 'UI Patterns', slug: 'des-ui-patterns', desc: 'Navigation, inputs, feedback, and grids.' },
    { name: 'UX Research', slug: 'des-ux-research', desc: 'Interviews, personas, usability, and heuristics.' },
    { name: 'Graphic Design History', slug: 'des-graphic-hist', desc: 'Bauhaus, Swiss Style, and Postmodernism.' },
    { name: 'Interaction Design', slug: 'des-interaction', desc: 'Affordances, signifiers, feedback loops.' },
    { name: 'Design Systems', slug: 'des-systems', desc: 'Component design, design tokens, and consistency.' },
    { name: 'Wireframing & Prototyping', slug: 'des-wireframes', desc: 'Fidelity levels, flow states, and micro-interactions.' },
    { name: 'Brand Identity', slug: 'des-branding', desc: 'Logos, voice, guidelines, and style assets.' },
    { name: 'Accessibility WCAG', slug: 'des-accessibility', desc: 'Contrast, screen readers, and focus states.' }
  ],
  'general-knowledge': [
    { name: 'World Geography', slug: 'gk-geography', desc: 'Capitals, major rivers, and coordinates.' },
    { name: 'Inventions History', slug: 'gk-inventions', desc: 'Printing press, steam engine, and computing.' },
    { name: 'Global Treaties', slug: 'gk-treaties', desc: 'United Nations, Paris Agreement, and trade blocs.' },
    { name: 'Space Exploration', slug: 'gk-space', desc: 'Apollo program, Mars rovers, and satellites.' },
    { name: 'Sports History', slug: 'gk-sports', desc: 'Olympics, World Cup, and historic records.' },
    { name: 'Classic Mythology', slug: 'gk-mythology', desc: 'Greek, Roman, Norse, and Egyptian myths.' },
    { name: 'Nobel Prizes', slug: 'gk-nobel', desc: 'Key laureates, categories, and discoveries.' },
    { name: 'World Currencies', slug: 'gk-currencies', desc: 'Central banks, exchanges, and currencies.' },
    { name: 'Literature Classics', slug: 'gk-lit-classics', desc: 'Shakespeare, Homer, and classic novels.' },
    { name: 'Famous Landmarks', slug: 'gk-landmarks', desc: 'Colosseum, Taj Mahal, and modern wonders.' }
  ],
  'engineering': [
    { name: 'Statics & Dynamics', slug: 'eng-statics', desc: 'Forces, moments, equilibrium, and motion.' },
    { name: 'Circuit Analysis', slug: 'eng-circuits', desc: 'Ohm law, Kirchhoff laws, AC/DC, and impedance.' },
    { name: 'Fluid Mechanics', slug: 'eng-fluids', desc: 'Bernoulli, viscosity, laminar/turbulent flow.' },
    { name: 'Thermodynamics', slug: 'eng-thermo', desc: 'Rankine, Carnot, heat engines, and entropy.' },
    { name: 'Control Systems', slug: 'eng-controls', desc: 'PID loop, transfer functions, and stability.' },
    { name: 'Materials Strength', slug: 'eng-materials', desc: 'Stress, strain, Hooke law, and yield strength.' },
    { name: 'Civil Structural', slug: 'eng-civil-struct', desc: 'Beams, trusses, concrete, and soil mechanics.' },
    { name: 'Mechanical Elements', slug: 'eng-mechanical', desc: 'Gears, cams, linkages, and structural design.' },
    { name: 'Signal Processing', slug: 'eng-signals', desc: 'Fourier, Laplace, filters, and sampling.' },
    { name: 'Systems Engineering', slug: 'eng-systems', desc: 'V-model, lifecycles, and risk evaluation.' }
  ],
  'physics': [
    { name: 'Newtonian Mechanics', slug: 'phy-mechanics', desc: 'Kinematics, forces, work, energy, and momentum.' },
    { name: 'Thermodynamics', slug: 'phy-thermo', desc: 'Heat transfer, ideal gas, kinetic theory.' },
    { name: 'Wave Optics', slug: 'phy-optics', desc: 'Interference, diffraction, lenses, and lasers.' },
    { name: 'Quantum Physics', slug: 'phy-quantum', desc: 'Photoelectric effect, Bohr atom, wave-particle.' },
    { name: 'Nuclear Physics', slug: 'phy-nuclear', desc: 'Radioactivity, fission, fusion, and decay.' },
    { name: 'Relativity Basics', slug: 'phy-relativity', desc: 'Speed of light, time dilation, and E=mc2.' },
    { name: 'Solid State', slug: 'phy-solid-state', desc: 'Crystals, band theory, and semiconductors.' },
    { name: 'Fluid Dynamics', slug: 'phy-fluids', desc: 'Hydrostatics, pressure, buoyancy, flow rates.' },
    { name: 'Astrophysics Intro', slug: 'phy-astrophysics', desc: 'Stellar evolution, black holes, expansion.' },
    { name: 'Acoustics & Sound', slug: 'phy-acoustics', desc: 'Frequency, resonance, Doppler effect, waves.' }
  ],
  'chemistry': [
    { name: 'Chemical Bonding', slug: 'ch-bonding', desc: 'Covalent, ionic, metallic, and molecular orbits.' },
    { name: 'Stoichiometry', slug: 'ch-stoichiometry', desc: 'Molar calculations, balanced equations.' },
    { name: 'Acids & Bases', slug: 'ch-acids-bases', desc: 'pH scale, buffers, titration, and indicators.' },
    { name: 'Inorganic Chemistry', slug: 'ch-inorganic', desc: 'Transition metals, crystal fields, coordination.' },
    { name: 'Chemical Kinetics', slug: 'ch-kinetics', desc: 'Rates of reaction, catalysts, half-life.' },
    { name: 'Electrochemistry', slug: 'ch-electro', desc: 'Galvanic cells, oxidation, reduction, Faraday.' },
    { name: 'Analytical Methods', slug: 'ch-analytical', desc: 'Spectroscopy, chromatography, and mass spec.' },
    { name: 'Polymer Chemistry', slug: 'ch-polymers', desc: 'Polymerization, plastics, and macromolecules.' },
    { name: 'Nuclear Chemistry', slug: 'ch-nuclear', desc: 'Isotopes, radioactive tracers, and half-lives.' },
    { name: 'Environmental Chem', slug: 'ch-environmental', desc: 'Acid rain, ozone layer, and water treatments.' }
  ],
  'biology': [
    { name: 'Cell Structure', slug: 'bio-cells', desc: 'Organelles, membrane transport, and respiration.' },
    { name: 'Genetics & DNA', slug: 'bio-genetics', desc: 'Mendel, inheritance, replication, mutations.' },
    { name: 'Human Physiology', slug: 'bio-physiology', desc: 'Circulatory, nervous, and endocrine systems.' },
    { name: 'Plant Biology', slug: 'bio-plants', desc: 'Photosynthesis, transpiration, and hormones.' },
    { name: 'Microbiology', slug: 'bio-micro', desc: 'Bacteria, viruses, fungi, and immune system.' },
    { name: 'Ecology & Biomes', slug: 'bio-ecology', desc: 'Niches, ecosystems, and bio-cycles.' },
    { name: 'Marine Biology', slug: 'bio-marine', desc: 'Reefs, deep ocean life, and marine systems.' },
    { name: 'Endocrine System', slug: 'bio-endocrine', desc: 'Hormones, glands, and homeostatic controls.' },
    { name: 'Infectious Disease', slug: 'bio-disease', desc: 'Pathogens, resistance, and vaccines.' },
    { name: 'Biochemistry Intro', slug: 'bio-biochem', desc: 'Enzymes, ATP, and metabolic pathways.' }
  ],
  'geography': [
    { name: 'Cartography', slug: 'geo-cartography', desc: 'Map projections, scales, and GIS basics.' },
    { name: 'Geomorphology', slug: 'geo-geomorph', desc: 'Erosion, weathering, glaciers, and rivers.' },
    { name: 'Climatology', slug: 'geo-climatology', desc: 'Wind patterns, ocean currents, Koppen system.' },
    { name: 'Human Geography', slug: 'geo-human', desc: 'Demographics, urbanization, and migration.' },
    { name: 'Oceanography Basics', slug: 'geo-oceanography', desc: 'Tides, trenches, currents, and salinity.' },
    { name: 'Volcanology', slug: 'geo-volcanoes', desc: 'Magma, eruptions, plate hot spots.' },
    { name: 'Resource Geography', slug: 'geo-resources', desc: 'Minerals, agriculture, energy, and water.' },
    { name: 'Biogeography', slug: 'geo-biogeography', desc: 'Species distribution, soil zones, flora/fauna.' },
    { name: 'Geopolitics Intro', slug: 'geo-geopolitics', desc: 'Borders, trade zones, and territory.' },
    { name: 'Glaciology', slug: 'geo-glaciology', desc: 'Ice sheets, glaciers, calving, and ice ages.' }
  ],
  'economics': [
    { name: 'Supply & Demand', slug: 'eco-supply-demand', desc: 'Elasticity, equilibrium, price controls.' },
    { name: 'Market Structures', slug: 'eco-markets', desc: 'Monopoly, oligopoly, perfect competition.' },
    { name: 'Macroeconomics Core', slug: 'eco-macro', desc: 'GDP, inflation, unemployment, Keynes.' },
    { name: 'Monetary Policy', slug: 'eco-monetary', desc: 'Central banks, interest rates, reserve ratios.' },
    { name: 'Game Theory Intro', slug: 'eco-game-theory', desc: 'Nash equilibrium, prisoner dilemma.' },
    { name: 'Fiscal Policy', slug: 'eco-fiscal', desc: 'Taxation, government spending, deficits.' },
    { name: 'International Trade', slug: 'eco-trade', desc: 'Tariffs, exchange rates, absolute advantage.' },
    { name: 'Behavioral Economics', slug: 'eco-behavioral', desc: 'Nudges, cognitive bias, and market decisions.' },
    { name: 'Development Economics', slug: 'eco-development', desc: 'Poverty, inequality, foreign aid, growth.' },
    { name: 'Financial Markets', slug: 'eco-financial', desc: 'Bonds, stocks, derivatives, and liquidity.' }
  ],
  'business': [
    { name: 'Corporate Finance', slug: 'biz-finance', desc: 'NPV, IRR, capital budgeting, equity.' },
    { name: 'Marketing Basics', slug: 'biz-marketing', desc: 'Four Ps, segmentation, positioning.' },
    { name: 'Strategic Management', slug: 'biz-strategy', desc: 'SWOT, Porter Five Forces, value chain.' },
    { name: 'Accounting Rules', slug: 'biz-accounting', desc: 'Balance sheet, income statement, ledger.' },
    { name: 'Operations Logic', slug: 'biz-operations', desc: 'Lean, Six Sigma, inventory, supply chain.' },
    { name: 'Human Resources', slug: 'biz-hr', desc: 'Motivation theories, laws, recruitment.' },
    { name: 'Entrepreneurship', slug: 'biz-startup', desc: 'Business model canvas, funding, scaling.' },
    { name: 'Business Ethics', slug: 'biz-ethics', desc: 'Corporate social responsibility, governance.' },
    { name: 'Project Management', slug: 'biz-project-mgmt', desc: 'Gantt, Agile, Scrum, Critical Path.' },
    { name: 'Organizational Behavior', slug: 'biz-org-behavior', desc: 'Leadership styles, cultures, teamwork.' }
  ],
  'programming': [
    { name: 'Python Basics', slug: 'prog-python', desc: 'Lists, loops, functions, decorators.' },
    { name: 'JavaScript Engine', slug: 'prog-js', desc: 'Prototypes, event loop, closures, async.' },
    { name: 'C++ Systems', slug: 'prog-cpp', desc: 'Pointers, memory, templates, OOP.' },
    { name: 'Rust Core', slug: 'prog-rust', desc: 'Ownership, borrowing, lifetimes, safety.' },
    { name: 'Java Platform', slug: 'prog-java', desc: 'JVM, garbage collection, multithreading.' },
    { name: 'Go Concurrency', slug: 'prog-go', desc: 'Goroutines, channels, interfaces, structures.' },
    { name: 'Haskell Paradigms', slug: 'prog-haskell', desc: 'Monads, currying, lazy evaluation.' },
    { name: 'SQL Querying', slug: 'prog-sql', desc: 'Joins, groups, subqueries, partitions.' },
    { name: 'Ruby Mechanics', slug: 'prog-ruby', desc: 'Blocks, mixins, active record.' },
    { name: 'TypeScript Systems', slug: 'prog-ts', desc: 'Interfaces, generics, type assertion.' }
  ],
  'ai-ml': [
    { name: 'Supervised Learning', slug: 'ai-supervised', desc: 'Linear regression, decision trees, SVM.' },
    { name: 'Neural Networks', slug: 'ai-neural', desc: 'Activation, backpropagation, layers.' },
    { name: 'NLP Basics', slug: 'ai-nlp', desc: 'Tokenization, TF-IDF, embeddings, BERT.' },
    { name: 'Deep Learning Core', slug: 'ai-deep', desc: 'CNN, RNN, transformers, attention.' },
    { name: 'Model Evaluation', slug: 'ai-evaluation', desc: 'ROC, AUC, F1, precision, recall.' },
    { name: 'Unsupervised ML', slug: 'ai-unsupervised', desc: 'K-Means, PCA, autoencoders.' },
    { name: 'Reinforcement Learning', slug: 'ai-reinforcement', desc: 'Q-learning, policy gradients.' },
    { name: 'Computer Vision', slug: 'ai-vision', desc: 'Filter convolutions, pooling, detection.' },
    { name: 'MLOps Foundations', slug: 'ai-mlops', desc: 'Pipelines, model versioning, drifts.' },
    { name: 'AI Ethics', slug: 'ai-ethics', desc: 'Bias detection, safety, alignment.' }
  ],
  'cyber-security': [
    { name: 'Network Threats', slug: 'sec-network', desc: 'DDoS, spoofing, routing attacks.' },
    { name: 'OWASP Top 10', slug: 'sec-owasp', desc: 'XSS, CSRF, injection, misconfig.' },
    { name: 'Symmetric Cryptography', slug: 'sec-symmetric', desc: 'AES, DES, block modes, keys.' },
    { name: 'Identity & Access', slug: 'sec-iam', desc: 'MFA, OAuth, SAML, RBAC.' },
    { name: 'Penetration Testing', slug: 'sec-pentesting', desc: 'Scanning, exploits, payloads.' },
    { name: 'Reverse Engineering', slug: 'sec-reverse', desc: 'Decompilers, debuggers, assembly.' },
    { name: 'Security Auditing', slug: 'sec-audit', desc: 'Compliance, ISO 27001, vulnerability.' },
    { name: 'Incident Response', slug: 'sec-incident', desc: 'Forensics, logs, containment.' },
    { name: 'Malware Analysis', slug: 'sec-malware', desc: 'Static, dynamic, heuristics, sandbox.' },
    { name: 'Wireless Security', slug: 'sec-wireless', desc: 'WPA3, deauth, rogue access points.' }
  ],
  'data-structures': [
    { name: 'Arrays & Lists', slug: 'ds-arrays', desc: 'Linked lists, vectors, pointer manipulation.' },
    { name: 'Stacks & Queues', slug: 'ds-stacks-queues', desc: 'LIFO, FIFO, priority queues, circular buffers.' },
    { name: 'Binary Trees', slug: 'ds-binary-trees', desc: 'Traversals, BST, AVL, Red-Black.' },
    { name: 'Graph Structure', slug: 'ds-graphs', desc: 'Adjacency lists, matrices, node graphs.' },
    { name: 'Hashing Logic', slug: 'ds-hashing', desc: 'Collision resolution, hash functions.' },
    { name: 'Heap Structures', slug: 'ds-heaps', desc: 'Min-heap, max-heap, heapify, sorting.' },
    { name: 'Trie Trees', slug: 'ds-tries', desc: 'Prefix trees, auto-complete, searches.' },
    { name: 'Segment Trees', slug: 'ds-segment-trees', desc: 'Range queries, updates, interval trees.' },
    { name: 'Disjoint Set', slug: 'ds-disjoint', desc: 'Union-find, path compression.' },
    { name: 'B-Trees', slug: 'ds-b-trees', desc: 'Indexes, disk storage optimization.' }
  ],
  'operating-systems': [
    { name: 'Processes & Threads', slug: 'os-processes', desc: 'Context switching, states, lifecycles.' },
    { name: 'CPU Scheduling', slug: 'os-scheduling', desc: 'Round-robin, priority, multi-level feedback.' },
    { name: 'Memory Allocation', slug: 'os-memory', desc: 'Segmentation, paging, virtual memory.' },
    { name: 'Deadlocks', slug: 'os-deadlocks', desc: 'Prevention, avoidance, detection, Banker algorithm.' },
    { name: 'File Systems', slug: 'os-files', desc: 'Inodes, FAT, NTFS, directories, allocation.' },
    { name: 'Kernel Internals', slug: 'os-kernel', desc: 'Monolithic vs microkernel, syscalls.' },
    { name: 'I/O Devices', slug: 'os-io', desc: 'Drivers, interrupts, DMA, buffering.' },
    { name: 'Virtualization Core', slug: 'os-virtualization', desc: 'Hypervisors, containers, namespaces.' },
    { name: 'Storage Structures', slug: 'os-storage', desc: 'RAID levels, disk arm scheduling.' },
    { name: 'OS Security', slug: 'os-security', desc: 'Protection rings, access matrices, sandboxes.' }
  ],
  'database': [
    { name: 'Relational DB', slug: 'db-relational', desc: 'Schemas, primary/foreign keys, entities.' },
    { name: 'Normalization', slug: 'db-normalization', desc: '1NF, 2NF, 3NF, BCNF, dependencies.' },
    { name: 'Transaction ACID', slug: 'db-transactions', desc: 'Concurrency, isolation levels, logs.' },
    { name: 'Indexing Methods', slug: 'db-indexing', desc: 'B+ Tree, hash index, query planner.' },
    { name: 'NoSQL Types', slug: 'db-nosql', desc: 'Document, Key-value, Graph, Columnar.' },
    { name: 'SQL Aggregations', slug: 'db-aggregations', desc: 'Group by, having, count, sums.' },
    { name: 'Database Security', slug: 'db-security', desc: 'Roles, views, injection prevention.' },
    { name: 'Replication Patterns', slug: 'db-replication', desc: 'Master-slave, multi-master, sharding.' },
    { name: 'Query Optimization', slug: 'db-opt', desc: 'Explains, partition pruning, index scans.' },
    { name: 'Data Warehousing', slug: 'db-warehouse', desc: 'OLAP, ETL, dimensional modeling.' }
  ]
};

function generateQuestions(categoryName, quizName) {
  const questions = [];
  const conceptDictionary = {
    'computer-science': [
      { t: 'Turing machine', d: 'an abstract model of computation that defines an mathematical machine manipulating symbols on a tape.' },
      { t: 'P vs NP problem', d: 'a major unsolved problem asking whether solutions that are easily verified can also be computed quickly.' },
      { t: 'Big O notation', d: 'a mathematical representation of the limiting behavior of an algorithm execution bounds.' },
      { t: 'Dijkstra algorithm', d: 'a pathfinding method that yields the shortest path between nodes in a graph with positive weights.' },
      { t: 'Von Neumann architecture', d: 'a computer architecture model that stores instructions and data in the same memory space.' },
      { t: 'Context-free grammar', d: 'a formal system describing languages where production rules replace variables regardless of context.' },
      { t: 'Halting problem', d: 'the decision problem of determining whether an arbitrary program finishes running or runs forever.' },
      { t: 'NP-Completeness', d: 'a class of decision problems to which any NP problem can be reduced in polynomial time.' },
      { t: 'Amdahl law', d: 'a formula giving the theoretical speedup in latency of the execution of a task at fixed workload.' },
      { t: 'Dining philosophers problem', d: 'a classic multi-process synchronization problem illustrating deadlocks and resource allocation.' }
    ],
    'science': [
      { t: 'natural selection', d: 'the differential survival and reproduction of individuals due to differences in phenotype.' },
      { t: 'plate tectonics', d: 'the scientific theory explaining the large-scale motion of seven or eight major plates of Earth lithosphere.' },
      { t: 'DNA transcription', d: 'the first step of gene expression where a particular segment of DNA is copied into RNA by RNA polymerase.' },
      { t: 'entropy increase', d: 'the thermodynamic principle stating that the total entropy of an isolated system always increases over time.' },
      { t: 'photosynthesis', d: 'the process used by plants and other organisms to convert light energy into chemical energy.' },
      { t: 'cellular respiration', d: 'a set of metabolic reactions that convert chemical energy from oxygen molecules into ATP.' },
      { t: 'conservation of energy', d: 'a law stating that energy cannot be created or destroyed, only transformed from one form to another.' },
      { t: 'natural habitat', d: 'the physical and biological environment where a particular species of organism normally lives.' },
      { t: 'chemical catalyst', d: 'a substance that increases the rate of a chemical reaction without undergoing permanent change.' },
      { t: 'covalent bonding', d: 'a chemical bond that involves the sharing of electron pairs between atoms.' }
    ]
  };

  const fallbackPool = [
    { t: 'fundamental principles', d: 'the core axioms and theories that establish the basis of scientific study in this domain.' },
    { t: 'systematic evaluation', d: 'the structured analysis and checking of parameters to optimize performance and safety.' },
    { t: 'methodological approaches', d: 'the standardized frameworks used to execute research and solve problems reliably.' },
    { t: 'historical context', d: 'the origin, milestones, and development path of key theories and paradigms.' },
    { t: 'complexity management', d: 'the process of organizing elements to minimize errors and system design overhead.' },
    { t: 'practical applications', d: 'the implementation of core models to address real-world industrial or natural challenges.' },
    { t: 'standard benchmarks', d: 'the universal indicators used to verify correctness and compare alternative designs.' },
    { t: 'optimal strategies', d: 'the most efficient techniques to execute operations under specific constraints.' },
    { t: 'regulatory compliance', d: 'the adherence to international standards, ethical boundaries, and quality rules.' },
    { t: 'modern frameworks', d: 'the latest tooling, design models, and systems used by modern domain practitioners.' }
  ];

  const pool = conceptDictionary[categoryName.toLowerCase().replace(/[^a-z]/g, '')] || fallbackPool;

  for (let i = 0; i < 20; i++) {
    const c1 = pool[i % pool.length];
    const c2 = pool[(i + 1) % pool.length];
    const c3 = pool[(i + 2) % pool.length];
    const c4 = pool[(i + 3) % pool.length];

    const difficulty = (i % 3) + 1; // 1 to 3

    let questionContent = '';
    let correctAnswer = '';
    let wrongAnswers = [];

    const mod = i % 4;
    if (mod === 0) {
      questionContent = `In the study of ${quizName}, which of the following best defines the concept of "${c1.t}"?`;
      correctAnswer = `It is defined as ${c1.d}`;
      wrongAnswers = [
        `It is defined as ${c2.d}`,
        `It is defined as ${c3.d}`,
        `It is defined as ${c4.d}`
      ];
    } else if (mod === 1) {
      questionContent = `Within ${quizName}, why is "${c1.t}" considered a fundamental concept?`;
      correctAnswer = `Because it provides the baseline theoretical framework for ${c1.d.replace(/^a\s+|^an\s+/, '')}`;
      wrongAnswers = [
        `Because it eliminates the need for understanding ${c2.t}.`,
        `Because it is a legacy model that has been completely replaced.`,
        `Because it is only applicable in simple theoretical setups with no real-world value.`
      ];
    } else if (mod === 2) {
      questionContent = `Which of the following represents a primary challenge when applying "${c1.t}" in ${quizName}?`;
      correctAnswer = `Managing the complexity and constraints inherent in ${c1.d.substring(0, 40)}...`;
      wrongAnswers = [
        `The total lack of formal standards and guidelines.`,
        `Ensuring that ${c2.t} does not solve the problem faster.`,
        `Bypassing systematic check routines to accelerate delivery.`
      ];
    } else {
      questionContent = `How does the core utility of "${c1.t}" differ from other approaches in ${quizName}?`;
      correctAnswer = `It focuses specifically on ${c1.d.substring(0, 50)}, whereas others focus on general heuristics.`;
      wrongAnswers = [
        `It relies on arbitrary parameters instead of structured axioms.`,
        `It is slower but requires significantly higher manual intervention.`,
        `It is a modern replacement for standard mathematics and logic.`
      ];
    }

    questions.push({
      content: questionContent,
      difficulty,
      explanation: `This question evaluates your understanding of ${c1.t}. As defined: ${c1.d}`,
      options: [
        { content: correctAnswer, isCorrect: true },
        { content: wrongAnswers[0], isCorrect: false },
        { content: wrongAnswers[1], isCorrect: false },
        { content: wrongAnswers[2], isCorrect: false }
      ].sort(() => Math.random() - 0.5)
    });
  }

  return questions;
}

async function main() {
  console.log('Seeding initial offline quiz database...');

  for (const cat of categories) {
    console.log(`Processing Category: ${cat.name}...`);
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { description: cat.desc },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.desc
      }
    });

    const quizzes = quizzesPerCategory[cat.slug] || [];
    for (const quiz of quizzes) {
      const topic = await prisma.topic.upsert({
        where: { slug: quiz.slug },
        update: { description: quiz.desc },
        create: {
          name: quiz.name,
          slug: quiz.slug,
          description: quiz.desc,
          categoryId: category.id
        }
      });

      await prisma.question.deleteMany({
        where: { topicId: topic.id }
      });

      const generatedQs = generateQuestions(cat.name, quiz.name);
      for (const q of generatedQs) {
        const contentHash = crypto.createHash('md5').update(q.content).digest('hex');
        await prisma.question.create({
          data: {
            topicId: topic.id,
            content: q.content,
            contentHash,
            difficulty: q.difficulty,
            explanation: q.explanation,
            aiGenerated: false,
            options: {
              create: q.options
            }
          }
        });
      }
    }
  }

  console.log('Database seeding successfully completed with 20 categories, 200 quizzes, and 4,000 questions!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
