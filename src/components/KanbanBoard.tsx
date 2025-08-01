import { useState, useMemo, useEffect } from "react";
import { Column, Id, Issue } from "../types";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  useSensors,
  useSensor,
  PointerSensor,
} from "@dnd-kit/core";
import { SortableContext, arrayMove } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import TaskCard from "./TaskCard";
import IssueDetail from "./IssueDetail";
import { usePolling } from "../hooks/usePolling";
import PlusIcon from "../icons/PlusIcon";

const KanbanBoard = () => {
  const defaultColumns: Column[] = [
    { id: 1, title: "Backlog", status: "backlog" },
    { id: 2, title: "In Progress", status: "inprogress" },
    { id: 3, title: "Done", status: "done" },
  ];
  const [columns, setColumns] = useState<Column[]>(defaultColumns);
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [activeTask, setActiveTask] = useState<Issue | null>(null);
  const [tasks, setTasks] = useState<Issue[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "content">("id");
  const [recentIssues, setRecentIssues] = useState<Issue[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Issue | null>(null);
  const [pendingMove, setPendingMove] = useState<{
    task: Issue;
    prevStatus: string;
  } | null>(null);
  const [undoTimeout, setUndoTimeout] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);
  const [role, setRole] = useState<"admin" | "user">("user");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [darkMode, setDarkMode] = useState(false);

  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 3 },
    })
  );

  // Filtered tasks based on search
  const filteredTasks = useMemo(() => {
    if (!searchTerm) return tasks;
    return tasks.filter((task) =>
      task.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tasks, searchTerm]);

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
    );
  }, [filteredTasks]);

  const paginatedTasks = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedTasks.slice(start, start + pageSize);
  }, [sortedTasks, page]);

  useEffect(() => {
    // Load recent issues from localStorage
    const recentIds: Id[] = JSON.parse(
      localStorage.getItem("recentIssues") || "[]"
    );
    setRecentIssues(tasks.filter((task) => recentIds.includes(task.id)));
  }, [tasks, showSidebar]);

  usePolling(() => {
    // fetchTasks().then(setTasks);
  }, 5000);

  const generateId = () => {
    return Math.floor(Math.random() * 1000) + 1;
  };

  const createTask = () => {
    const newTask: Issue = {
      id: generateId(),
      content: `Task ${tasks.length + 1}`,
      status: "backlog",
    };
    setTasks([...tasks, newTask]);
  };

  const deleteTask = (id: Id) => {
    const newTasks = tasks.filter((task) => task.id !== id);
    setTasks(newTasks);
  };

  const accessTask = (id: Id) => {
    // Get current list from localStorage
    let recent = JSON.parse(localStorage.getItem("recentIssues") || "[]");
    // Remove if already present
    recent = recent.filter((taskId: Id) => taskId !== id);
    // Add to front
    recent.unshift(id);
    // Keep only last 5
    if (recent.length > 5) recent = recent.slice(0, 5);
    localStorage.setItem("recentIssues", JSON.stringify(recent));
  };

  const updateTask = (id: Id, content: string) => {
    accessTask(id); // Track access
    const newTasks = tasks.map((task) => {
      if (task.id !== id) return task;
      return { ...task, content };
    });
    setTasks(newTasks);
  };

  const markTaskResolved = (id: Id) => {
    setTasks((tasks) =>
      tasks.map((task) => (task.id === id ? { ...task, status: "done" } : task))
    );
    setSelectedTask(null);
  };

  const onDragStart = (event: DragStartEvent) => {
    console.log("Drag Start", event);
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column);
      return;
    }
    if (event.active.data.current?.type === "Task") {
      setActiveTask(event.active.data.current.task);
      return;
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveColumn(null);
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeTaskId = active.id;
    const overColumn = columns.find((col) => col.id === over.id);
    if (!overColumn) return;

    // Move task to new column/status
    moveTask(
      activeTaskId,
      overColumn.status as "backlog" | "inprogress" | "done"
    );
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;
    const isActiveATask = active.data.current?.type === "Task";
    const isOverATask = over.data.current?.type === "Task";

    if (!isActiveATask) return;

    // dropping a task over another task
    if (isActiveATask && isOverATask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);
        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    const isOverAColumn = over.data.current?.type === "Column";
    //dorpping a task over another coloumn
    if (isActiveATask && isOverAColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        return arrayMove(tasks, activeIndex, activeIndex);
      });
    }
  };

  const moveTask = (id: Id, newStatus: "backlog" | "inprogress" | "done") => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const prevStatus = task.status;
    // Optimistically update UI
    setTasks((tasks) =>
      tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
    setPendingMove({ task, prevStatus });

    // Simulate async save with 500ms delay
    const timeout = setTimeout(() => {
      setPendingMove(null);
    }, 10000);

    setUndoTimeout(timeout);
  };

  const undoMove = () => {
    if (pendingMove) {
      setTasks((tasks) =>
        tasks.map((t) =>
          t.id === pendingMove.task.id
            ? {
                ...t,
                status: pendingMove.prevStatus as
                  | "backlog"
                  | "inprogress"
                  | "done",
              }
            : t
        )
      );
      setPendingMove(null);
      if (undoTimeout) clearTimeout(undoTimeout);
    }
  };

  return (
    <div
      className={
        darkMode
          ? "dark bg-gray-900 text-white min-h-screen"
          : "bg-white text-white min-h-screen"
      }
    >
      <button
        onClick={() => setDarkMode((d) => !d)}
        className={`${
          darkMode ? "bg-gray-900 text-white" : "bg-white text-black"
        } absolute top-4 right-4 px-2 py-1 border rounded`}
      >
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>
      <div className="m-auto gap-2 items-center verflow-x-auto overflow-y-hidden px-[40px]">
        <div className="m-auto flex gap-2 py-4">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p-2 border rounded"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "id" | "content")}
            className="p-2 border rounded"
          >
            <option value="id">Sort by ID</option>
            <option value="content">Sort by Content</option>
          </select>
          <button
            onClick={() => {
              createTask();
            }}
            className={`${
              darkMode ? "bg-gray-900 text-white" : "bg-white text-black"
            } flex gap-2 items-center border rounded-md p-2 over:bg-mainBackgroundColor hover:text-rose-500 active:bg-black`}
          >
            <PlusIcon />
            Add Task
          </button>
        </div>
        <DndContext
          sensors={sensors}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragOver={onDragOver}
        >
          <div className="m-auto flex gap-4">
            <div className="flex gap-4">
              <SortableContext items={columnsId}>
                {columns.map((col) => (
                  <ColumnContainer
                    key={col.id}
                    column={col}
                    tasks={paginatedTasks.filter(
                      (task) => task.status === col.status
                    )}
                    darkMode={darkMode}
                    deleteTask={deleteTask}
                    updateTask={updateTask}
                    onTaskClick={setSelectedTask} // Pass this prop
                  />
                ))}
              </SortableContext>
            </div>
          </div>
          {createPortal(
            <DragOverlay>
              {activeColumn && (
                <ColumnContainer
                  column={activeColumn}
                  tasks={tasks}
                  deleteTask={deleteTask}
                  updateTask={updateTask}
                  darkMode={darkMode}
                />
              )}
              {activeTask && (
                <TaskCard
                  task={activeTask}
                  deleteTask={deleteTask}
                  updateTask={updateTask}
                />
              )}
            </DragOverlay>,
            document.body
          )}
        </DndContext>
        {selectedTask && (
          <IssueDetail
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            onMarkResolved={markTaskResolved}
          />
        )}
      </div>
      {pendingMove && (
        <div
          className={`${
            darkMode ? "bg-white text-black" : "bg-black text-white"
          } fixed bottom-4 right-4 p-4 rounded shadow`}
        >
          <span>Task moved! </span>
          <button onClick={undoMove} className="ml-2 underline text-blue-700">
            Undo
          </button>
        </div>
      )}
      <div
        className={`${
          darkMode ? "text-white" : "text-black"
        } flex justify-center gap-2 mt-4`}
      >
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className={`px-2 py-1 border rounded`}
        >
          Prev
        </button>
        <span>Page {page}</span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page * pageSize >= sortedTasks.length}
          className="px-2 py-1 border rounded"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default KanbanBoard;
