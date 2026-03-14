import { MdAttachFile, MdSend } from "react-icons/md";
import React, { useEffect, useState, useRef } from "react";
import useChatContext from "../context/ChatContext";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { BASE_URL } from "../config/AxiosHelper";
import { getMessages } from "../services/RoomService";
import { timeAgo } from "../config/helper";

const ChatPage = () => {
  const {
    roomId,
    currentUser,
    connected,
    setConnected,
    setRoomId,
    setCurrentUser,
  } = useChatContext();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const chatBoxRef = useRef(null);
  const [stomClient, setStompClient] = useState(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTo({
        top: chatBoxRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  // Load old messages
  useEffect(() => {
    if (!connected) return;
    async function loadMessages() {
      try {
        const res = await getMessages(roomId);
        setMessages(res);
      } catch (err) {
        console.log(err);
        toast.error("Failed to load messages");
      }
    }
    loadMessages();
  }, [connected, roomId]);

  // Setup WebSocket
  useEffect(() => {
    if (!connected) return;

    const client = Stomp.over(() => new SockJS(`${BASE_URL}/chat`));

    //{} is for header. and onConnectCallback
    client.connect({}, () => {
      setStompClient(client);
      toast.success("Connected ✅");

      client.subscribe(`/topic/room/${roomId}`, (message) => {
        const newMessage = JSON.parse(message.body);
        setMessages((prev) => [...prev, newMessage]);
      });
    });

    return () => {
      if (client) client.disconnect();
    };
  }, [connected, roomId]);

  // Send message
  const sendMessage = async () => {
    if (!stomClient || !connected) return;

    // Handle file upload
    if (file) {
      try {
        setUploading(true);
        const formData = new FormData();//it is used to send files in the format that backend can understand.
        formData.append("file", file);
        formData.append("sender", currentUser);

        const res = await fetch(`${BASE_URL}/api/v1/upload/${roomId}`, {
          method: "POST",
          body: formData,
        });

        if (!res.ok) throw new Error("File upload failed");

        await res.json(); // backend broadcasts automatically
        setFile(null);
        setUploading(false);
        toast.success("File uploaded ✅");
      } catch (err) {
        console.error(err);
        setUploading(false);
        toast.error("File upload failed ❌");
      }
      return;
    }

    // Handle text message
    if (input.trim()) {
      const message = {
        sender: currentUser,
        content: input,
        roomId,
        contentType: "text",
        timeStamp: new Date(),
      };
      //{} is for headers
      stomClient.send(
        `/app/sendMessage/${roomId}`,
        {},
        JSON.stringify(message)
      );
      setInput("");
    }
  };

  // Logout safely
  const handleLogout = () => {
    if (stomClient) {
      try {
        stomClient.disconnect();
      } catch (err) {
        console.log("Error disconnecting STOMP:", err);
      }
    }
    setConnected(false);
    setRoomId("");
    setCurrentUser("");
    toast.success("Disconnected ✅");
    navigate("/");
  };

  return (
    <div>
      {/* Header */}
      <header className="fixed top-0 left-0 w-full h-20 z-20 dark:bg-gray-900 dark:border-b dark:border-gray-700 py-5 shadow flex justify-around items-center">
        <div>
          <h1 className="text-xl font-semibold">
            Room: <span>{roomId}</span>
          </h1>
        </div>
        <div>
          <h1 className="text-xl font-semibold">
            User: <span>{currentUser}</span>
          </h1>
        </div>
        <div>
          <button
            onClick={handleLogout}
            className="dark:bg-red-500 dark:hover:bg-red-700 px-3 py-2 rounded-full"
          >
            Leave Room
          </button>
        </div>
      </header>

      {/* Messages */}
      <main
        ref={chatBoxRef}
        className="fixed top-20 bottom-20 left-0 right-0 w-full max-w-2xl mx-auto overflow-y-auto dark:bg-slate-600 py-10 px-10 text-left"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.sender === currentUser ? "justify-end" : "justify-start"
            } mb-4`}
          >
            <div
              className={`my-2 ${
                msg.sender === currentUser ? "bg-green-800" : "bg-gray-800"
              } p-2 max-w-xs rounded`}
            >
              <div className="flex flex-row">
                <img
                  className="h-10 w-10 mr-2"
                  src="https://avatar.iran.liara.run/public/43"
                  alt="avatar"
                />
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-bold">{msg.sender}:</p>

                  {/* Text */}
                  {msg.contentType === "text" && (
                    <p className="text-sm">{msg.content}</p>
                  )}

                  {/* Image with download */}
                  {msg.contentType === "image" && (
                    <a
                      href={msg.fileUrl || msg.content}
                      download={msg.fileName || "image"}
                    >
                      <img
                        src={msg.fileUrl || msg.content}
                        alt="sent"
                        className="rounded max-w-[200px] max-h-[200px]"
                      />
                    </a>
                  )}

                  {/* File with download */}
                  {msg.contentType === "file" && (
                    <a
                      href={msg.fileUrl || msg.content}
                      download={msg.fileName || "file"}
                      className="text-blue-400 underline"
                    >
                      📎 {msg.fileName}
                    </a>
                  )}

                  <p className="text-xs text-gray-400">
                    {timeAgo(msg.timeStamp)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </main>

      {/* Input */}
      <div className="fixed bottom-2 left-0 right-0">
        <div className="flex items-center gap-3 w-full max-w-2xl mx-auto dark:bg-gray-900 rounded-full p-2 shadow">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            type="text"
            placeholder="Type your message..."
            className="flex-1 bg-transparent dark:bg-gray-800 border-none px-4 py-2 rounded-full focus:outline-none"
          />

          <input
            type="file"
            id="fileInput"
            className="hidden"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <button
            onClick={() => document.getElementById("fileInput").click()}
            className="dark:bg-purple-600 hover:dark:bg-green-700 h-10 w-10 flex justify-center items-center rounded-full text-white"
          >
            <MdAttachFile size={20} />
          </button>

          <button
            onClick={sendMessage}
            disabled={uploading}
            className="dark:bg-green-600 hover:dark:bg-green-700 h-10 w-10 flex justify-center items-center rounded-full text-white"
          >
            <MdSend size={20} />
          </button>
        </div>

        {/* File preview */}
        {file && (
          <div className="max-w-2xl mx-auto p-2 flex gap-3 items-center">
            {file.type.startsWith("image") && (
              <img
                src={URL.createObjectURL(file)}
                alt="preview"
                className="w-20 h-20 object-cover rounded"
              />
            )}
            <p className="text-sm">{file.name}</p>
            <button
              onClick={() => setFile(null)}
              className="text-red-400 text-xs"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
