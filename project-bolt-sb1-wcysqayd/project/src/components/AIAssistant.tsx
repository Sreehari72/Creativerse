import { useState } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm Shree, your AI learning assistant. How can I help you today?",
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(inputMessage),
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 1000);
  };

  const generateBotResponse = (userInput: string) => {
    const input = userInput.toLowerCase();

    if (input.includes('hello') || input.includes('hi')) {
      return "Hello! I'm here to help you with your learning journey. Feel free to ask me anything about your courses, assignments, or general questions!";
    }

    if (input.includes('help') || input.includes('what can you do')) {
      return "I can help you with:\n\n• Explaining course concepts simply\n• Answering doubts about your lessons\n• Providing personalized examples\n• Generating practice questions\n• Summarizing content\n• Code generation and debugging\n• Assignment assistance\n\nWhat would you like help with?";
    }

    if (input.includes('course') || input.includes('progress')) {
      return "To view your course progress, check your Student Dashboard. You can see all your enrolled courses, completion percentages, and earned certificates there!";
    }

    if (input.includes('assignment')) {
      return "For weekly assignments, you have unlimited attempts. However, the final project has a maximum of 3 attempts, so make sure to review your work carefully before submitting!";
    }

    if (input.includes('certificate')) {
      return "You'll earn a certificate once you complete all course modules and pass the final assignment. Keep up the great work!";
    }

    if (input.includes('code') || input.includes('programming')) {
      return "I can help you with coding! Share your code snippet or describe what you're trying to build, and I'll assist you with explanations, debugging, or writing new code.";
    }

    return "That's a great question! While I'm a demo AI assistant, in a production environment, I would provide detailed, context-aware responses based on your current course content and learning progress. Is there anything specific about the platform I can help you with?";
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center group z-50"
        >
          <Sparkles className="w-7 h-7 text-white group-hover:rotate-12 transition-transform" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 animate-slideUp">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="text-white">
                <h3 className="font-bold">Shree</h3>
                <p className="text-xs opacity-90">AI Learning Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.isBot
                      ? 'bg-gray-100 text-gray-800'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.isBot ? 'text-gray-500' : 'text-white/70'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask Shree anything..."
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none text-sm"
              />
              <button
                onClick={handleSendMessage}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-3 rounded-lg hover:shadow-lg transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
