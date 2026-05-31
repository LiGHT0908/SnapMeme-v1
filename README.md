# SnapMeme v1

AI-powered meme personalization platform leveraging vector embeddings, semantic retrieval, and Retrieval-Augmented Generation (RAG).

## Overview

SnapMeme is an AI project focused on understanding meme humor through semantic retrieval.

The system builds a searchable knowledge base of memes using vector embeddings and retrieves relevant humor patterns based on user preferences and context. These retrieved examples are then used to construct contextual information for a future meme generation pipeline.

The long-term goal is to generate original, personalized memes that align with a user's humor preferences while remaining grounded in existing meme culture.

---

## Project Status

### Completed

* Meme knowledge base creation
* Meme metadata enrichment
* Embedding generation pipeline
* Semantic retrieval using vector similarity search
* Retrieval-Augmented Generation (RAG) context construction
* User preference processing
* Context ranking and retrieval pipeline
* PostgreSQL vector storage using pgvector

### In Progress

* Multimodal meme generation
* Context-aware meme creation
* Image-guided meme generation workflow
* Generation quality evaluation

Current development focuses on transforming retrieved humor context into high-quality generated memes.

---

## Problem Statement

Traditional meme generators often rely on static templates or generic caption generation.

SnapMeme explores a different approach:

* Learn humor patterns from existing memes
* Retrieve semantically relevant examples
* Understand user humor preferences
* Use retrieval context to guide generation

This approach aims to improve personalization, relevance, and creativity.

---

## Architecture

```text
User Preferences
       │
       ▼
Embedding Generation
       │
       ▼
Semantic Vector Search
       │
       ▼
Relevant Meme Retrieval
       │
       ▼
Context Construction
       │
       ▼
RAG Context Pipeline
       │
       ▼
Future Meme Generation Layer
```

---

## How It Works

### 1. Meme Understanding

Memes are enriched with:

* Description
* Template information
* Humor explanation
* Categories
* Contextual metadata

### 2. Embedding Generation

Embeddings are generated using models accessed through OpenRouter.

Each meme is converted into a vector representation that captures semantic meaning and humor context.

### 3. Vector Storage

Embeddings are stored in NeonDB (PostgreSQL) using pgvector.

This enables efficient similarity search across the meme corpus.

### 4. Retrieval

When a user provides preferences or context:

* Input is converted into embeddings
* Similarity search retrieves relevant memes
* Retrieved memes are ranked and filtered

### 5. Context Construction

Relevant memes are transformed into structured retrieval context that can later be used by the meme generation pipeline.

---

## Technical Stack

### Backend

* TypeScript
* Node.js
* Fastify

### Database

* NeonDB (PostgreSQL)
* pgvector

### AI & Retrieval

* OpenRouter
* Vector Embeddings
* Semantic Search
* Retrieval-Augmented Generation (RAG)
* AI SDK

---

## Engineering Challenges

* Representing meme humor using embeddings
* Capturing semantic similarity beyond keywords
* Building scalable vector search pipelines
* Personalizing humor retrieval
* Constructing meaningful retrieval context
* Balancing retrieval quality and performance

---

## Future Roadmap

* Multimodal meme generation
* User-specific humor profiles
* Feedback-driven retrieval ranking
* Meme quality evaluation
* Generation analytics
* Larger meme corpus

---

## Author

Mayank Kulkarni

An exploration of Retrieval-Augmented Generation (RAG), vector databases, semantic search, and personalized AI content systems.
