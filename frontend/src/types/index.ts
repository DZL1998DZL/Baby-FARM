export interface User {
    id: number;
    username: string;
    role: string;
}

export interface UserStock {
    id: number;
    user_id: number;
    ticker: string;
    name: string;
}

export interface Attachment {
    id: number;
    original_filename: string;
    file_path: string;
}

export interface InvestmentAction {
    id: number;
    user_id: number;
    ticker: string;
    title: string;
    action_type: string;
    stock_tag?: string;
    conclusion: string;
    facts_and_logic: string;
    created_at: string;
    attachments: Attachment[];
    user: User;
}

export interface WorkPlan {
    id: number;
    user_id: number;
    target_date: string;
    title: string;
    plan_type?: string;
    created_at: string;
}

export interface MarketData {
    date: string;
    close: number;
    volume: number;
}
