# 🚜 Krishi Sakha AI: Developer Instruction Guide

## 🌟 Overview
Krishi Sakha AI is a high-fidelity, multimodal agricultural advisory platform designed to empower Indian farmers with real-time AI guidance, pest identification, and market intelligence via Web and WhatsApp.

---

## 🛠️ Tech Stack
- **Frontend**: Next.js 14+, Tailwind CSS, Lucide Icons, Framer Motion.
- **Backend**: NestJS (Node.js framework), Prisma ORM.
- **Database**: PostgreSQL with **PGVector** extension.
- **AI Engine**: Google Gemini 1.5 Pro (Multimodal) & Text-Embedding-004.
- **Messaging**: Meta WhatsApp Cloud API.

---

## 🚀 Setting Up the Development Environment

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL (v15+) with PGVector installed.
- Meta Developer Account (for WhatsApp).
- Google AI Studio API Key (Gemini).

### 2. Database Configuration
1. Install **PGVector** on your local PostgreSQL:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
2. Configure your `.env` in the `backend` folder:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/krishi_sakha?schema=public"
   GEMINI_API_KEY="your_api_key"
   WHATSAPP_API_TOKEN="your_meta_token"
   WHATSAPP_WEBHOOK_VERIFY_TOKEN="your_secret_verify_token"
   ```
3. Run migrations and generate the Prisma client:
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

### 3. Backend Setup (NestJS)
```bash
cd backend
npm install
npm run start:dev
```
The server will run on `http://localhost:3001`.

### 4. Frontend Setup (Next.js)
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:3000`.

---

## 🧠 Core Systems

### 1. Neural Chat Brain (`ChatBrainService`)
- Coordinates between RAG (Retrieval Augmented Generation), Vision Analysis, and Market Data.
- **Location**: `backend/src/chat/chat-brain/chat-brain.service.ts`

### 2. WhatsApp Integration
- Uses the Meta Cloud API for real-time messaging.
- Supports **Multimodal Analysis**: When a user sends an image, the system handles the media download and passes it to the AI for diagnosis.
- **Webhook**: `POST /whatsapp/webhook`
- **Verification**: `GET /whatsapp/webhook`

### 3. Continuous Learning Module
- Tracks user queries and product clicks to build a regional interest map.
- **Tables**: `user_interactions`, `product_interactions`.

---

## 🔧 Component Guide

### 📂 Backend Structure
- `/src/chat`: The core advisory engine.
- `/src/whatsapp`: Integration with Meta.
- `/src/intelligence`: Hyperlocal trend detection.
- `/src/learning`: Interaction logging and feedback loop.
- `/src/gemini`: Wrapper for Google AI services.

### 📂 Frontend Structure
- `/src/app/admin`: Premium admin telemetry dashboard.
- `/src/components/Chat`: Real-time chat interface.
- `/public`: Brand assets (Logo, Favicons).

---

## 📡 WhatsApp Webhook Deployment
To test WhatsApp locally:
1. Use **Ngrok** to create a public URL: `ngrok http 3001`
2. In Meta Developer Console, set the Webhook URL to: `https://your-ngrok-url/whatsapp/webhook`
3. Use the `WHATSAPP_WEBHOOK_VERIFY_TOKEN` defined in your `.env`.

---

## 🧪 Testing instructions
- **Web Chat**: Open `http://localhost:3000` and start a conversation.
- **Image Analysis**: Upload a crop photo in the chat to trigger Gemini Vision.
- **Admin Dashboard**: Visit `http://localhost:3000/admin` to see regional analytics.

---

## 🛡️ Security & Roles
- **user**: Standard farmer access.
- **admin**: Access to Krishi Command (Telemetry).
- **dealer**: Access to lead management (Marketplace).

---

© 2026 Krishi Sakha AI Foundation. _Empowering the hands that feed the nation._





2W%qEBv#U2?Frj4