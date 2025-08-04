export type IssueStatus = 'backlog' | 'In Progress' | 'Done';
export type IssuePriority = 'low' | 'medium' | 'high';
export type Id = string | number;
export interface Issue {
    id: Id,
    title: string,
    status: string,
    priority: string,
    severity: number,
    createdAt: string,
    assignee: string,
    tags: string[]
}
export type Column ={
    id: Id;
    title: string;
    status?: string;
}
