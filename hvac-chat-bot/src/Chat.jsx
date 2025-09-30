import { useState } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';

export default function RAGChatbot() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAskedQuestion, setHasAskedQuestion] = useState(false);

  const askQuestion = async () => {
    if (!question.trim() || isLoading || hasAskedQuestion) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: question,
      timestamp: new Date()
    };

    setMessages([userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch('https://hvac-backend.azurewebsites.net/api/v1/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question.trim(),
          top_k: 6
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const botMessage = {
          id: Date.now() + 1,
          type: 'bot',
          content: data.answer,
          sources: data.sources,
          num_sources: data.num_sources,
          timestamp: new Date()
        };

        setMessages([userMessage, botMessage]);
        setHasAskedQuestion(true);
      } else {
        const errorMessage = {
          id: Date.now() + 1,
          type: 'bot',
          content: `Sorry, I encountered an error: ${data.error || 'Something went wrong'}`,
          isError: true,
          timestamp: new Date()
        };

        setMessages([userMessage, errorMessage]);
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Sorry, I couldn\'t connect to the server. Please make sure the API is running on http://localhost:5000',
        isError: true,
        timestamp: new Date()
      };

      setMessages([userMessage, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setQuestion('');
    setHasAskedQuestion(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4">
          <div className="flex items-center space-x-2">
            <Bot className="w-6 h-6" />
            <h1 className="text-xl font-semibold">HVAC Assistant</h1>
          </div>
          <p className="text-blue-100 text-sm mt-1">Ask me anything about HVAC systems</p>
        </div>

        {/* Chat Messages */}
        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !isLoading && (
            <div className="text-center text-gray-500 py-8">
              <Bot className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium mb-2">Welcome to HVAC Assistant!</p>
              <p className="text-sm">Ask me a question about HVAC systems and I'll help you find the answer.</p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-blue-600 text-white'
                    : message.isError
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <div className="flex items-start space-x-2">
                  {message.type === 'bot' && (
                    <Bot className={`w-4 h-4 mt-1 flex-shrink-0 ${message.isError ? 'text-red-600' : 'text-blue-600'}`} />
                  )}
                  {message.type === 'user' && (
                    <User className="w-4 h-4 mt-1 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-600 mb-2">
                          Found {message.num_sources} relevant source{message.num_sources !== 1 ? 's' : ''}:
                        </p>
                        <div className="space-y-2">
                          {message.sources.map((source, index) => {
                            // Clean and format the source content
                            let cleanContent = source.content || '';
                            
                            // Remove metadata and JSON-like content
                            cleanContent = cleanContent
                              .replace(/metadata_storage_[^"]*"[^"]*"/g, '') // Remove metadata fields
                              .replace(/\{"[^"]*":[^}]*\}/g, '') // Remove JSON objects
                              .replace(/[{}"\[\]]/g, '') // Remove JSON characters
                              .replace(/,\s*,/g, ',') // Remove double commas
                              .replace(/^\s*,|,\s*$/g, '') // Remove leading/trailing commas
                              .replace(/\s+/g, ' ') // Replace multiple spaces with single space
                              .trim();
                            
                            // If content is too short or looks like metadata, show a generic message
                            if (cleanContent.length < 50 || cleanContent.includes('metadata_') || cleanContent.includes('©')) {
                              cleanContent = "Source document contains technical specifications and product information.";
                            }
                            
                            // Truncate if still too long
                            if (cleanContent.length > 200) {
                              cleanContent = cleanContent.substring(0, 200) + '...';
                            }
                            
                            return (
                              <div key={index} className="bg-white p-3 rounded border border-gray-200">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <p className="text-xs text-gray-700 leading-relaxed">
                                      {cleanContent}
                                    </p>
                                  </div>
                                  <div className="ml-3 flex-shrink-0">
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                      Relevance: {typeof source.score === 'number' ? source.score.toFixed(2) : 'N/A'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 px-4 py-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-blue-600" />
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span className="text-sm text-gray-600">Thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <div className="border-t p-4">
          {!hasAskedQuestion ? (
            <div className="space-y-3">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask me about HVAC systems..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isLoading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      askQuestion();
                    }
                  }}
                />
                <button
                  onClick={askQuestion}
                  disabled={!question.trim() || isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                ?? Try asking: "What is hot gas bypass used for?" or "What does the Cycle-LOC™ board (CS) monitor?"
              </p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                You've asked your question! This demo supports one question at a time.
              </p>
              <button
                onClick={resetChat}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              >
                Ask Another Question
              </button>
            </div>
          )}
        </div>

        {/* Status Footer */}
        <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 border-t">
          <div className="flex items-center justify-between">
            <span>Powered by Azure OpenAI & Azure Search</span>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span>Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

}


