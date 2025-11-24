// src/app/models/feedback.ts
export class Feedback {
    id?: number;
    id_user: number;
    id_event: number;
    content: string;
    rate: number;
    date: Date;
}