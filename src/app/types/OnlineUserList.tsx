export interface OnlineUserList {
    response_code: string;
    message:       string;
    online_user:   OnlineUser[];
    status:        string;
}

export interface OnlineUser {
    user_id:  number;
    username: string;
}