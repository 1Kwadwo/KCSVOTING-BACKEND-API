/**
 * KCS Voting System WebSocket Client
 * A JavaScript client library for real-time voting updates
 */

class KCSVotingWebSocketClient {
    constructor(options = {}) {
        this.serverUrl = options.serverUrl || 'http://localhost:3000';
        this.namespace = options.namespace || '/voting';
        this.token = options.token || null;
        this.socket = null;
        this.eventId = null;
        this.institutionId = null;
        this.isConnected = false;
        
        // Event callbacks
        this.callbacks = {
            onConnect: null,
            onDisconnect: null,
            onError: null,
            onVoteUpdate: null,
            onVoteCountsUpdate: null,
            onEventStatusUpdate: null,
            onSystemNotification: null
        };
    }

    /**
     * Connect to the WebSocket server
     */
    connect(token = null) {
        if (token) {
            this.token = token;
        }

        if (!this.token) {
            throw new Error('JWT token is required for connection');
        }

        if (this.socket) {
            this.disconnect();
        }

        // Import socket.io dynamically if not available
        if (typeof io === 'undefined') {
            throw new Error('Socket.IO library not loaded. Please include socket.io client script.');
        }

        this.socket = io(`${this.serverUrl}${this.namespace}`, {
            auth: {
                token: this.token
            }
        });

        this.setupEventListeners();
    }

    /**
     * Setup WebSocket event listeners
     */
    setupEventListeners() {
        this.socket.on('connect', () => {
            this.isConnected = true;
            if (this.callbacks.onConnect) {
                this.callbacks.onConnect();
            }
        });

        this.socket.on('disconnect', () => {
            this.isConnected = false;
            if (this.callbacks.onDisconnect) {
                this.callbacks.onDisconnect();
            }
        });

        this.socket.on('error', (error) => {
            if (this.callbacks.onError) {
                this.callbacks.onError(error);
            }
        });

        this.socket.on('joined_event', (data) => {
            console.log('Joined event:', data);
        });

        this.socket.on('left_event', (data) => {
            console.log('Left event:', data);
        });

        this.socket.on('vote_update', (data) => {
            if (this.callbacks.onVoteUpdate) {
                this.callbacks.onVoteUpdate(data);
            }
        });

        this.socket.on('vote_counts_update', (data) => {
            if (this.callbacks.onVoteCountsUpdate) {
                this.callbacks.onVoteCountsUpdate(data);
            }
        });

        this.socket.on('event_status_update', (data) => {
            if (this.callbacks.onEventStatusUpdate) {
                this.callbacks.onEventStatusUpdate(data);
            }
        });

        this.socket.on('system_notification', (data) => {
            if (this.callbacks.onSystemNotification) {
                this.callbacks.onSystemNotification(data);
            }
        });
    }

    /**
     * Disconnect from the WebSocket server
     */
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
        }
    }

    /**
     * Join an event room to receive real-time updates
     */
    joinEvent(eventId) {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to WebSocket server');
        }

        this.eventId = eventId;
        this.socket.emit('join_event', { eventId });
    }

    /**
     * Leave the current event room
     */
    leaveEvent() {
        if (this.socket && this.eventId) {
            this.socket.emit('leave_event', { eventId: this.eventId });
            this.eventId = null;
        }
    }

    /**
     * Join an institution room
     */
    joinInstitution(institutionId) {
        if (!this.socket || !this.isConnected) {
            throw new Error('Not connected to WebSocket server');
        }

        this.institutionId = institutionId;
        this.socket.emit('join_institution', { institutionId });
    }

    /**
     * Set event callbacks
     */
    on(event, callback) {
        if (this.callbacks.hasOwnProperty(event)) {
            this.callbacks[event] = callback;
        } else {
            throw new Error(`Unknown event: ${event}`);
        }
    }

    /**
     * Get connection status
     */
    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            eventId: this.eventId,
            institutionId: this.institutionId
        };
    }
}

/**
 * React Hook for WebSocket integration
 */
function useKCSVotingWebSocket(options = {}) {
    const [client] = useState(() => new KCSVotingWebSocketClient(options));
    const [isConnected, setIsConnected] = useState(false);
    const [voteCounts, setVoteCounts] = useState([]);
    const [recentVotes, setRecentVotes] = useState([]);

    useEffect(() => {
        client.on('onConnect', () => setIsConnected(true));
        client.on('onDisconnect', () => setIsConnected(false));
        client.on('onVoteUpdate', (data) => {
            setRecentVotes(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 votes
        });
        client.on('onVoteCountsUpdate', (data) => {
            setVoteCounts(data.voteCounts || []);
        });

        return () => {
            client.disconnect();
        };
    }, [client]);

    const connect = useCallback((token) => {
        client.connect(token);
    }, [client]);

    const disconnect = useCallback(() => {
        client.disconnect();
    }, [client]);

    const joinEvent = useCallback((eventId) => {
        client.joinEvent(eventId);
    }, [client]);

    const leaveEvent = useCallback(() => {
        client.leaveEvent();
    }, [client]);

    return {
        client,
        isConnected,
        voteCounts,
        recentVotes,
        connect,
        disconnect,
        joinEvent,
        leaveEvent
    };
}

/**
 * Vue.js Composable for WebSocket integration
 */
function useKCSVotingWebSocket(options = {}) {
    const client = ref(new KCSVotingWebSocketClient(options));
    const isConnected = ref(false);
    const voteCounts = ref([]);
    const recentVotes = ref([]);

    onMounted(() => {
        client.value.on('onConnect', () => isConnected.value = true);
        client.value.on('onDisconnect', () => isConnected.value = false);
        client.value.on('onVoteUpdate', (data) => {
            recentVotes.value = [data, ...recentVotes.value.slice(0, 9)];
        });
        client.value.on('onVoteCountsUpdate', (data) => {
            voteCounts.value = data.voteCounts || [];
        });
    });

    onUnmounted(() => {
        client.value.disconnect();
    });

    const connect = (token) => {
        client.value.connect(token);
    };

    const disconnect = () => {
        client.value.disconnect();
    };

    const joinEvent = (eventId) => {
        client.value.joinEvent(eventId);
    };

    const leaveEvent = () => {
        client.value.leaveEvent();
    };

    return {
        client,
        isConnected,
        voteCounts,
        recentVotes,
        connect,
        disconnect,
        joinEvent,
        leaveEvent
    };
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        KCSVotingWebSocketClient,
        useKCSVotingWebSocket
    };
} else if (typeof window !== 'undefined') {
    window.KCSVotingWebSocketClient = KCSVotingWebSocketClient;
    window.useKCSVotingWebSocket = useKCSVotingWebSocket;
}

