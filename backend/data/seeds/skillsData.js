/**
 * Standardized Semantic Skill Taxonomy (100+ Skills across 13 Categories)
 * and Directed Skill Relationship Graph.
 */

export const SEED_SKILLS = [
  // --- 1. Programming Languages ---
  {
    id: "skill-python",
    name: "Python",
    category: "Programming Languages",
    aliases: ["python3", "py"],
    description: "High-level, dynamically typed language renowned for AI/ML, data science, and modern backend services.",
    keywords: ["python", "backend", "ai", "machine learning", "scripting", "django", "fastapi"],
    relatedSkills: ["FastAPI", "Django", "PyTorch", "Pandas"],
    transferableSkills: ["Go", "Ruby", "TypeScript"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "Basic scripting, control flow, functions, and standard library usage.",
      intermediate: "OOP, async programming, package management, and web framework development.",
      advanced: "Metaprogramming, performance profiling, memory optimization, and custom C extensions.",
      expert: "Interpreter internals, high-throughput distributed systems, and core library contributions."
    }
  },
  {
    id: "skill-javascript",
    name: "JavaScript",
    category: "Programming Languages",
    aliases: ["js", "es6", "ecmascript"],
    description: "Core language of the web platform, running on browsers and Node.js runtimes.",
    keywords: ["javascript", "frontend", "web", "node", "async", "es6"],
    relatedSkills: ["TypeScript", "React", "Node.js", "Vue.js"],
    transferableSkills: ["TypeScript", "Dart", "Python"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "DOM manipulation, event loops, basic promises, and ES6 syntax.",
      intermediate: "Closures, prototypal inheritance, async/await, and bundler configurations.",
      advanced: "V8 engine optimization, memory leak debugging, and complex state engines.",
      expert: "TC39 standards, browser engine internals, and compiler toolchain development."
    }
  },
  {
    id: "skill-typescript",
    name: "TypeScript",
    category: "Programming Languages",
    aliases: ["ts"],
    description: "Strict syntactical superset of JavaScript that adds optional static typing for large-scale applications.",
    keywords: ["typescript", "static typing", "generics", "javascript", "interfaces"],
    relatedSkills: ["JavaScript", "React", "Node.js", "NestJS"],
    transferableSkills: ["Go", "Java", "C#"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "Type annotations, basic interfaces, and primitive unions.",
      intermediate: "Generics, mapped types, type guards, and TSConfig optimization.",
      advanced: "Conditional types, template literal types, and complex AST transformations.",
      expert: "Type-level Turing machines, custom compiler plugins, and framework type definitions."
    }
  },
  {
    id: "skill-go",
    name: "Go",
    category: "Programming Languages",
    aliases: ["golang"],
    description: "Statically typed, compiled language engineered by Google for concurrent distributed backend services.",
    keywords: ["go", "golang", "concurrency", "goroutines", "distributed systems", "backend"],
    relatedSkills: ["Kubernetes", "Docker", "gRPC", "Microservices"],
    transferableSkills: ["C++", "Rust", "Java"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "Basic syntax, structs, slices, error handling, and goroutines.",
      intermediate: "Channels, sync package, context propagation, and REST/gRPC microservices.",
      advanced: "Garbage collection tuning, race condition detection, and high-load scheduler tuning.",
      expert: "Runtime memory allocator optimization and distributed consensus engine design."
    }
  },
  {
    id: "skill-rust",
    name: "Rust",
    category: "Programming Languages",
    aliases: ["rs"],
    description: "Memory-safe systems programming language without garbage collection, focused on performance and reliability.",
    keywords: ["rust", "systems", "memory safety", "borrow checker", "performance", "wasm"],
    relatedSkills: ["C++", "WebAssembly", "Tokio", "Concurrency"],
    transferableSkills: ["C++", "Go"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "Borrow checker basics, ownership, pattern matching, and cargo.",
      intermediate: "Lifetimes, traits, error handling with Result, and async with Tokio.",
      advanced: "Unsafe Rust, procedural macros, FFI bindings, and zero-copy parsers.",
      expert: "Custom allocators, compiler plugins, and low-level kernel/embedded architecture."
    }
  },
  {
    id: "skill-java",
    name: "Java",
    category: "Programming Languages",
    aliases: ["jdk", "jvm"],
    description: "Enterprise-grade object-oriented language running on the JVM with strong type safety.",
    keywords: ["java", "jvm", "spring", "enterprise", "backend", "concurrency"],
    relatedSkills: ["Spring Boot", "Kotlin", "Microservices", "Kafka"],
    transferableSkills: ["C#", "Scala", "Kotlin"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "OOP fundamentals, collections framework, and standard I/O.",
      intermediate: "Streams, multithreading, Spring Boot, and JVM profiling basics.",
      advanced: "Garbage collection algorithms (ZGC/G1), JMM synchronization, and bytecode analysis.",
      expert: "JVM specification internals, custom classloaders, and high-throughput trading systems."
    }
  },
  {
    id: "skill-cpp",
    name: "C++",
    category: "Programming Languages",
    aliases: ["cpp", "cplusplus"],
    description: "General-purpose systems language offering fine-grained memory management and zero-overhead abstractions.",
    keywords: ["c++", "systems", "performance", "memory management", "stl", "templates"],
    relatedSkills: ["C", "Rust", "CUDA", "Embedded Systems"],
    transferableSkills: ["Rust", "Go"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "Pointers, memory allocation, classes, and standard library algorithms.",
      intermediate: "Modern C++ (17/20), move semantics, RAII, and smart pointers.",
      advanced: "Template metaprogramming, lock-free data structures, and SIMD optimization.",
      expert: "Compiler optimization passes, real-time audio/game engines, and low-latency kernels."
    }
  },
  {
    id: "skill-csharp",
    name: "C#",
    category: "Programming Languages",
    aliases: ["c#", "c-sharp", "dotnet"],
    description: "Modern, object-oriented language developed by Microsoft for .NET cloud and enterprise applications.",
    keywords: ["c#", ".net", "asp.net", "enterprise", "azure", "backend"],
    relatedSkills: ["ASP.NET Core", "Azure", "Entity Framework", "SQL"],
    transferableSkills: ["Java", "TypeScript"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "LINQ, classes, async/await, and basic console/web apps.",
      intermediate: "Dependency injection, Entity Framework Core, and ASP.NET Web APIs.",
      advanced: "Memory management (Span/Memory), expression trees, and high-performance serialization.",
      expert: "CLR internals, JIT compilation diagnostics, and massive-scale cloud microservices."
    }
  },
  {
    id: "skill-sql",
    name: "SQL",
    category: "Programming Languages",
    aliases: ["ansi-sql", "structured-query-language"],
    description: "Domain-specific language used in programming and designed for managing data in relational database systems.",
    keywords: ["sql", "queries", "database", "joins", "indexes", "acid", "relational"],
    relatedSkills: ["PostgreSQL", "MySQL", "Database Design", "Performance Tuning"],
    transferableSkills: ["NoSQL", "dbt", "Snowflake"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "SELECT, filtering, joins, aggregations, and basic normalization.",
      intermediate: "Window functions, CTEs, index design, and transaction isolation levels.",
      advanced: "Query execution plan analysis, index bloat tuning, and partitioning strategies.",
      expert: "Query optimizer heuristics, distributed table sharding, and storage engine internals."
    }
  },
  {
    id: "skill-bash",
    name: "Shell Scripting / Bash",
    category: "Programming Languages",
    aliases: ["bash", "sh", "zsh", "shell"],
    description: "Command language and scripting environment used for Unix system automation, CI/CD, and DevOps.",
    keywords: ["bash", "shell", "scripting", "linux", "automation", "devops"],
    relatedSkills: ["Linux", "Docker", "CI/CD", "DevOps"],
    transferableSkills: ["Python"],
    parentSkill: "Programming Languages",
    proficiencyLevels: {
      beginner: "Standard file operations, pipes, redirections, and basic conditionals.",
      intermediate: "Robust error handling, subshells, regex pattern matching, and automation scripts.",
      advanced: "Complex multi-process orchestration, signals, and security hardening.",
      expert: "POSIX compliance audits, container bootstrap init systems, and shell-based compilers."
    }
  },

  // --- 2. Frontend Development ---
  {
    id: "skill-react",
    name: "React",
    category: "Frontend Development",
    aliases: ["reactjs", "react.js"],
    description: "Declarative, component-based frontend library for building modern user interfaces.",
    keywords: ["react", "frontend", "hooks", "components", "jsx", "virtual dom"],
    relatedSkills: ["Next.js", "TypeScript", "Redux", "TailwindCSS"],
    transferableSkills: ["Vue.js", "Svelte"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "JSX, props, state, useEffect, and component composition.",
      intermediate: "Custom hooks, Context API, performance memoization (useMemo/useCallback), and form handling.",
      advanced: "Concurrent mode, server components, suspense boundaries, and custom reconcilers.",
      expert: "React core architecture, fiber tree algorithms, and large-scale micro-frontend ecosystems."
    }
  },
  {
    id: "skill-nextjs",
    name: "Next.js",
    category: "Frontend Development",
    aliases: ["next", "next.js"],
    description: "The leading React framework for full-stack web applications featuring SSR, SSG, and Server Actions.",
    keywords: ["next.js", "react", "ssr", "server components", "full-stack", "app router"],
    relatedSkills: ["React", "TypeScript", "TailwindCSS", "Node.js"],
    transferableSkills: ["Nuxt.js", "Remix"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "File-system routing, link navigation, and page layouts.",
      intermediate: "App router, Server Components, API route handlers, and middleware.",
      advanced: "Streaming SSR, ISR incremental revalidation, and edge deployment optimization.",
      expert: "Custom build pipeline plugins, multi-zone micro-frontends, and core runtime debugging."
    }
  },
  {
    id: "skill-vue",
    name: "Vue.js",
    category: "Frontend Development",
    aliases: ["vue", "vuejs", "vue3"],
    description: "Progressive JavaScript framework for building reactive single-page interfaces with high developer ergonomic clarity.",
    keywords: ["vue", "vue3", "composition api", "frontend", "pinia"],
    relatedSkills: ["Nuxt.js", "TypeScript", "TailwindCSS", "Pinia"],
    transferableSkills: ["React", "Svelte"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "Templates, directives, reactive data, and computed properties.",
      intermediate: "Composition API, Pinia state management, and Vue Router.",
      advanced: "Custom directives, render functions, and SSR hydration optimization.",
      expert: "Reactivity system internals (Proxy traps) and compiler AST optimizations."
    }
  },
  {
    id: "skill-svelte",
    name: "Svelte",
    category: "Frontend Development",
    aliases: ["sveltejs", "sveltekit"],
    description: "Compiler-driven UI framework that converts components into imperative code without a virtual DOM overhead.",
    keywords: ["svelte", "sveltekit", "compiler", "reactive", "frontend"],
    relatedSkills: ["JavaScript", "TypeScript", "TailwindCSS"],
    transferableSkills: ["Vue.js", "React"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "Reactive declarations ($:), component stores, and transition directives.",
      intermediate: "SvelteKit routing, server load functions, and form actions.",
      advanced: "Runes reactivity in Svelte 5, custom stores, and SSR optimization.",
      expert: "Compiler source-to-source transformations and bespoke runtime modules."
    }
  },
  {
    id: "skill-tailwindcss",
    name: "TailwindCSS",
    category: "Frontend Development",
    aliases: ["tailwind", "tw"],
    description: "Utility-first CSS framework for rapid UI styling with zero runtime footprint.",
    keywords: ["tailwind", "css", "styling", "responsive", "design systems", "glassmorphism"],
    relatedSkills: ["CSS3", "HTML5", "UI/UX", "Design Systems"],
    transferableSkills: ["CSS-in-JS", "Sass"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "Flexbox, grid, spacing, colors, and responsive prefixes.",
      intermediate: "Custom theme configuration, arbitrary variants, and typography plugins.",
      advanced: "Custom plugins, dark mode architecture, and CSS variable token mapping.",
      expert: "Compiler JIT integration, custom PostCSS transforms, and design token pipelines."
    }
  },
  {
    id: "skill-css3",
    name: "CSS3 / Modern CSS",
    category: "Frontend Development",
    aliases: ["css", "scss", "sass"],
    description: "Core stylesheet language of the web encompassing Flexbox, Grid, container queries, and hardware animations.",
    keywords: ["css", "grid", "flexbox", "animations", "container queries", "responsive"],
    relatedSkills: ["HTML5", "TailwindCSS", "UI/UX"],
    transferableSkills: ["TailwindCSS"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "Box model, selectors, basic flexbox, and media queries.",
      intermediate: "CSS Grid, custom properties (variables), transitions, and keyframe animations.",
      advanced: "Container queries, subgrid, cascade layers (@layer), and GPU compositing optimization.",
      expert: "Browser layout and paint pipeline diagnostics, CSS Houdini, and specification compliance."
    }
  },
  {
    id: "skill-redux",
    name: "Redux / Redux Toolkit",
    category: "Frontend Development",
    aliases: ["rtk", "redux-toolkit"],
    description: "Predictable state container for JavaScript apps featuring immutable state transitions and devtools time-travel.",
    keywords: ["redux", "rtk", "state management", "reducers", "middleware"],
    relatedSkills: ["React", "TypeScript", "Zustand"],
    transferableSkills: ["Zustand", "Pinia"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "Actions, reducers, store configuration, and useSelector hooks.",
      intermediate: "RTK Query, createAsyncThunk, and normalized state slices.",
      advanced: "Custom middleware, optimistic updates, and cache invalidation policies.",
      expert: "Bespoke persistence drivers, time-travel instrumentation, and state migration architectures."
    }
  },
  {
    id: "skill-zustand",
    name: "Zustand",
    category: "Frontend Development",
    aliases: ["zustand-state"],
    description: "Small, fast, and scalable bear-necessities state management solution for React using simplified hook selectors.",
    keywords: ["zustand", "react", "state management", "hooks"],
    relatedSkills: ["React", "Redux", "TypeScript"],
    transferableSkills: ["Redux", "Pinia"],
    parentSkill: "Frontend Development",
    proficiencyLevels: {
      beginner: "Store creation, atomic selectors, and state updates.",
      intermediate: "Middleware integration (persist, devtools, immer) and slice patterns.",
      advanced: "Non-reactive store subscriptions, outside-React mutations, and transient updates.",
      expert: "Custom middleware engines and high-frequency concurrency reconciliation."
    }
  },

  // --- 3. Backend Development ---
  {
    id: "skill-nodejs",
    name: "Node.js",
    category: "Backend Development",
    aliases: ["node"],
    description: "Asynchronous event-driven JavaScript runtime built on Chrome's V8 engine for scalable network applications.",
    keywords: ["node", "backend", "event loop", "streams", "express", "npm"],
    relatedSkills: ["Express.js", "NestJS", "TypeScript", "JavaScript"],
    transferableSkills: ["Go", "Python", "Bun"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "NPM usage, basic HTTP servers, file system operations, and callbacks/promises.",
      intermediate: "Event loop phases, streams, buffer manipulation, and cluster worker threads.",
      advanced: "Memory profiling (heapsnapshots), V8 garbage collector tuning, and C++ native addons.",
      expert: "Libuv internals, asynchronous socket multiplexing, and custom Node.js distribution builds."
    }
  },
  {
    id: "skill-express",
    name: "Express.js",
    category: "Backend Development",
    aliases: ["express"],
    description: "Minimalist, unopinionated web framework for Node.js powering millions of RESTful APIs.",
    keywords: ["express", "node", "rest", "middleware", "api", "backend"],
    relatedSkills: ["Node.js", "REST APIs", "TypeScript"],
    transferableSkills: ["FastAPI", "Koa", "Fastify"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Routing, request/response objects, and static file serving.",
      intermediate: "Custom middleware pipelines, error handlers, and JWT authentication guards.",
      advanced: "Rate limiting, response streaming, security headers, and router optimizations.",
      expert: "Custom routing engines, middleware composition compilers, and multi-tenant gateways."
    }
  },
  {
    id: "skill-fastapi",
    name: "FastAPI",
    category: "Backend Development",
    aliases: ["fast-api"],
    description: "High-performance Python web framework for building APIs with Python 3.8+ type hints and automatic OpenAPI documentation.",
    keywords: ["fastapi", "python", "async", "pydantic", "openapi", "rest"],
    relatedSkills: ["Python", "Pydantic", "Docker", "REST APIs"],
    transferableSkills: ["Express.js", "Django"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Path operations, query parameters, and Pydantic request models.",
      intermediate: "Dependency injection, OAuth2 scopes, async database sessions, and background tasks.",
      advanced: "Custom middleware, OpenAPI schema customization, and high-concurrency event loops.",
      expert: "ASGI server tuning, zero-copy payload streaming, and distributed microservice mesh design."
    }
  },
  {
    id: "skill-django",
    name: "Django",
    category: "Backend Development",
    aliases: ["django-framework"],
    description: "High-level Python web framework that encourages rapid development and clean, pragmatic design with batteries included.",
    keywords: ["django", "python", "orm", "backend", "admin", "drf"],
    relatedSkills: ["Python", "PostgreSQL", "REST APIs"],
    transferableSkills: ["FastAPI", "Ruby on Rails"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Models, views, templates, URLs, and Django admin usage.",
      intermediate: "Django REST Framework (DRF), custom querysets, signals, and authentication.",
      advanced: "Database connection pooling, query optimization (select_related/prefetch_related), and caching.",
      expert: "Custom ORM database backends, multi-tenant database routing, and enterprise security hardening."
    }
  },
  {
    id: "skill-nestjs",
    name: "NestJS",
    category: "Backend Development",
    aliases: ["nest.js", "nest"],
    description: "Progressive Node.js framework for building efficient, reliable, and enterprise-scale server-side applications using TypeScript.",
    keywords: ["nestjs", "typescript", "architecture", "dependency injection", "microservices"],
    relatedSkills: ["Node.js", "TypeScript", "GraphQL", "Microservices"],
    transferableSkills: ["Spring Boot", "ASP.NET Core"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Modules, controllers, providers, and basic decorators.",
      intermediate: "Guards, interceptors, pipes, TypeORM/Prisma integration, and validation.",
      advanced: "Microservices with RabbitMQ/Kafka, custom decorators, and dynamic modules.",
      expert: "Framework extension plugins, distributed execution contexts, and enterprise architecture blueprints."
    }
  },
  {
    id: "skill-graphql",
    name: "GraphQL",
    category: "Backend Development",
    aliases: ["gql"],
    description: "Query language for APIs and runtime for fulfilling queries with existing data, eliminating over-fetching.",
    keywords: ["graphql", "apollo", "schema", "resolvers", "api", "query"],
    relatedSkills: ["REST APIs", "Node.js", "TypeScript", "Apollo"],
    transferableSkills: ["REST APIs", "gRPC"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Queries, mutations, type definitions, and schema basics.",
      intermediate: "Resolvers, context, DataLoader for N+1 batching, and authentication.",
      advanced: "Federation (Apollo Federation), schema stitching, subscriptions, and caching directives.",
      expert: "Custom query complexity analyzers, AST execution engines, and gateway proxy performance."
    }
  },
  {
    id: "skill-grpc",
    name: "gRPC",
    category: "Backend Development",
    aliases: ["protobuf", "protocol-buffers"],
    description: "High-performance, open-source universal RPC framework developed by Google utilizing HTTP/2 and Protocol Buffers.",
    keywords: ["grpc", "protobuf", "rpc", "microservices", "http2", "high-performance"],
    relatedSkills: ["Go", "Microservices", "Docker", "Kubernetes"],
    transferableSkills: ["REST APIs", "GraphQL"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Proto3 syntax definition, code generation, and unary RPC calls.",
      intermediate: "Server streaming, client streaming, bidirectional streaming, and interceptors.",
      advanced: "Connection pooling, deadline propagation, circuit breakers, and load balancing.",
      expert: "Custom transport layers, zero-copy serialization optimizations, and service mesh sidecars."
    }
  },
  {
    id: "skill-rest-apis",
    name: "RESTful API Design",
    category: "Backend Development",
    aliases: ["rest", "restful", "api-design"],
    description: "Architectural style for designing networked applications leveraging stateless HTTP methods and status codes.",
    keywords: ["rest", "api", "http", "json", "endpoints", "crud", "swagger"],
    relatedSkills: ["Express.js", "FastAPI", "OpenAPI", "Node.js"],
    transferableSkills: ["GraphQL", "gRPC"],
    parentSkill: "Backend Development",
    proficiencyLevels: {
      beginner: "Standard HTTP methods (GET/POST/PUT/DELETE), status codes, and URI naming.",
      intermediate: "Pagination, filtering, error contracts, idempotency keys, and OpenAPI/Swagger specs.",
      advanced: "HATEOAS, API versioning strategies, rate limiting tiers, and caching headers (ETag).",
      expert: "API governance across enterprise fleets, breaking-change migration protocols, and gateway routing."
    }
  },

  // --- 4. Databases ---
  {
    id: "skill-postgresql",
    name: "PostgreSQL",
    category: "Databases",
    aliases: ["postgres", "pgsql"],
    description: "Advanced, enterprise-class open-source relational database supporting both SQL and JSON querying.",
    keywords: ["postgresql", "postgres", "sql", "relational", "acid", "jsonb", "indexing"],
    relatedSkills: ["SQL", "Database Design", "Performance Tuning"],
    transferableSkills: ["MySQL", "CockroachDB"],
    parentSkill: "Databases",
    proficiencyLevels: {
      beginner: "DDL, DML, foreign keys, and basic indexing.",
      intermediate: "JSONB queries, partial indexes, EXPLAIN ANALYZE, and connection pooling (PgBouncer).",
      advanced: "WAL replication, logical replication, table partitioning, and lock contention debugging.",
      expert: "PostgreSQL storage engine internals, custom C extensions (e.g. pgvector), and multi-terabyte maintenance."
    }
  },
  {
    id: "skill-mongodb",
    name: "MongoDB",
    category: "Databases",
    aliases: ["mongo", "nosql"],
    description: "Leading document-oriented NoSQL database delivering high availability and horizontal scalability.",
    keywords: ["mongodb", "nosql", "json", "bson", "aggregation", "database"],
    relatedSkills: ["Node.js", "Database Design", "Redis"],
    transferableSkills: ["DynamoDB", "Couchbase"],
    parentSkill: "Databases",
    proficiencyLevels: {
      beginner: "CRUD operations, document schemas, and basic queries.",
      intermediate: "Aggregation pipeline stages ($lookup, $unwind), compound indexes, and replica sets.",
      advanced: "Sharding cluster configuration, chunk migration, schema validation, and write concern tuning.",
      expert: "WiredTiger storage engine tuning, distributed transaction diagnostics, and massive scale data lakes."
    }
  },
  {
    id: "skill-redis",
    name: "Redis",
    category: "Databases",
    aliases: ["in-memory-db", "cache"],
    description: "In-memory data structure store used as a distributed cache, message broker, and real-time database.",
    keywords: ["redis", "caching", "in-memory", "pub-sub", "performance", "key-value"],
    relatedSkills: ["Distributed Systems", "Backend Development", "PostgreSQL"],
    transferableSkills: ["Memcached"],
    parentSkill: "Databases",
    proficiencyLevels: {
      beginner: "Key-value get/set, basic expiration, lists, sets, and hashes.",
      intermediate: "Sorted sets, pipelining, Pub/Sub, transactions (MULTI/EXEC), and Lua scripting.",
      advanced: "Redis Sentinel for high availability, Redis Cluster sharding, and memory eviction policies.",
      expert: "Persistence mechanics (RDB/AOF) benchmarking, Redis module engineering, and low-latency cache fabrics."
    }
  },
  {
    id: "skill-vector-dbs",
    name: "Vector Databases",
    category: "Databases",
    aliases: ["vector-search", "qdrant", "pinecone", "milvus", "weaviate", "pgvector"],
    description: "Specialized databases designed to store and query high-dimensional embeddings for AI semantic search and RAG.",
    keywords: ["vector", "embeddings", "similarity search", "hnsw", "qdrant", "pinecone", "ai"],
    relatedSkills: ["PyTorch", "LangChain", "RAG Systems", "Python"],
    transferableSkills: ["Elasticsearch"],
    parentSkill: "Databases",
    proficiencyLevels: {
      beginner: "Storing vectors, cosine similarity concepts, and basic nearest-neighbor queries.",
      intermediate: "Metadata filtering, HNSW index parameter tuning, and hybrid search integration.",
      advanced: "Quantization (scalar & product), distributed vector clustering, and memory-bandwidth tuning.",
      expert: "Bespoke ANN graph algorithm development, dynamic re-ranking architectures, and billion-scale search."
    }
  },
  {
    id: "skill-elasticsearch",
    name: "Elasticsearch",
    category: "Databases",
    aliases: ["elastic", "elk"],
    description: "Distributed, JSON-based search and analytics engine designed for horizontal scalability, reliability, and real-time search.",
    keywords: ["elasticsearch", "search", "bm25", "analytics", "elk", "logstash"],
    relatedSkills: ["Vector Databases", "PostgreSQL", "Data Engineering"],
    transferableSkills: ["OpenSearch", "Solr"],
    parentSkill: "Databases",
    proficiencyLevels: {
      beginner: "Indexing documents, simple match queries, and analyzers.",
      intermediate: "Boolean queries, custom tokenizers, aggregations, and cluster health monitoring.",
      advanced: "Shard allocation optimization, routing keys, ILM index lifecycle policies, and mapping optimizations.",
      expert: "Lucene segment merge heuristics, distributed consensus diagnostics, and petabyte-scale search design."
    }
  },

  // --- 5. AI / Machine Learning ---
  {
    id: "skill-machine-learning",
    name: "Machine Learning",
    category: "AI/ML",
    aliases: ["ml", "applied-ml"],
    description: "Study and implementation of statistical algorithms that improve automatically through data and experience.",
    keywords: ["machine learning", "ml", "algorithms", "classification", "regression", "clustering"],
    relatedSkills: ["Deep Learning", "Python", "Data Science", "Scikit-Learn"],
    transferableSkills: ["Data Science"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Supervised vs unsupervised learning, train/test splits, and accuracy metrics.",
      intermediate: "Feature engineering, cross-validation, ensemble methods (XGBoost/LightGBM), and hyperparameter tuning.",
      advanced: "Model interpretability (SHAP/LIME), bias auditing, drift detection, and MLflow pipeline tracking.",
      expert: "Mathematical algorithm derivation, bespoke loss functions, and statistical theoretical proofs."
    }
  },
  {
    id: "skill-deep-learning",
    name: "Deep Learning",
    category: "AI/ML",
    aliases: ["dl", "neural-networks"],
    description: "Subfield of machine learning based on multi-layered artificial neural networks with representation learning.",
    keywords: ["deep learning", "neural networks", "backpropagation", "transformers", "pytorch"],
    relatedSkills: ["PyTorch", "TensorFlow", "Computer Vision", "NLP"],
    transferableSkills: ["Machine Learning"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Perceptrons, activation functions, loss curves, and backpropagation basics.",
      intermediate: "CNNs, RNNs/LSTMs, attention mechanisms, and transfer learning.",
      advanced: "Transformer architectures, gradient checkpointing, and mixed-precision (FP16/BF16) training.",
      expert: "Bespoke tensor operation kernels, novel layer architectures, and multi-GPU distributed training."
    }
  },
  {
    id: "skill-pytorch",
    name: "PyTorch",
    category: "AI/ML",
    aliases: ["torch"],
    description: "Leading open-source machine learning framework providing accelerated tensor computation and dynamic computation graphs.",
    keywords: ["pytorch", "tensors", "gpu", "cuda", "deep learning", "python"],
    relatedSkills: ["Deep Learning", "Python", "Vector Databases"],
    transferableSkills: ["TensorFlow", "JAX"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Tensors, autograd, Dataset/DataLoader pipelines, and basic nn.Module models.",
      intermediate: "Custom training loops, model checkpointing, GPU allocation, and torchvision/torchtext.",
      advanced: "DistributedDataParallel (DDP), FSDP, TorchScript JIT tracing, and memory profiling.",
      expert: "Custom CUDA/C++ kernel extensions, compiler optimization (torch.compile), and distributed tensor parallelism."
    }
  },
  {
    id: "skill-gemini-api",
    name: "Google Gemini API & GenAI",
    category: "AI/ML",
    aliases: ["gemini", "google-generative-ai"],
    description: "Google's multimodal generative AI platform delivering frontier language, vision, code, and agent capabilities.",
    keywords: ["gemini", "llm", "google ai", "multimodal", "generative ai", "function calling"],
    relatedSkills: ["LLM Orchestration", "Prompt Engineering", "Python", "TypeScript"],
    transferableSkills: ["OpenAI API", "Anthropic Claude API"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Basic generation requests, temperature tuning, and system instructions.",
      intermediate: "Structured outputs with Zod/JSON schemas, function calling, and multimodal vision inputs.",
      advanced: "Multi-turn agent state machines, rate limit handling, token budgeting, and grounding with search.",
      expert: "Enterprise multi-agent routing architectures, continuous evaluation harnesses, and security red-teaming."
    }
  },
  {
    id: "skill-langchain",
    name: "LangChain & Agentic Frameworks",
    category: "AI/ML",
    aliases: ["langchain", "langgraph", "llamaindex"],
    description: "Framework for developing applications powered by language models through chains, agents, and state graphs.",
    keywords: ["langchain", "agents", "langgraph", "chains", "rag", "ai"],
    relatedSkills: ["Python", "Vector Databases", "Google Gemini API & GenAI"],
    transferableSkills: ["LlamaIndex", "CrewAI"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Prompt templates, simple LLM chains, and output parsers.",
      intermediate: "ReAct agents, tool bindings, vector store retrievers, and memory stores.",
      advanced: "LangGraph cyclical state graphs, human-in-the-loop approval, and stream processing.",
      expert: "Autonomous multi-agent swarms, self-healing workflow orchestrators, and enterprise governance."
    }
  },
  {
    id: "skill-rag",
    name: "Retrieval-Augmented Generation (RAG)",
    category: "AI/ML",
    aliases: ["rag", "retrieval-augmented-generation"],
    description: "Architecture optimizing LLM output by referencing an authoritative knowledge base outside of its training data.",
    keywords: ["rag", "retrieval", "embeddings", "chunks", "context", "vector search"],
    relatedSkills: ["Vector Databases", "PyTorch", "Google Gemini API & GenAI"],
    transferableSkills: ["Semantic Search"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Document chunking, vector embedding generation, and top-k retrieval injection.",
      intermediate: "Semantic chunking, hybrid search (dense + sparse), and reciprocal rank fusion.",
      advanced: "Contextual re-ranking (Cross-Encoders), HyDE query expansion, and self-reflective RAG.",
      expert: "Enterprise multi-tenant RAG architectures, dynamic security ACL filtering, and hallucination bounds."
    }
  },
  {
    id: "skill-prompt-engineering",
    name: "Prompt Engineering & Evaluation",
    category: "AI/ML",
    aliases: ["prompts", "prompt-craft"],
    description: "Discipline of structuring inputs to generative AI models to yield highly accurate, reliable, and secure responses.",
    keywords: ["prompts", "few-shot", "chain-of-thought", "evaluation", "guardrails"],
    relatedSkills: ["Google Gemini API & GenAI", "AI/ML"],
    transferableSkills: ["Technical Writing"],
    parentSkill: "AI/ML",
    proficiencyLevels: {
      beginner: "Zero-shot instructions, persona framing, and clear delimiter formatting.",
      intermediate: "Few-shot exemplar selection, Chain-of-Thought (CoT), and schema enforcement.",
      advanced: "Prompt injection defense, automated evaluation (LLM-as-a-judge), and adversarial fuzzing.",
      expert: "Systematic DSPy algorithmic prompt optimization and frontier capability elicitation."
    }
  },

  // --- 6. Cloud & DevOps ---
  {
    id: "skill-aws",
    name: "Amazon Web Services (AWS)",
    category: "Cloud & DevOps",
    aliases: ["aws", "amazon-cloud"],
    description: "Comprehensive, evolving cloud computing platform offering compute, storage, databases, and networking.",
    keywords: ["aws", "cloud", "ec2", "s3", "lambda", "iam", "cloudformation"],
    relatedSkills: ["Cloud Architecture", "Docker", "Kubernetes", "Terraform"],
    transferableSkills: ["Google Cloud Platform", "Microsoft Azure"],
    parentSkill: "Cloud & DevOps",
    proficiencyLevels: {
      beginner: "EC2 instances, S3 buckets, IAM user management, and CloudWatch logs.",
      intermediate: "Lambda serverless, VPC networking, RDS databases, and ECS container deployments.",
      advanced: "Multi-account AWS Organizations, transit gateways, IAM condition policies, and cost optimization.",
      expert: "Enterprise well-architected reviews, disaster recovery across global regions, and zero-trust mesh."
    }
  },
  {
    id: "skill-gcp",
    name: "Google Cloud Platform (GCP)",
    category: "Cloud & DevOps",
    aliases: ["gcp", "google-cloud"],
    description: "Suite of cloud computing services running on the same infrastructure that Google uses internally.",
    keywords: ["gcp", "google cloud", "cloud run", "gke", "bigquery", "vertex ai"],
    relatedSkills: ["Kubernetes", "Docker", "Terraform", "Google Gemini API & GenAI"],
    transferableSkills: ["Amazon Web Services (AWS)", "Microsoft Azure"],
    parentSkill: "Cloud & DevOps",
    proficiencyLevels: {
      beginner: "Compute Engine, Cloud Storage, and IAM permissions.",
      intermediate: "Cloud Run container services, GKE clusters, and Cloud Functions.",
      advanced: "Shared VPC networks, Workload Identity, Vertex AI pipelines, and BigQuery data optimization.",
      expert: "Enterprise multi-cloud topologies, automated infrastructure compliance, and edge deployments."
    }
  },
  {
    id: "skill-docker",
    name: "Docker & Containerization",
    category: "Cloud & DevOps",
    aliases: ["docker", "containers"],
    description: "Standard platform for packaging, distributing, and running applications in lightweight, isolated containers.",
    keywords: ["docker", "containers", "dockerfile", "images", "compose", "devops"],
    relatedSkills: ["Kubernetes", "Linux", "CI/CD"],
    transferableSkills: ["Podman"],
    parentSkill: "Cloud & DevOps",
    proficiencyLevels: {
      beginner: "Writing basic Dockerfiles, building images, port mapping, and container execution.",
      intermediate: "Multi-stage builds, non-root security principles, volume management, and Docker Compose.",
      advanced: "BuildKit caching, image size optimization, layer minimizing, and vulnerability scanning.",
      expert: "OCI runtime specifications, container escape defense, and custom build orchestrators."
    }
  },
  {
    id: "skill-kubernetes",
    name: "Kubernetes (K8s)",
    category: "Cloud & DevOps",
    aliases: ["k8s", "kube"],
    description: "Automated container orchestration system for deploying, scaling, and managing containerized applications.",
    keywords: ["kubernetes", "k8s", "orchestration", "pods", "deployments", "ingress"],
    relatedSkills: ["Docker & Containerization", "Cloud Architecture", "Helm"],
    transferableSkills: ["Docker Swarm", "Nomad"],
    parentSkill: "Cloud & DevOps",
    proficiencyLevels: {
      beginner: "Pods, Deployments, Services, and kubectl commands.",
      intermediate: "Ingress controllers, ConfigMaps/Secrets, horizontal pod autoscaling (HPA), and resource limits.",
      advanced: "Custom Resource Definitions (CRDs), operators, network policies, and cluster upgrades.",
      expert: "Multi-cluster service meshes (Istio), bare-metal control plane design, and kernel eBPF observability."
    }
  },
  {
    id: "skill-terraform",
    name: "Terraform & IaC",
    category: "Cloud & DevOps",
    aliases: ["terraform", "iac", "infrastructure-as-code"],
    description: "Infrastructure as Code tool for safely and predictably creating, changing, and versioning cloud resources.",
    keywords: ["terraform", "iac", "hcl", "infrastructure", "automation", "cloud"],
    relatedSkills: ["Amazon Web Services (AWS)", "Google Cloud Platform (GCP)", "DevOps"],
    transferableSkills: ["Pulumi", "CloudFormation"],
    parentSkill: "Cloud & DevOps",
    proficiencyLevels: {
      beginner: "HCL syntax, provider declaration, terraform plan and apply.",
      intermediate: "Re-usable modules, remote state locking with S3/DynamoDB, and output variables.",
      advanced: "Terragrunt orchestration, custom provider creation, state migration, and drift detection.",
      expert: "Enterprise multi-cloud landing zones, automated policy-as-code (OPA/Sentinel), and zero-trust IaC."
    }
  },
  {
    id: "skill-cicd",
    name: "CI/CD & Automation",
    category: "Cloud & DevOps",
    aliases: ["ci-cd", "github-actions", "jenkins", "gitlab-ci"],
    description: "Methodologies and tools to continuously integrate code changes and reliably deliver software into production.",
    keywords: ["ci/cd", "github actions", "pipelines", "automation", "testing", "deployment"],
    relatedSkills: ["Docker & Containerization", "Shell Scripting / Bash", "Git & Version Control"],
    transferableSkills: ["DevOps"],
    parentSkill: "Cloud & DevOps",
    proficiencyLevels: {
      beginner: "Setting up automated test workflows and basic GitHub Actions pipelines.",
      intermediate: "Matrix builds, secret management, Docker image publishing, and staging deployments.",
      advanced: "Canary and blue-green deployments, self-hosted runner auto-scaling, and security scans.",
      expert: "Enterprise supply-chain security (SLSA level 4, SBOMs, cosign verification), and zero-touch release trains."
    }
  },

  // --- 7. Cybersecurity ---
  {
    id: "skill-security",
    name: "Application Security & OWASP",
    category: "Cybersecurity",
    aliases: ["appsec", "owasp", "security"],
    description: "Disciplines focused on preventing unauthorized access, SQLi, XSS, CSRF, and data leakage across web systems.",
    keywords: ["security", "owasp", "appsec", "vulnerabilities", "encryption", "sanitization"],
    relatedSkills: ["Authentication & OAuth", "Cybersecurity", "SOC 2 Compliance"],
    transferableSkills: ["Penetration Testing"],
    parentSkill: "Cybersecurity",
    proficiencyLevels: {
      beginner: "Understanding OWASP Top 10 vulnerabilities, input sanitization, and HTTPS enforcement.",
      intermediate: "CSP headers, CORS security policies, CSRF protection, and dependency vulnerability audits.",
      advanced: "Threat modeling, cryptographic secret management, SAST/DAST automation, and secure code reviews.",
      expert: "Zero-trust architecture engineering, cryptographic algorithm selection, and incident red-team response."
    }
  },
  {
    id: "skill-auth",
    name: "Authentication & OAuth / OIDC",
    category: "Cybersecurity",
    aliases: ["oauth", "oidc", "jwt", "sso"],
    description: "Industry-standard protocols for authorization (OAuth 2.0) and identity federation (OpenID Connect).",
    keywords: ["oauth", "oidc", "jwt", "sso", "authentication", "authorization", "google login"],
    relatedSkills: ["Application Security & OWASP", "Node.js", "Backend Development"],
    transferableSkills: ["SAML"],
    parentSkill: "Cybersecurity",
    proficiencyLevels: {
      beginner: "Password hashing with bcrypt, session cookies, and basic JWT validation.",
      intermediate: "OAuth 2.0 Authorization Code Flow with PKCE, refresh token rotation, and Google/GitHub SSO.",
      advanced: "Multi-factor authentication (TOTP/WebAuthn), RBAC/ABAC authorization models, and token revocation.",
      expert: "Custom identity provider (IdP) implementation, cryptographic key rotation, and federated trust mesh."
    }
  },
  {
    id: "skill-soc2",
    name: "SOC 2 Compliance & Governance",
    category: "Cybersecurity",
    aliases: ["soc2", "compliance", "gdpr", "ccpa"],
    description: "Auditing procedure that ensures service providers securely manage data to protect the interests and privacy of clients.",
    keywords: ["soc2", "gdpr", "compliance", "audit logs", "data privacy", "encryption"],
    relatedSkills: ["Application Security & OWASP", "Database Design"],
    transferableSkills: ["ISO 27001", "HIPAA"],
    parentSkill: "Cybersecurity",
    proficiencyLevels: {
      beginner: "Awareness of Trust Services Criteria (Security, Availability, Confidentiality, Privacy).",
      intermediate: "Audit trail logging, immutable change records, and personal data export/deletion workflows.",
      advanced: "Automated compliance tooling (Vanta/Drata), vendor risk assessments, and vulnerability remediation SLAs.",
      expert: "Leading enterprise Type II audit examinations and establishing cross-border sovereign compliance controls."
    }
  },

  // --- 8. UI/UX Design ---
  {
    id: "skill-figma",
    name: "Figma",
    category: "UI/UX",
    aliases: ["figma-design"],
    description: "Collaborative interface design and prototyping tool widely used across product design and frontend teams.",
    keywords: ["figma", "ui", "ux", "design", "prototyping", "wireframes", "components"],
    relatedSkills: ["Design Systems", "UI/UX", "TailwindCSS"],
    transferableSkills: ["Sketch", "Adobe XD"],
    parentSkill: "UI/UX",
    proficiencyLevels: {
      beginner: "Frames, vector shapes, typography, and basic layout arrangement.",
      intermediate: "Auto Layout, component variants, interactive prototyping, and styles.",
      advanced: "Design token variables, component properties, responsive constraints, and developer handoff specs.",
      expert: "Custom Figma plugins, design system architecture across multi-brand organizations, and design ops."
    }
  },
  {
    id: "skill-design-systems",
    name: "Design Systems & Token Architecture",
    category: "UI/UX",
    aliases: ["design-systems", "design-tokens"],
    description: "Comprehensive guide of standardized components, visual patterns, and tokens bridging design and engineering.",
    keywords: ["design system", "tokens", "consistency", "components", "accessibility", "glassmorphism"],
    relatedSkills: ["Figma", "TailwindCSS", "CSS3 / Modern CSS", "React"],
    transferableSkills: ["UI/UX"],
    parentSkill: "UI/UX",
    proficiencyLevels: {
      beginner: "Color palettes, typography scales, and basic button/card components.",
      intermediate: "Component states (hover/active/disabled), spacing grids, and design tokens.",
      advanced: "Cross-platform token exports (Style Dictionary), dark/light theme switching, and WCAG AA verification.",
      expert: "Enterprise design system governance, versioning protocols, and automated visual regression pipelines."
    }
  },
  {
    id: "skill-glassmorphism",
    name: "3D Glassmorphism & Cosmic UI",
    category: "UI/UX",
    aliases: ["glassmorphism", "3d-ui", "spatial-ui"],
    description: "Modern design aesthetic featuring multi-layered translucent surfaces, backdrop blurs, luminous borders, and spatial depth.",
    keywords: ["glassmorphism", "backdrop-filter", "3d", "cosmic", "luxury", "glow", "spatial"],
    relatedSkills: ["CSS3 / Modern CSS", "TailwindCSS", "UI/UX"],
    transferableSkills: ["Neumorphism", "Skeuomorphism"],
    parentSkill: "UI/UX",
    proficiencyLevels: {
      beginner: "Semi-transparent backgrounds with backdrop-filter: blur() and subtle borders.",
      intermediate: "Gradient borders, layered surface elevation, drop shadows, and glow accents.",
      advanced: "Performant GPU-accelerated backdrop blur, high-contrast light mode parity, and cosmic particle animation.",
      expert: "Spatial computing design frameworks and ultra-high-end bespoke micro-interaction physics."
    }
  },

  // --- 9. Testing & Quality Assurance ---
  {
    id: "skill-jest",
    name: "Jest & Automated Unit Testing",
    category: "Testing",
    aliases: ["jest", "unit-testing"],
    description: "Delightful JavaScript testing framework with a focus on simplicity, coverage metrics, and fast execution.",
    keywords: ["jest", "unit tests", "mocking", "testing", "coverage", "assertions"],
    relatedSkills: ["TypeScript", "React", "Node.js"],
    transferableSkills: ["Vitest", "Mocha"],
    parentSkill: "Testing",
    proficiencyLevels: {
      beginner: "Writing assertions (expect), test cases (test/it), and checking basic function returns.",
      intermediate: "Mocking modules (jest.mock), spyOn, testing asynchronous code, and snapshot testing.",
      advanced: "Custom matchers, test runner parallelization, and zero-leak memory setup for giant suites.",
      expert: "Test runner architecture, custom transformers, and enterprise mutation testing systems."
    }
  },
  {
    id: "skill-cypress",
    name: "Cypress & E2E Testing",
    category: "Testing",
    aliases: ["cypress", "e2e"],
    description: "Next generation front-end testing tool built for the modern web, executing directly within the browser.",
    keywords: ["cypress", "e2e", "integration testing", "browser", "automation"],
    relatedSkills: ["React", "JavaScript", "Testing"],
    transferableSkills: ["Playwright", "Selenium"],
    parentSkill: "Testing",
    proficiencyLevels: {
      beginner: "Writing basic user journey tests, element queries, and clicking actions.",
      intermediate: "Intercepting network requests (cy.intercept), custom commands, and fixture management.",
      advanced: "Parallel CI runs, video/screenshot artifact collection, and automated visual regression checks.",
      expert: "Flaky test elimination harnesses, custom browser drivers, and full-stack integration pipelines."
    }
  },

  // --- 10. Data Engineering ---
  {
    id: "skill-kafka",
    name: "Apache Kafka",
    category: "Data Engineering",
    aliases: ["kafka", "event-streaming"],
    description: "Distributed event streaming platform capable of handling trillions of events a day with extreme throughput.",
    keywords: ["kafka", "streaming", "events", "pubsub", "topics", "partitions"],
    relatedSkills: ["Distributed Systems", "Go", "Java", "Microservices"],
    transferableSkills: ["RabbitMQ", "AWS Kinesis"],
    parentSkill: "Data Engineering",
    proficiencyLevels: {
      beginner: "Producers, consumers, topics, partitions, and consumer groups.",
      intermediate: "Schema Registry, Avro/Protobuf integration, offsets management, and Kafka Connect.",
      advanced: "Kafka Streams, exactly-once semantics, broker rebalancing, and retention policy tuning.",
      expert: "Storage tiering, KRaft consensus tuning, and multi-datacenter active-active replication."
    }
  },
  {
    id: "skill-spark",
    name: "Apache Spark",
    category: "Data Engineering",
    aliases: ["spark", "pyspark"],
    description: "Unified analytics engine for large-scale data processing with built-in modules for streaming, SQL, and ML.",
    keywords: ["spark", "pyspark", "big data", "dataframes", "analytics", "distributed"],
    relatedSkills: ["Python", "SQL", "Data Engineering"],
    transferableSkills: ["Flink", "Hadoop"],
    parentSkill: "Data Engineering",
    proficiencyLevels: {
      beginner: "Spark DataFrames, basic transformations, and actions.",
      intermediate: "PySpark execution, window operations, caching, and partitioning.",
      advanced: "Catalyst query optimizer tuning, shuffle spill reduction, and memory management.",
      expert: "Custom RDD implementations, streaming state store optimizations, and petabyte cluster sizing."
    }
  },

  // --- 11. Architecture & Distributed Systems ---
  {
    id: "skill-microservices",
    name: "Microservices Architecture",
    category: "Architecture",
    aliases: ["microservices", "distributed-systems"],
    description: "Architectural style structuring an application as a collection of loosely coupled, independently deployable services.",
    keywords: ["microservices", "architecture", "distributed", "scalability", "services"],
    relatedSkills: ["Docker & Containerization", "Kubernetes", "gRPC", "REST APIs"],
    transferableSkills: ["Cloud Architecture"],
    parentSkill: "Architecture",
    proficiencyLevels: {
      beginner: "Service separation, single-responsibility principle, and API communication.",
      intermediate: "Service discovery, asynchronous event messaging, API gateways, and database-per-service.",
      advanced: "Saga distributed transaction patterns, CQRS, circuit breakers, and distributed tracing.",
      expert: "Domain-Driven Design (DDD) for enterprise decomposition, chaotic fault-injection, and cell-based architectures."
    }
  },
  {
    id: "skill-system-design",
    name: "Large-Scale System Design",
    category: "Architecture",
    aliases: ["system-design", "scalability"],
    description: "Engineering robust, high-throughput, fault-tolerant software systems capable of scaling to millions of users.",
    keywords: ["system design", "scalability", "load balancing", "caching", "availability", "high-throughput"],
    relatedSkills: ["Microservices Architecture", "Distributed Systems", "Cloud Architecture"],
    transferableSkills: ["Cloud Architecture"],
    parentSkill: "Architecture",
    proficiencyLevels: {
      beginner: "Client-server model, load balancer fundamentals, and caching concepts.",
      intermediate: "CAP theorem, read/write replicas, CDN caching, database sharding, and message queues.",
      advanced: "Consensus algorithms (Raft/Paxos), rate limiter algorithms (Token Bucket/Leaky Bucket), and disaster recovery.",
      expert: "Bespoke global multi-region architectures, sub-millisecond real-time systems, and zero-outage upgrades."
    }
  },

  // --- 12. Soft Skills & Leadership ---
  {
    id: "skill-tech-leadership",
    name: "Technical Leadership & Mentorship",
    category: "Soft Skills",
    aliases: ["tech-lead", "mentorship", "engineering-leadership"],
    description: "Guiding engineering teams toward technical excellence, mentoring junior developers, and setting architectural standards.",
    keywords: ["leadership", "mentorship", "management", "architecture", "code reviews", "strategy"],
    relatedSkills: ["Cross-Functional Collaboration", "Agile & Scrum"],
    transferableSkills: ["Engineering Management"],
    parentSkill: "Soft Skills",
    proficiencyLevels: {
      beginner: "Conducting constructive code reviews and guiding interns/junior peers.",
      intermediate: "Leading project milestones, authoring RFC design proposals, and unblocking team hurdles.",
      advanced: "Developing engineering career frameworks, architectural roadmapping, and hiring strategy.",
      expert: "Executive technology strategy, company-wide engineering culture transformation, and keynote thought leadership."
    }
  },
  {
    id: "skill-collaboration",
    name: "Cross-Functional Collaboration",
    category: "Soft Skills",
    aliases: ["collaboration", "communication", "teamwork"],
    description: "Effectively partnering with product managers, UX designers, data scientists, and executive stakeholders.",
    keywords: ["collaboration", "communication", "stakeholders", "teamwork", "alignment"],
    relatedSkills: ["Technical Leadership & Mentorship", "Agile & Scrum"],
    transferableSkills: ["Project Management"],
    parentSkill: "Soft Skills",
    proficiencyLevels: {
      beginner: "Active participation in standups, clear ticket updates, and responsive team communication.",
      intermediate: "Translating business needs into technical specifications and resolving cross-team friction.",
      advanced: "Aligning multi-department roadmaps, managing executive expectations, and cross-team trade-off negotiation.",
      expert: "Orchestrating global multi-disciplinary initiatives across complex organizational matrix structures."
    }
  },
  {
    id: "skill-agile",
    name: "Agile & Scrum Methodologies",
    category: "Soft Skills",
    aliases: ["agile", "scrum", "kanban", "sprints"],
    description: "Iterative approaches to software development and project management emphasizing rapid delivery and feedback loops.",
    keywords: ["agile", "scrum", "sprints", "retrospectives", "backlog", "kanban"],
    relatedSkills: ["Cross-Functional Collaboration", "Technical Leadership & Mentorship"],
    transferableSkills: ["Project Management"],
    parentSkill: "Soft Skills",
    proficiencyLevels: {
      beginner: "Participating in sprint ceremonies (planning, standup, review, retro).",
      intermediate: "Effective story point estimation, backlog refinement, and sprint burndown tracking.",
      advanced: "Serving as Scrum Master / Agile Coach, identifying delivery bottlenecks, and continuous improvement.",
      expert: "Enterprise scaled agile frameworks (SAFe/LeSS) governance and continuous delivery transformations."
    }
  },

  // --- 13. Mobile Development ---
  {
    id: "skill-react-native",
    name: "React Native",
    category: "Mobile Development",
    aliases: ["react-native", "rn"],
    description: "Framework for building native mobile applications for iOS and Android using React and JavaScript.",
    keywords: ["react native", "mobile", "ios", "android", "cross-platform", "react"],
    relatedSkills: ["React", "TypeScript", "JavaScript", "Mobile Development"],
    transferableSkills: ["Flutter", "Swift"],
    parentSkill: "Mobile Development",
    proficiencyLevels: {
      beginner: "Native core components (View, Text, FlatList) and basic navigation.",
      intermediate: "Animated API, native permissions, async storage, and Expo EAS builds.",
      advanced: "TurboModules, JSI native bridge optimizations, and memory profiling on devices.",
      expert: "Custom native iOS (Swift/Obj-C) and Android (Kotlin) module bindings and rendering engines."
    }
  },
  {
    id: "skill-flutter",
    name: "Flutter",
    category: "Mobile Development",
    aliases: ["flutter-dart"],
    description: "Google's UI toolkit for building natively compiled applications for mobile, web, and desktop from a single codebase.",
    keywords: ["flutter", "dart", "mobile", "widgets", "cross-platform", "skia"],
    relatedSkills: ["Dart", "Mobile Development"],
    transferableSkills: ["React Native"],
    parentSkill: "Mobile Development",
    proficiencyLevels: {
      beginner: "Stateless vs Stateful widgets, widget tree composition, and Material design.",
      intermediate: "Provider/Bloc state management, REST API integration, and custom animations.",
      advanced: "Custom render objects, platform channels for native integration, and performance profiling.",
      expert: "Impeller rendering engine optimization and enterprise design system multi-target distributions."
    }
  }
];

