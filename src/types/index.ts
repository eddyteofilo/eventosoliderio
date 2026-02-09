export interface Event {
    id: string;
    name: string;
    description: string | null;
    event_date: string;
    observations: string | null;
    is_active: boolean;
    slug?: string; // Optional because EventPublic uses a subset that doesn't explicitly require it in the interface but the data might have it
}

export interface Contribution {
    id: string;
    full_name: string;
    phone?: string; // Optional because EventPublic uses a view without phone
    contribution: string;
    category: string;
    organizer_note?: string | null; // Optional/extra fields
    created_at?: string;
    event_id?: string;
}
