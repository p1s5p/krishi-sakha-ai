# Krishi Sakha AI

Krishi Sakha AI is a full-stack AI-powered agriculture assistant platform designed to help farmers with crop advisory, disease identification, fertilizer recommendations, and market insights. 

It leverages **Next.js** for the frontend, **NestJS** for the backend, **PostgreSQL** for data management, **Google Gemini API** for generative AI, and the **WhatsApp Cloud API** for direct messaging communication.

---

## 🛠️ Project Structure

The project has been structured into the following key components:

- `/frontend`: Next.js (React) application featuring the Chat Interface. 
- `/backend`: NestJS application that handles the Gemini AI Service and WhatsApp Webhook Integrations.
- `/database`: Contains the `init.sql` schema file to set up PostgreSQL.
- `/nginx`: Contains the Nginx `default.conf` configuration file for reverse proxy.
- `docker-compose.yml`: Docker configuration to run the complete stack effortlessly.
- `.env.example`: Template for required environment variables.

---

## 🚀 Getting Started

### 1. Prerequisites
- Docker and Docker Compose installed on your system.
- Node.js (for local development).
- API Keys:
  - Google Gemini API Key
  - WhatsApp Cloud API Token & Phone Number ID

### 2. Environment Setup
Rename the `.env.example` file to `.env` and fill in your actual API credentials:

```bash
cp .env.example .env
```

### 3. Running with Docker
The easiest way to start the entire application (Database, Backend, Frontend, and Nginx) is using Docker Compose.

```bash
docker-compose up --build
```

### Accessing the application:
- **Frontend App**: [http://localhost](http://localhost) (Proxied via Nginx)
- **Backend API**: [http://localhost/api](http://localhost/api) (Proxied via Nginx)
- **Database**: Port `5432`

---

## 💻 Tech Stack Highlights

* **Frontend**: Next.js, React.js, Tailwind CSS
* **Backend**: Node.js, NestJS, TypeScript
* **Database**: PostgreSQL
* **AI Integration**: Google Gemini (`gemini-1.5-pro` model)
* **Messaging**: WhatsApp Cloud API via Meta
* **Deployment Orchestration**: Docker, Nginx

---

## 🤖 AI & RAG Implementation
This system includes a localized prompt engine built around Gemini. Future steps to include the RAG (Retrieval-Augmented Generation) involve adding PGVector to PostgreSQL, calculating embedding vectors of your data (crops, fertilizers), and querying similarity before hitting the Gemini API.
