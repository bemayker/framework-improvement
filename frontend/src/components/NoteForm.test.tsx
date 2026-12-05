import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import NoteForm from "./NoteForm";
import { createNote, type Note } from "../api/notes";

vi.mock("../api/notes", () => ({
  createNote: vi.fn(),
}));

const createNoteMock = vi.mocked(createNote);

function submitForm() {
  fireEvent.click(screen.getByTestId("note-submit"));
}

function typeNote(text: string) {
  fireEvent.change(screen.getByTestId("note-input"), { target: { value: text } });
}

// A save the test settles by hand, so the request stays in flight while the
// test submits the form again.
function deferredSave() {
  let resolve!: (note: Note) => void;
  const promise = new Promise<Note>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe("NoteForm", () => {
  beforeEach(() => {
    createNoteMock.mockReset();
  });

  it("shows a validation message and makes no API call when the note is empty", async () => {
    render(<NoteForm onCreated={vi.fn()} />);

    submitForm();

    expect(await screen.findByTestId("note-form-error")).toBeInTheDocument();
    expect(createNoteMock).not.toHaveBeenCalled();
  });

  it("treats a whitespace-only note as empty and makes no API call", async () => {
    render(<NoteForm onCreated={vi.fn()} />);

    typeNote("   ");
    submitForm();

    expect(await screen.findByTestId("note-form-error")).toBeInTheDocument();
    expect(createNoteMock).not.toHaveBeenCalled();
  });

  it("saves a non-empty note, clears the input, and reports the stored note", async () => {
    const savedNote = { id: 7, text: "Buy milk" };
    createNoteMock.mockResolvedValue(savedNote);
    const onCreated = vi.fn();
    render(<NoteForm onCreated={onCreated} />);

    typeNote("Buy milk");
    submitForm();

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(savedNote));
    expect(createNoteMock).toHaveBeenCalledWith("Buy milk");
    expect(screen.getByTestId("note-input")).toHaveValue("");
    expect(screen.queryByTestId("note-form-error")).not.toBeInTheDocument();
  });

  it("trims surrounding whitespace before saving", async () => {
    createNoteMock.mockResolvedValue({ id: 8, text: "Walk dog" });
    render(<NoteForm onCreated={vi.fn()} />);

    typeNote("  Walk dog  ");
    submitForm();

    await waitFor(() => expect(createNoteMock).toHaveBeenCalledWith("Walk dog"));
  });

  it("shows an error message and keeps the text when saving fails", async () => {
    createNoteMock.mockRejectedValue(new Error("Saving the note failed: 500"));
    const onCreated = vi.fn();
    render(<NoteForm onCreated={onCreated} />);

    typeNote("Buy milk");
    submitForm();

    expect(await screen.findByTestId("note-form-error")).toBeInTheDocument();
    expect(screen.getByTestId("note-input")).toHaveValue("Buy milk");
    expect(onCreated).not.toHaveBeenCalled();
  });

  it("clears a previous validation message once a valid note is saved", async () => {
    createNoteMock.mockResolvedValue({ id: 9, text: "Buy milk" });
    render(<NoteForm onCreated={vi.fn()} />);

    submitForm();
    expect(await screen.findByTestId("note-form-error")).toBeInTheDocument();

    typeNote("Buy milk");
    submitForm();

    await waitFor(() =>
      expect(screen.queryByTestId("note-form-error")).not.toBeInTheDocument(),
    );
  });

  describe("while a save is in flight", () => {
    it("sends one create request when Save note is clicked twice before the first save finishes", async () => {
      const save = deferredSave();
      createNoteMock.mockReturnValue(save.promise);
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Buy milk");
      submitForm();
      submitForm();
      save.resolve({ id: 7, text: "Buy milk" });

      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
      expect(createNoteMock).toHaveBeenCalledTimes(1);
      expect(createNoteMock).toHaveBeenCalledWith("Buy milk");
    });

    it("ignores a second form submit while the first save is in flight", async () => {
      const save = deferredSave();
      createNoteMock.mockReturnValue(save.promise);
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Call mum");
      // A submit event reaches the handler even when the button is disabled
      // (for example a programmatic submit), so the guard cannot rely on it.
      fireEvent.submit(screen.getByTestId("note-form"));
      fireEvent.submit(screen.getByTestId("note-form"));
      save.resolve({ id: 8, text: "Call mum" });

      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
      expect(createNoteMock).toHaveBeenCalledTimes(1);
    });

    it("disables Save note while a save is in flight", async () => {
      const save = deferredSave();
      createNoteMock.mockReturnValue(save.promise);
      render(<NoteForm onCreated={vi.fn()} />);

      typeNote("Buy milk");
      submitForm();

      await waitFor(() => expect(screen.getByTestId("note-submit")).toBeDisabled());
      save.resolve({ id: 7, text: "Buy milk" });
      await waitFor(() => expect(screen.getByTestId("note-submit")).toBeEnabled());
    });

    it("accepts a new note once the previous save has finished", async () => {
      createNoteMock
        .mockResolvedValueOnce({ id: 1, text: "Walk dog" })
        .mockResolvedValueOnce({ id: 2, text: "Feed cat" });
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Walk dog");
      submitForm();
      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(screen.getByTestId("note-submit")).toBeEnabled());

      typeNote("Feed cat");
      submitForm();

      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(2));
      expect(createNoteMock).toHaveBeenNthCalledWith(2, "Feed cat");
    });

    it("allows a retry after a failed save", async () => {
      createNoteMock
        .mockRejectedValueOnce(new Error("Saving the note failed: 500"))
        .mockResolvedValueOnce({ id: 3, text: "Pay rent" });
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Pay rent");
      submitForm();
      expect(await screen.findByTestId("note-form-error")).toBeInTheDocument();
      await waitFor(() => expect(screen.getByTestId("note-submit")).toBeEnabled());

      submitForm();

      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
      expect(createNoteMock).toHaveBeenCalledTimes(2);
      expect(createNoteMock).toHaveBeenNthCalledWith(2, "Pay rent");
    });
  });
});
