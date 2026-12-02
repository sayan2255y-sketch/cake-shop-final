
import { useState } from "react";
import "./Chatbot.css";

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

    if (!message.trim() || loading) return;

    const userMessage = message.trim();
    const updatedMessages = [
      ...messages,
      { role: "user", text: userMessage }
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/chatbot/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: userMessage,
            history: messages.slice(1).map((item) => ({
              role: item.role,
              text: item.text
            }))
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "model", text: result.reply }
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "model",
          text: "Sorry! I am unable to connect right now. Please try again."
        }
      ]);

      console.error("Chatbot error:", error);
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

            <button onClick={() => setIsOpen(false)}>
              ×
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${item.role === "user" ? "user-message" : "bot-message"}`}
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

          <form className="chatbot-input" onSubmit={sendMessage}>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
            />

            <button type="submit" disabled={loading}>
              Send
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
