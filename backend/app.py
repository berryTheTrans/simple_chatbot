from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from openai import OpenAI
from dotenv import load_dotenv
from prompts import SYSTEM_PROMPT
import json

# Load environment variables
load_dotenv()

app = FastAPI(title="MSTech.AI Chatbot API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DeepSeek client
client = OpenAI(
    api_key=os.getenv("DEEPSEEK_API_KEY"),
    base_url=os.getenv("DEEPSEEK_BASE_URL")
)

# Request/Response models
class ChatMessage(BaseModel):
    message: str
    conversation_history: list = []

class ChatResponse(BaseModel):
    reply: str
    model_used: str

@app.get("/")
def root():
    return {"message": "MSTech.AI Chatbot API is running"}

@app.post("/chat", response_model=ChatResponse)
async def chat(chat_msg: ChatMessage):
    try:
        # Prepare messages with system prompt
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT}
        ]
        
        # Add conversation history if provided
        if chat_msg.conversation_history:
            messages.extend(chat_msg.conversation_history)
        
        # Add current user message
        messages.append({"role": "user", "content": chat_msg.message})
        
        # Call DeepSeek API
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=messages,
            temperature=0.7,
            max_tokens=1024
        )
        
        reply = response.choices[0].message.content
        
        return ChatResponse(
            reply=reply,
            model_used="deepseek-chat"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)