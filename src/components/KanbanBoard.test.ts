import { Issue } from "../types";

function sortTasks(tasks: Issue[]) {
    return [...tasks].sort((a, b) => b.severity - a.severity);
}

test("sortTasks sorts by priority descending", () => {
    const tasks = [
        { id: 1, title: "A", severity: 2 },
        { id: 2, title: "B", severity: 5 },
        { id: 3, title: "C", severity: 1 },
    ] as unknown as Issue[];
    const sorted = sortTasks(tasks);
    expect(sorted[0].priority).toBe(5);
    expect(sorted[1].priority).toBe(2);
    expect(sorted[2].priority).toBe(1);
});