import React from 'react';
import ChatBot from 'react-chatbotify';
import { sendChatMessage } from '../services/featureService';

const ChatWidget = () => {
    const flow = {
        start: {
            message: "Hello! I'm your HR Assistant. Ask me anything about company policies.",
            path: "loop"
        },
        loop: {
            message: async (params) => {
                try {
                    const data = await sendChatMessage(params.userInput);
                    return data.answer;
                } catch (error) {
                    console.error('Chat error:', error);
                    return "Sorry, I encountered an error. Please try again.";
                }
            },
            path: "loop"
        }
    };

    const settings = {
        general: {
            primaryColor: "#6366f1",
            secondaryColor: "#4f46e5",
            fontFamily: "Inter, system-ui, sans-serif",
        },
        chatHistory: {
            storageKey: "policypal_chat"
        },
        header: {
            title: "HR AI Assistant",
            showAvatar: true,
            avatar: "💬"
        },
        chatButton: {
            icon: "💬"
        },
        tooltip: {
            mode: "CLOSE",
            text: "Ask me about policies!"
        }
    };

    const styles = {
        chatButtonStyle: {
            background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
            boxShadow: "0 4px 12px rgba(99, 102, 241, 0.4)"
        },
        headerStyle: {
            background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
            color: "#ffffff"
        },
        chatWindowStyle: {
            borderRadius: "16px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)"
        }
    };

    return (
        <ChatBot
            flow={flow}
            settings={settings}
            styles={styles}
        />
    );
};

export default ChatWidget;