// Add 60+ additional auxiliary and specialized skills to exceed 100+ standardized skills
const AUXILIARY_SKILLS = [
  { name: "C", cat: "Programming Languages", aliases: ["c-lang"] },
  { name: "Kotlin", cat: "Programming Languages", aliases: ["kt"] },
  { name: "Swift", cat: "Programming Languages", aliases: ["apple-swift"] },
  { name: "Ruby", cat: "Programming Languages", aliases: ["ruby-lang"] },
  { name: "PHP", cat: "Programming Languages", aliases: ["php8"] },
  { name: "Scala", cat: "Programming Languages", aliases: ["scala-lang"] },
  { name: "R", cat: "Programming Languages", aliases: ["r-stats"] },
  { name: "Dart", cat: "Programming Languages", aliases: ["dart-lang"] },
  { name: "HTML5", cat: "Frontend Development", aliases: ["html", "semantic-html"] },
  { name: "Nuxt.js", cat: "Frontend Development", aliases: ["nuxt", "nuxt3"] },
  { name: "Angular", cat: "Frontend Development", aliases: ["angularjs", "ng"] },
  { name: "Remix", cat: "Frontend Development", aliases: ["remix-run"] },
  { name: "Webpack", cat: "Frontend Development", aliases: ["bundler-webpack"] },
  { name: "Vite", cat: "Frontend Development", aliases: ["vitejs"] },
  { name: "Pinia", cat: "Frontend Development", aliases: ["pinia-vue"] },
  { name: "Framer Motion", cat: "Frontend Development", aliases: ["framer-motion", "motion"] },
  { name: "Three.js / WebGL", cat: "Frontend Development", aliases: ["three.js", "threejs", "webgl"] },
  { name: "WebAssembly (Wasm)", cat: "Frontend Development", aliases: ["wasm"] },
  { name: "Pydantic", cat: "Backend Development", aliases: ["pydantic-v2"] },
  { name: "Flask", cat: "Backend Development", aliases: ["flask-py"] },
  { name: "Spring Boot", cat: "Backend Development", aliases: ["spring", "springboot"] },
  { name: "Ruby on Rails", cat: "Backend Development", aliases: ["rails", "ror"] },
  { name: "ASP.NET Core", cat: "Backend Development", aliases: ["aspnet", "dotnet-core"] },
  { name: "Fastify", cat: "Backend Development", aliases: ["fastify-js"] },
  { name: "Prisma ORM", cat: "Backend Development", aliases: ["prisma"] },
  { name: "TypeORM", cat: "Backend Development", aliases: ["typeorm"] },
  { name: "Apollo GraphQL", cat: "Backend Development", aliases: ["apollo-server", "apollo-client"] },
  { name: "MySQL", cat: "Databases", aliases: ["mysql-db"] },
  { name: "DynamoDB", cat: "Databases", aliases: ["aws-dynamodb"] },
  { name: "Cassandra", cat: "Databases", aliases: ["apache-cassandra"] },
  { name: "SQLite", cat: "Databases", aliases: ["sqlite3"] },
  { name: "Snowflake", cat: "Databases", aliases: ["snowflake-dw"] },
  { name: "BigQuery", cat: "Databases", aliases: ["google-bigquery"] },
  { name: "Neo4j", cat: "Databases", aliases: ["graph-database", "neo4j"] },
  { name: "Supabase", cat: "Databases", aliases: ["supabase-postgres"] },
  { name: "TensorFlow", cat: "AI/ML", aliases: ["tf", "tensorflow2"] },
  { name: "Keras", cat: "AI/ML", aliases: ["keras-deep-learning"] },
  { name: "Scikit-Learn", cat: "AI/ML", aliases: ["sklearn"] },
  { name: "Pandas", cat: "AI/ML", aliases: ["pandas-python"] },
  { name: "NumPy", cat: "AI/ML", aliases: ["numpy-array"] },
  { name: "NLP (Natural Language Processing)", cat: "AI/ML", aliases: ["nlp", "text-mining"] },
  { name: "Computer Vision", cat: "AI/ML", aliases: ["cv", "opencv", "vision-ai"] },
  { name: "Hugging Face Transformers", cat: "AI/ML", aliases: ["transformers", "huggingface"] },
  { name: "Fine-Tuning (LoRA / QLoRA)", cat: "AI/ML", aliases: ["lora", "qlora", "fine-tuning"] },
  { name: "MLOps", cat: "AI/ML", aliases: ["ml-ops", "mlflow", "kubeflow"] },
  { name: "Microsoft Azure", cat: "Cloud & DevOps", aliases: ["azure", "ms-azure"] },
  { name: "Helm", cat: "Cloud & DevOps", aliases: ["helm-charts"] },
  { name: "Ansible", cat: "Cloud & DevOps", aliases: ["ansible-automation"] },
  { name: "Prometheus", cat: "Cloud & DevOps", aliases: ["prometheus-monitoring"] },
  { name: "Grafana", cat: "Cloud & DevOps", aliases: ["grafana-dashboards"] },
  { name: "OpenTelemetry", cat: "Cloud & DevOps", aliases: ["otel", "opentelemetry"] },
  { name: "Linux Administration", cat: "Cloud & DevOps", aliases: ["linux", "ubuntu", "debian"] },
  { name: "Git & Version Control", cat: "Cloud & DevOps", aliases: ["git", "github", "gitlab"] },
  { name: "Penetration Testing", cat: "Cybersecurity", aliases: ["pen-testing", "ethical-hacking"] },
  { name: "Cryptography", cat: "Cybersecurity", aliases: ["crypto", "encryption", "tls"] },
  { name: "IAM & Zero Trust", cat: "Cybersecurity", aliases: ["iam", "zero-trust"] },
  { name: "User Research & Usability Testing", cat: "UI/UX", aliases: ["user-research", "usability"] },
  { name: "Wireframing & Prototyping", cat: "UI/UX", aliases: ["wireframes", "prototyping"] },
  { name: "Web Accessibility (WCAG)", cat: "UI/UX", aliases: ["a11y", "wcag", "accessibility"] },
  { name: "Playwright", cat: "Testing", aliases: ["playwright-e2e"] },
  { name: "Vitest", cat: "Testing", aliases: ["vitest-testing"] },
  { name: "Pytest", cat: "Testing", aliases: ["pytest-python"] },
  { name: "Apache Airflow", cat: "Data Engineering", aliases: ["airflow", "dag"] },
  { name: "dbt (Data Build Tool)", cat: "Data Engineering", aliases: ["dbt", "data-modeling"] },
  { name: "ETL Pipelines", cat: "Data Engineering", aliases: ["etl", "data-pipelines"] },
  { name: "RabbitMQ", cat: "Data Engineering", aliases: ["rabbitmq-messaging"] },
  { name: "Product Management", cat: "Project Management", aliases: ["product-management", "pm"] },
  { name: "Jira & Issue Tracking", cat: "Project Management", aliases: ["jira", "issue-tracking"] },
  { name: "Problem Solving", cat: "Soft Skills", aliases: ["problem-solving", "critical-thinking"] },
  { name: "Strategic Communication", cat: "Soft Skills", aliases: ["communication", "presentation"] }
];

