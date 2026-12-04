
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  waitFor,
  within,
  fireEvent,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import axios from "axios";
import App from "./App";

// Mock Axios
vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock student data
const mockStudents = [
  {
    _id: "1",
    name: "Jahnavi",
    course: "React",
    marks: 90,
  },
  {
    _id: "2",
    name: "Rahul",
    course: "Node.js",
    marks: 85,
  },
];

// Helper: Get a particular student row
const getStudentRow = (name) => {
  return screen.getByRole("row", {
    name: new RegExp(name, "i"),
  });
};

describe("Student Management System", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    axios.get.mockResolvedValue({
      data: mockStudents,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // 1. GET - Fetch all students
  it("should display students after API call", async () => {
    render(<App />);

    expect(await screen.findByText("Jahnavi")).toBeInTheDocument();
    expect(screen.getByText("Rahul")).toBeInTheDocument();

    expect(axios.get).toHaveBeenCalledWith(
      "http://localhost:5000/api/students"
    );
  });

  // 2. Display total students
  it("should display total student count", async () => {
    render(<App />);

    await screen.findByText("Jahnavi");

    const total = screen.getByText("Total Students");

    expect(
      within(total.parentElement).getByRole("heading")
    ).toHaveTextContent("2");
  });

  // 3. Search students
  it("should search students by name", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    await user.type(
      screen.getByPlaceholderText("Search student..."),
      "Rahul"
    );

    expect(screen.getByText("Rahul")).toBeInTheDocument();

    expect(
      screen.queryByText("Jahnavi")
    ).not.toBeInTheDocument();
  });

  // 4. Empty search result
  it("should display no matching students message", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    await user.type(
      screen.getByPlaceholderText("Search student..."),
      "Unknown"
    );

    expect(
      screen.getByText("No matching students found")
    ).toBeInTheDocument();
  });

  // 5. ADD - Open form
  it("should open add student form", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    await user.click(
      screen.getByRole("button", {
        name: /add student/i,
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Add New Student",
      })
    ).toBeInTheDocument();
  });

  // 6. POST - Add student
  it("should add a new student", async () => {
    const user = userEvent.setup();

    axios.post.mockResolvedValue({
      data: { message: "Created" },
    });

    render(<App />);

    await screen.findByText("Jahnavi");

    await user.click(
      screen.getByRole("button", {
        name: /add student/i,
      })
    );

    await user.type(
      screen.getByPlaceholderText("Enter student name"),
      "Sujay"
    );

    await user.type(
      screen.getByPlaceholderText("Enter course"),
      "JavaScript"
    );

    await user.type(
      screen.getByPlaceholderText("Enter marks"),
      "95"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Save Student",
      })
    );

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://localhost:5000/api/students",
        {
          name: "Sujay",
          course: "JavaScript",
          marks: 95,
        }
      );
    });
  });

  // 7. Validation - Empty fields
  it("should show validation for empty fields", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    await user.click(
      screen.getByRole("button", {
        name: /add student/i,
      })
    );

    const form = screen.getByRole("button", {
      name: "Save Student",
    }).closest("form");

    fireEvent.submit(form);

    expect(
      screen.getByText("Please fill in all fields.")
    ).toBeInTheDocument();

    expect(axios.post).not.toHaveBeenCalled();
  });

  // 8. Validation - Invalid marks
  it("should reject marks greater than 100", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    await user.click(
      screen.getByRole("button", {
        name: /add student/i,
      })
    );

    await user.type(
      screen.getByPlaceholderText("Enter student name"),
      "Sujay"
    );

    await user.type(
      screen.getByPlaceholderText("Enter course"),
      "React"
    );

    await user.type(
      screen.getByPlaceholderText("Enter marks"),
      "120"
    );

    const form = screen.getByRole("button", {
      name: "Save Student",
    }).closest("form");

    // Trigger React submit handler directly
    fireEvent.submit(form);

    expect(
      screen.getByText("Marks must be between 0 and 100.")
    ).toBeInTheDocument();

    expect(axios.post).not.toHaveBeenCalled();
  });

  // 9. VIEW - Student details
  it("should display student details", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    const row = getStudentRow("Jahnavi");

    await user.click(
      within(row).getByTitle("View")
    );

    const headings = screen.getAllByRole("heading", {
      name: "Student Details",
    });

    expect(headings.length).toBe(2);

    expect(
      screen.getByText("React", {
        selector: "p",
      })
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("90/100")
    ).toHaveLength(2);
  });

  // 10. EDIT - Open edit form
  it("should open edit student form with existing data", async () => {
    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Jahnavi");

    const row = getStudentRow("Jahnavi");

    await user.click(
      within(row).getByTitle("Edit")
    );

    expect(
      screen.getByRole("heading", {
        name: "Edit Student",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Enter student name")
    ).toHaveValue("Jahnavi");
  });

  // 11. PUT - Update student
  it("should update an existing student", async () => {
    const user = userEvent.setup();

    axios.put.mockResolvedValue({
      data: { message: "Updated" },
    });

    render(<App />);

    await screen.findByText("Jahnavi");

    const row = getStudentRow("Jahnavi");

    await user.click(
      within(row).getByTitle("Edit")
    );

    const nameInput = screen.getByPlaceholderText(
      "Enter student name"
    );

    await user.clear(nameInput);

    await user.type(nameInput, "Jahnavi Updated");

    await user.click(
      screen.getByRole("button", {
        name: "Update Student",
      })
    );

    await waitFor(() => {
      expect(axios.put).toHaveBeenCalledWith(
        "http://localhost:5000/api/students/1",
        {
          name: "Jahnavi Updated",
          course: "React",
          marks: 90,
        }
      );
    });
  });

  // 12. DELETE - Delete student
  it("should delete a student after confirmation", async () => {
    const user = userEvent.setup();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    axios.delete.mockResolvedValue({
      data: { message: "Deleted" },
    });

    render(<App />);

    await screen.findByText("Jahnavi");

    const row = getStudentRow("Jahnavi");

    await user.click(
      within(row).getByTitle("Delete")
    );

    expect(window.confirm).toHaveBeenCalled();

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith(
        "http://localhost:5000/api/students/1"
      );
    });
  });

  // 13. DELETE - Cancel deletion
  it("should not delete student when confirmation is cancelled", async () => {
    const user = userEvent.setup();

    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<App />);

    await screen.findByText("Jahnavi");

    const row = getStudentRow("Jahnavi");

    await user.click(
      within(row).getByTitle("Delete")
    );

    expect(window.confirm).toHaveBeenCalled();

    expect(axios.delete).not.toHaveBeenCalled();
  });

  // 14. API error
  it("should display an error when API request fails", async () => {
    axios.get.mockRejectedValue({
      response: {
        data: {
          message: "Server error",
        },
      },
    });

    render(<App />);

    expect(
      await screen.findByText("Server error")
    ).toBeInTheDocument();
  });
});
