
import { useState } from "react";
import "./Chatbot.css";

const API_URL = "https://cake-shop-api-7m13.onrender.com/chatbot/chat";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Hello! Welcome to our Cake Shop. How can I help you today? 🎂"
    }
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const previousHistory = messages.slice(1).map((item) => ({
      role: item.role,
      text: item.text
    }));

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage,
          history: previousHistory
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || `Server error: ${response.status}`
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: result.reply || "Sorry, I could not generate a reply."
        }
      ]);

    } catch (error) {
      console.error("Chatbot API Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "Sorry! I am unable to connect right now. Please try again."
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-container">

      {isOpen && (
        <div className="chatbot-window">

          <div className="chatbot-header">
            <div>
              <h3>Cake Shop AI 🎂</h3>
              <span>Ask me anything!</span>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="chatbot-messages">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${
                  item.role === "user"
                    ? "user-message"
                    : "bot-message"
                }`}
              >
                {item.text}
              </div>
            ))}

            {loading && (
              <div className="chat-message bot-message">
                Typing...
              </div>
            )}

          </div>

          <form
            className="chatbot-input"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              {loading ? "..." : "Send"}
            </button>
          </form>

        </div>
      )}

      <button
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open AI Chatbot"
      >
        {isOpen ? "×" : "💬"}
      </button>

    </div>
  );
}

export default Chatbot;
