export declare class AppController {
    getApiInfo(): {
        message: string;
        version: string;
        status: string;
        endpoints: {
            users: string;
            institutions: string;
            events: string;
            votes: string;
            payments: string;
            dashboard: string;
            otp: string;
            health: string;
        };
        documentation: string;
    };
    getHealth(): {
        status: string;
        timestamp: string;
        uptime: number;
    };
}
