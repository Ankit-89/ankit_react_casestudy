export type IssueStatus = 'Backlog' | 'In Progress' | 'Done';
export type IssuePriority = 'low' | 'medium' | 'high';
export type Id = string | number;
export interface Issue {
     id: Id;
    content: string;
    status: "backlog" | "inprogress" | "done";
    priority?: number; // Add this
}
export type Column ={
    id: Id;
    title: string;
    status?: string;
}