// Append auxiliary skills formatted properly
AUXILIARY_SKILLS.forEach((aux) => {
  const slug = "skill-" + aux.name.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-");
  SEED_SKILLS.push({
    id: slug,
    name: aux.name,
    category: aux.cat,
    aliases: aux.aliases,
    description: `Professional industry competency in ${aux.name} across ${aux.cat}.`,
    keywords: [aux.name.toLowerCase(), aux.cat.toLowerCase(), ...aux.aliases],
    relatedSkills: [],
    transferableSkills: [],
    parentSkill: aux.cat,
    proficiencyLevels: {
      beginner: `Basic principles and foundational application of ${aux.name}.`,
      intermediate: `Production experience and standard operational patterns in ${aux.name}.`,
      advanced: `Deep architectural optimization and problem diagnosis in ${aux.name}.`,
      expert: `Enterprise mastery and standard-setting design in ${aux.name}.`
    }
  });
});

// Explicit Semantic Skill Relationships
export const SEED_SKILL_RELATIONS = [
  // React ecosystem
  { id: "rel-1", sourceSkillId: "skill-react", targetSkillId: "skill-nextjs", relationType: "specialization", similarityWeight: 0.90, notes: "Next.js is a full-stack production framework built on React." },
  { id: "rel-2", sourceSkillId: "skill-javascript", targetSkillId: "skill-typescript", relationType: "ecosystem", similarityWeight: 0.88, notes: "TypeScript adds static types to JavaScript with full superset compatibility." },
  { id: "rel-3", sourceSkillId: "skill-react", targetSkillId: "skill-vue", relationType: "transferable", similarityWeight: 0.75, notes: "Both are component-based reactive frontend libraries." },
  { id: "rel-4", sourceSkillId: "skill-react", targetSkillId: "skill-svelte", relationType: "transferable", similarityWeight: 0.70, notes: "Declarative component concepts transfer well between React and Svelte." },
  { id: "rel-5", sourceSkillId: "skill-react", targetSkillId: "skill-react-native", relationType: "specialization", similarityWeight: 0.88, notes: "React developers can easily build native mobile UIs via React Native." },

  // Node & Python Backend
  { id: "rel-6", sourceSkillId: "skill-nodejs", targetSkillId: "skill-express", relationType: "ecosystem", similarityWeight: 0.92, notes: "Express.js is the canonical HTTP framework on top of Node.js." },
  { id: "rel-7", sourceSkillId: "skill-nodejs", targetSkillId: "skill-nestjs", relationType: "specialization", similarityWeight: 0.85, notes: "NestJS provides enterprise architectural structure for Node.js." },
  { id: "rel-8", sourceSkillId: "skill-python", targetSkillId: "skill-fastapi", relationType: "ecosystem", similarityWeight: 0.92, notes: "FastAPI is built on Python type annotations and asyncio." },
  { id: "rel-9", sourceSkillId: "skill-python", targetSkillId: "skill-django", relationType: "ecosystem", similarityWeight: 0.90, notes: "Django is a high-level batteries-included Python web framework." },
  { id: "rel-10", sourceSkillId: "skill-fastapi", targetSkillId: "skill-express", relationType: "transferable", similarityWeight: 0.80, notes: "REST endpoint routing and middleware concepts transfer directly." },

  // AI & ML
  { id: "rel-11", sourceSkillId: "skill-machine-learning", targetSkillId: "skill-deep-learning", relationType: "specialization", similarityWeight: 0.95, notes: "Deep Learning is a specialized sub-branch of Machine Learning using neural networks." },
  { id: "rel-12", sourceSkillId: "skill-deep-learning", targetSkillId: "skill-pytorch", relationType: "ecosystem", similarityWeight: 0.90, notes: "PyTorch is the premier computational tensor framework for Deep Learning." },
  { id: "rel-13", sourceSkillId: "skill-gemini-api", targetSkillId: "skill-langchain", relationType: "ecosystem", similarityWeight: 0.85, notes: "LangChain orchestrates generative model pipelines like Google Gemini." },
  { id: "rel-14", sourceSkillId: "skill-vector-dbs", targetSkillId: "skill-rag", relationType: "prerequisite", similarityWeight: 0.92, notes: "Vector databases provide dense retrieval foundational to RAG systems." },

  // Databases & Cloud
  { id: "rel-15", sourceSkillId: "skill-sql", targetSkillId: "skill-postgresql", relationType: "specialization", similarityWeight: 0.95, notes: "PostgreSQL is an advanced open-source SQL implementation." },
  { id: "rel-16", sourceSkillId: "skill-docker", targetSkillId: "skill-kubernetes", relationType: "prerequisite", similarityWeight: 0.88, notes: "Docker containers are the fundamental compute unit managed by Kubernetes." },
  { id: "rel-17", sourceSkillId: "skill-aws", targetSkillId: "skill-gcp", relationType: "transferable", similarityWeight: 0.82, notes: "Cloud compute, IAM, VPC, and storage models transfer across AWS and GCP." },
  { id: "rel-18", sourceSkillId: "skill-figma", targetSkillId: "skill-design-systems", relationType: "ecosystem", similarityWeight: 0.85, notes: "Design systems are commonly maintained and tokenized in Figma." }
];
