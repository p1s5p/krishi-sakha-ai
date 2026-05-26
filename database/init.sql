CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    phone_number VARCHAR(50) UNIQUE NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    location VARCHAR(255),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chats (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE crops (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    season VARCHAR(100),
    soil_type VARCHAR(100),
    planting_guide TEXT
);

CREATE TABLE diseases (
    id SERIAL PRIMARY KEY,
    crop_id INT REFERENCES crops(id),
    name VARCHAR(255) NOT NULL,
    symptoms TEXT,
    treatment TEXT
);

CREATE TABLE fertilizers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    suitable_for TEXT,
    application_instructions TEXT
);

CREATE TABLE market_prices (
    id SERIAL PRIMARY KEY,
    crop_id INT REFERENCES crops(id),
    market_location VARCHAR(255),
    price_per_quintal DECIMAL(10, 2),
    date_recorded DATE DEFAULT CURRENT_DATE
);

-- RAG Knowledge Base Table
CREATE TABLE knowledge_chunks (
    id SERIAL PRIMARY KEY,
    topic VARCHAR(255), -- E.g., 'Crop', 'Disease', 'Fertilizer', 'General'
    reference_id INT, -- To optionally link back to crops.id, diseases.id, etc.
    content TEXT NOT NULL, -- The actual text chunk used for context
    embedding vector(768), -- Embedding vector for the chunk
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ensure index for fast vector similarity search using HNSW
CREATE INDEX ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);
