
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../member1/context/useAuth";
import { collaborationApi, messageApi } from "./member4Api";
import "./member4.css";

export default function MessagesPage() {
  const { user } = useAuth();
  const isBrand = user?.role === "BRAND";

  const [collaborations, setCollaborations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const getList = (response) => {
    const data = response.data?.data;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.messages)) return data.messages;
    if (Array.isArray(data?.collaborations)) return data.collaborations;
    return [];
  };

  const loadCollaborations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = isBrand
        ? await collaborationApi.getBrand()
        : await collaborationApi.getCreator();

      const list = getList(response);
      setCollaborations(list);

      if (list.length > 0) {
        setSelectedId((current) =>
          list.some((item) => item._id === current)
            ? current
            : list[0]._id
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load collaborations."
      );
    } finally {
      setLoading(false);
    }
  }, [isBrand]);

  const loadMessages = useCallback(async () => {
    if (!selectedId) {
      setMessages([]);
      return;
    }

    try {
      setError("");

      const response = await messageApi.getAll(selectedId);
      setMessages(getList(response));

      await messageApi.markAsRead(selectedId);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load messages."
      );
    }
  }, [selectedId]);

  useEffect(() => {
    loadCollaborations();
  }, [loadCollaborations]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleSend = async (event) => {
    event.preventDefault();

    if (!content.trim() || !selectedId) return;

    try {
      setSending(true);
      setError("");

      await messageApi.send(selectedId, content.trim());
      setContent("");

      await loadMessages();
    } catch (err) {
      setError(err.response?.data?.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const currentUserId = user?._id || user?.id;

  return (
    <main className="m4-page">
      <header className="m4-heading">
        <div>
          <span className="m4-eyebrow">BRANDIT WORKSPACE</span>
          <h1>Messages</h1>
          <p>Communicate with your collaboration partners.</p>
        </div>
      </header>

      {error && <div className="m4-error">{error}</div>}

      {loading ? (
        <div className="m4-empty-card">Loading conversations...</div>
      ) : collaborations.length === 0 ? (
        <div className="m4-empty-card">
          <h3>No conversations yet</h3>
          <p>Create or join a collaboration to start messaging.</p>
        </div>
      ) : (
        <section className="m4-chat">
          <aside className="m4-chat-sidebar">
            <h2>Conversations</h2>

            {collaborations.map((item) => (
              <button
                type="button"
                key={item._id}
                className={`m4-chat-contact ${
                  selectedId === item._id ? "selected" : ""
                }`}
                onClick={() => setSelectedId(item._id)}
              >
                <strong>{item.title || "Collaboration"}</strong>
                <span>
                  {item.status || "Partnership"}
                </span>
              </button>
            ))}
          </aside>

          <div className="m4-chat-window">
            <div className="m4-chat-header">
              <h2>
                {collaborations.find((item) => item._id === selectedId)?.title ||
                  "Conversation"}
              </h2>
              <span>Collaboration chat</span>
            </div>

            <div className="m4-chat-messages">
              {messages.length === 0 ? (
                <div className="m4-empty-card">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((message) => {
                  const senderId =
                    message.senderId?._id || message.senderId;

                  const isMine =
                    String(senderId) === String(currentUserId);

                  return (
                    <div
                      key={message._id}
                      className={`m4-message ${
                        isMine ? "mine" : "received"
                      }`}
                    >
                      <p>{message.content}</p>
                      <span>
                        {message.createdAt
                          ? new Date(message.createdAt).toLocaleString()
                          : ""}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form className="m4-chat-form" onSubmit={handleSend}>
              <input
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Write a message..."
                maxLength={2000}
                required
              />

              <button
                type="submit"
                className="m4-btn-primary"
                disabled={sending || !content.trim()}
              >
                {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}
