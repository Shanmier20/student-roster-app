import { useEffect, useMemo, useState } from "react";
import StudentForm from "./components/StudentForm";
import StudentList from "./components/StudentList";
import { SEED_STUDENTS } from "./data/seed";

export default function App() {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [onlyActive, setOnlyActive] = useState(false);
  const [sortBy, setSortBy] = useState("name-asc");
  const [status, setStatus] = useState("idle");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    setStatus("loading")
    const timer = setTimeout(() => {
      try {
        setStudents(SEED_STUDENTS);
        setStatus("success");
      } catch {
        setStatus("error")
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const visible =useMemo(() => {
    let data = [...students];

    if (query.trim()) {
      const q = query.toLocaleLowerCase();
      data = data.filter(
        (s) =>
          s.name.toLocaleLowerCase().includes(q) ||
        s.id.toLocaleLowerCase().includes(q) ||
        s.course.toLocaleLowerCase().includes(q)
      );
    }

    if (onlyActive) {
      data = data.filter((s) => s.active);
    }

    switch (sortBy) {
      case "name-asc":
        data.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        data.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "year-asc":
        data.sort((a, b) => a.year - b.year);
        break;
      case "year-desc":
        data.sort((a, b) => b.year - a.year);
        break;
        default:
          break;
    }

    return data;
  }, [students, query, onlyActive,sortBy]);

  const editingStudent = editingId
  ? students.find((s) => s.id === editingId)
  : null;

  function handleAddorEdit(student) {
    setStudents((prev) => {
      const exists = prev.some((s) => s.id === student.id);
      if (exists) {
        return prev.map((s) => (s.id === student.id ? student : s));
      }

      return [...prev, student];
    });
    setEditingId(null);
  }

  function handleToogle(id) {
    setStudents((prev) => 
    prev.map((s)=> (s.id === id ? { ...s, active: !s.active } : s)));
  }

  function handleDelete(id) {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function handleEdit(id) {
    setEditingId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetAll() {
    setQuery("");
    setOnlyActive(false);
    setSortBy("name-asc");
  }

  if (status === "loading") {
    return (
      <div className="container">
        <header>
          <h1>Student Roster Pro</h1>
          <span className="badge">Loading...</span>
        </header>
        <div className="panel">Please wait while we load seed data.</div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container">
        <header>
          <h1>Student Roster Pro</h1>
          <span className="badge" style={{ borderCollapse: "#7f1d1d"}}>
            Error
          </span>
        </header>
        <div className="panel">
          <p>Something went wrong while loadin data.</p>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>Student Roster Pro</h1>
        <div className="row" style={{ alignItems: "center" }}>
          <input 
            placeholder="Search name, id, or course...."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <label
            style={{ display: "flex", alignItems: "center", gap: ".5rem" }}
          >
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)
            }
            />
          Only Active
          </label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name-asc">Name ↑</option>
            <option value="name-desc">Name ↓</option>
            <option value="year-asc">Year ↑</option>
            <option value="year-desc">Year ↓</option>
          </select>
          <button onClick={resetAll}>Reset</button>
        </div>
      </header>

      <StudentForm
        onSubmit={handleAddorEdit}
        editingStudent={editingStudent}
        onCancel={() => setEditingId(null)}
      />

      <div className="panel">
        <div className="footer">
          <div>
            Showing <strong>{visible.length}</strong> of{" "}
            <strong>{students.length}</strong> students
          </div>
          <div className="muted">
            {onlyActive ? "Filtering: Active only" : "Filtering: All"}
          </div>
        </div>

        <StudentList
        students={visible}
        onToggle={handleToogle}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
      </div>
    </div>
  );
}