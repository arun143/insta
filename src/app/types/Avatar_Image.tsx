export interface Avtar {
    response_code: string;
    message:      string;
    status:       string;
    all_avtar:     AllAvtar[];
}

export interface AllAvtar {
    id:     string;
    gender: string;
    image:  string;
    status: string;
}
