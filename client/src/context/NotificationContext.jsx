import React, { createContext, useContext, useState, useEffect } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { toast } from 'react-toastify';
import api from '../utils/api';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Fetch history
        api.get('/alerts').then(res => {
            setNotifications(res.data);
        }).catch(err => console.error("History fetch failed", err));

        const socket = new SockJS('http://localhost:8081/ws-notifications');
        const stompClient = Stomp.over(socket);
        stompClient.debug = null;

        stompClient.connect({}, (frame) => {
            stompClient.subscribe('/topic/alerts', (notification) => {
                const payload = JSON.parse(notification.body);
                addNotification(payload);
                toast.info(`New Alert: ${payload.title}`);
            });
        }, (error) => {
            console.error('WebSocket error: ' + error);
        });

        return () => {
            if (stompClient) stompClient.disconnect();
        };
    }, []);

    const addNotification = (notif) => {
        setNotifications((prev) => [notif, ...prev].slice(0, 50));
        setUnreadCount((prev) => prev + 1);
    };

    const clearUnread = () => setUnreadCount(0);

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, clearUnread }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationContext);
