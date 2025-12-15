// Configuration
const BACKEND_URL = 'http://localhost:8000'; // Change to your backend URL
let conversationHistory = [];

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const clearChatButton = document.getElementById('clearChat');
const typingIndicator = document.getElementById('typingIndicator');
const suggestionButtons = document.querySelectorAll('.suggestion-btn');

// Auto-expand textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// Send message on button click
sendButton.addEventListener('click', sendMessage);

// Send message on Enter (but allow Shift+Enter for new line)
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Suggestion buttons
suggestionButtons.forEach(button => {
    button.addEventListener('click', function() {
        userInput.value = this.textContent;
        sendMessage();
    });
});

// Clear chat
clearChatButton.addEventListener('click', function() {
    if (confirm('Are you sure you want to clear the chat history?')) {
        conversationHistory = [];
        chatMessages.innerHTML = `
            <div class="message bot-message">
                <div class="avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="content">
                    <div class="sender">MS Tech Assistant</div>
                    <p>Chat cleared! How can I help you with mstech.ai today?</p>
                </div>
            </div>
        `;
        addMessageToChat('bot', 'Chat cleared! How can I help you with mstech.ai today?');
    }
});

// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    addMessageToChat('user', message);
    
    // Clear input
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Show typing indicator
    typingIndicator.style.display = 'block';
    
    try {
        // Prepare request
        const requestBody = {
            message: message,
            conversation_history: conversationHistory
        };
        
        // Send to backend
        const response = await fetch(`${BACKEND_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Hide typing indicator
        typingIndicator.style.display = 'none';
        
        // Add bot response to chat
        addMessageToChat('bot', data.reply);
        
        // Update conversation history
        conversationHistory.push(
            { role: 'user', content: message },
            { role: 'assistant', content: data.reply }
        );
        
        // Keep history manageable (last 10 messages)
        if (conversationHistory.length > 20) {
            conversationHistory = conversationHistory.slice(-20);
        }
        
    } catch (error) {
        typingIndicator.style.display = 'none';
        console.error('Error:', error);
        
        addMessageToChat('bot', 
            'Sorry, I encountered an error. Please try again or check if the backend server is running.');
    }
}

// Add message to chat UI
function addMessageToChat(sender, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatarIcon = sender === 'user' ? 'fas fa-user' : 'fas fa-robot';
    const senderName = sender === 'user' ? 'You' : 'MS Tech Assistant';
    
    // Format content with line breaks
    const formattedContent = content.replace(/\n/g, '<br>');
    
    messageDiv.innerHTML = `
        <div class="avatar">
            <i class="${avatarIcon}"></i>
        </div>
        <div class="content">
            <div class="sender">${senderName}</div>
            <p>${formattedContent}</p>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Initialize chat with welcome message if empty
if (conversationHistory.length === 0) {
    conversationHistory.push({
        role: 'assistant',
        content: 'Hello! I\'m your MS Tech Assistant. How can I help you with mstech.ai today?'
    });
}