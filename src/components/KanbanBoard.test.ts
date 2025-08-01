import { Issue } from "../types";

function sortTasks(tasks: Issue[]) {
    return [...tasks].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

test("sortTasks sorts by priority descending", () => {
    const tasks = [
        { id: 1, content: "A", priority: 2 },
        { id: 2, content: "B", priority: 5 },
        { id: 3, content: "C", priority: 1 },
    ] as Issue[];
    const sorted = sortTasks(tasks);
    expect(sorted[0].priority).toBe(5);
    expect(sorted[1].priority).toBe(2);
    expect(sorted[2].priority).toBe(1);
});