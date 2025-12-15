# MSTech.AI Chatbot

A full-stack chatbot for mstech.ai website powered by DeepSeek API.

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js (optional, for frontend hosting)
- DeepSeek API key

### 1. Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
# Edit .env file with your API key
echo "DEEPSEEK_API_KEY=your_key_here" > .env
echo "DEEPSEEK_BASE_URL=https://api.deepseek.com" >> .env

# Run backend server
python app.py