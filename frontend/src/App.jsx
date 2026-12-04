
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Users, GraduationCap, Search, Plus, Eye, Pencil,
  Trash2, LogOut, SlidersHorizontal, X, BookOpen
} from "lucide-react";

const API = "http://localhost:5000/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const emptyForm = { name: "", course: "", marks: "" };
  const [form, setForm] = useState(emptyForm);

  // GET all students
  const fetchStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to connect to the server. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Search students
  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Open Add form
  const openAdd = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setModal("form");
  };

  // Open Edit form
  const openEdit = (student) => {
    setForm({
      name: student.name,
      course: student.course,
      marks: String(student.marks)
    });
    setEditingId(student._id);
    setMessage("");
    setModal("form");
  };

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // POST and PUT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const course = form.course.trim();
    const marks = Number(form.marks);

    if (!name || !course || form.marks === "") {
      setMessage("Please fill in all fields.");
      return;
    }

    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
      setMessage("Marks must be between 0 and 100.");
      return;
    }

    try {
      const data = { name, course, marks };

      if (editingId) {
        await axios.put(`${API}/${editingId}`, data);
      } else {
        await axios.post(API, data);
      }

      setModal("");
      setForm(emptyForm);
      setEditingId(null);
      setMessage("");
      await fetchStudents();

    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to save student."
      );
    }
  };

  // DELETE student
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      await fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete student.");
    }
  };

  // VIEW student
  const openView = (student) => {
    setSelected(student);
    setModal("view");
  };

  return (
    <div className="min-h-screen flex bg-slate-100">

      {/* SIDEBAR */}
      <aside className="w-56 min-h-screen bg-gradient-to-b from-blue-800 to-blue-950 text-white hidden md:flex flex-col shrink-0">

        <div className="h-28 flex items-center justify-center text-center px-4 border-b border-blue-400/20">
          <div>
            <GraduationCap size={35} className="mx-auto mb-2" />
            <h2 className="text-lg font-bold leading-tight">
              Student Management System
            </h2>
          </div>
        </div>

        <nav className="p-4 flex-1">
          <div className="flex items-center gap-3 bg-blue-600 px-3 py-3 rounded-lg text-sm font-semibold">
            <Users size={18} />
            Manage Students
          </div>
        </nav>

        <div className="p-5 text-sm text-blue-200">
          <LogOut size={17} className="inline mr-2" />
          Student Portal
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">

        {/* HEADER */}
        <header className="bg-white px-5 md:px-8 py-5 flex flex-wrap justify-between items-center gap-3 shadow-sm">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Student Details
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your student records
            </p>
          </div>

          <div className="text-sm text-slate-500">
            Welcome, <span className="font-semibold text-slate-800">Admin</span>
          </div>
        </header>

        <section className="p-5 md:p-8">

          {/* SEARCH AND ADD */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">

            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <button
              onClick={openAdd}
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-md font-semibold shadow-sm"
            >
              <Plus size={19} />
              Add Student
            </button>
          </div>

          {/* SUMMARY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
                <Users size={25} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Students</p>
                <h3 className="text-2xl font-bold text-slate-800">
                  {students.length}
                </h3>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="bg-green-100 text-green-700 p-3 rounded-lg">
                <BookOpen size={25} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Courses</p>
                <h3 className="text-2xl font-bold text-slate-800">
                  {new Set(students.map(s => s.course)).size}
                </h3>
              </div>
            </div>
          </div>

          {/* STUDENT TABLE */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

            <div className="px-5 py-4 border-b flex justify-between items-center">
              <h2 className="font-bold text-slate-800 text-lg">
                Student List
              </h2>

              <button
                onClick={fetchStudents}
                title="Refresh students"
                className="text-blue-600 hover:text-blue-800 p-2"
              >
                <SlidersHorizontal size={19} />
              </button>
            </div>

            {loading ? (
              <div className="text-center py-16 text-blue-600">
                Loading students...
              </div>
            ) : error ? (
              <div className="text-center py-12 px-4">
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={fetchStudents}
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg"
                >
                  Retry
                </button>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-16">
                <Users size={40} className="mx-auto text-slate-300 mb-3" />
                <h3 className="font-semibold text-slate-700">
                  {search ? "No matching students found" : "No students found"}
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  {search ? "Try another search." : "Click Add Student to get started."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">

                  <thead className="bg-slate-200 text-slate-700">
                    <tr>
                      <th className="px-5 py-4">No.</th>
                      <th className="px-5 py-4">Student Name</th>
                      <th className="px-5 py-4">Course</th>
                      <th className="px-5 py-4">Marks</th>
                      <th className="px-5 py-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredStudents.map((student, index) => (
                      <tr
                        key={student._id}
                        className="border-b border-slate-100 even:bg-slate-50 hover:bg-blue-50 transition"
                      >
                        <td className="px-5 py-4 text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-800">
                          {student.name}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {student.course}
                        </td>

                        <td className="px-5 py-4">
                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold">
                            {student.marks}/100
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-center gap-2">

                            <button
                              title="View"
                              onClick={() => openView(student)}
                              className="bg-sky-600 hover:bg-sky-700 text-white p-2 rounded-md"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              title="Edit"
                              onClick={() => openEdit(student)}
                              className="bg-blue-700 hover:bg-blue-800 text-white p-2 rounded-md"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title="Delete"
                              onClick={() => handleDelete(student._id)}
                              className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-md"
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-5 py-4 border-t text-sm text-slate-500">
              Showing {filteredStudents.length} of {students.length} students
            </div>
          </div>
        </section>
      </main>

      {/* ADD / EDIT MODAL */}
      {modal === "form" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">

            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-bold text-slate-800">
                {editingId ? "Edit Student" : "Add New Student"}
              </h2>

              <button onClick={() => setModal("")} className="text-slate-500 hover:text-red-600">
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Student Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Course
                </label>
                <input
                  type="text"
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  placeholder="Enter course"
                  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Marks (0-100)
                </label>
                <input
                  type="number"
                  name="marks"
                  min="0"
                  max="100"
                  value={form.marks}
                  onChange={handleChange}
                  placeholder="Enter marks"
                  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {message && (
                <p className="text-red-600 text-sm">{message}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
                >
                  {editingId ? "Update Student" : "Save Student"}
                </button>

                <button
                  type="button"
                  onClick={() => setModal("")}
                  className="px-5 bg-slate-200 hover:bg-slate-300 rounded-lg"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {modal === "view" && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">

            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-bold">Student Details</h2>
              <button onClick={() => setModal("")}>
                <X />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-slate-500">Student Name</p>
                <p className="font-semibold text-slate-800">{selected.name}</p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Course</p>
                <p className="font-semibold text-slate-800">{selected.course}</p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Marks</p>
                <p className="font-semibold text-slate-800">{selected.marks}/100</p>
              </div>

              <button
                onClick={() => setModal("")}
                className="w-full bg-blue-600 text-white py-3 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
