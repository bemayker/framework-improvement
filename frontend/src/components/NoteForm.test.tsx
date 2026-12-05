import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import NoteForm from "./NoteForm";
import { createNote } from "../api/notes";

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

  // BUG-04: the second submit lands while the first create request is still
  // pending, so the mock is held open by a promise the test settles itself.
  describe("while a save is in flight", () => {
    function deferNote() {
      let resolve!: (note: { id: number; text: string }) => void;
      let reject!: (reason: Error) => void;
      const promise = new Promise<{ id: number; text: string }>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      createNoteMock.mockReturnValueOnce(promise);
      return { resolve, reject };
    }

    function submitFormEvent() {
      fireEvent.submit(screen.getByTestId("note-form"));
    }

    it("sends one save request when the form is submitted twice while saving", async () => {
      const deferred = deferNote();
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Buy milk");
      submitFormEvent();
      submitFormEvent();

      expect(createNoteMock).toHaveBeenCalledTimes(1);

      deferred.resolve({ id: 1, text: "Buy milk" });
      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
      expect(createNoteMock).toHaveBeenCalledTimes(1);
    });

    it("ignores a second form submit (Enter) while a save is in flight", async () => {
      const deferred = deferNote();
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Buy milk");
      submitForm();
      submitFormEvent();

      expect(createNoteMock).toHaveBeenCalledTimes(1);

      deferred.resolve({ id: 2, text: "Buy milk" });
      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
    });

    it("disables Save note while a save is in flight and re-enables it after success", async () => {
      const deferred = deferNote();
      render(<NoteForm onCreated={vi.fn()} />);
      expect(screen.getByTestId("note-submit")).toBeEnabled();

      typeNote("Buy milk");
      submitForm();

      expect(screen.getByTestId("note-submit")).toBeDisabled();

      deferred.resolve({ id: 3, text: "Buy milk" });
      await waitFor(() => expect(screen.getByTestId("note-submit")).toBeEnabled());
    });

    it("re-enables Save note after a failed save and retries with one request", async () => {
      const failing = deferNote();
      const onCreated = vi.fn();
      render(<NoteForm onCreated={onCreated} />);

      typeNote("Buy milk");
      submitForm();
      expect(screen.getByTestId("note-submit")).toBeDisabled();

      failing.reject(new Error("Saving the note failed: 500"));
      expect(await screen.findByTestId("note-form-error")).toBeInTheDocument();
      await waitFor(() => expect(screen.getByTestId("note-submit")).toBeEnabled());
      expect(screen.getByTestId("note-input")).toHaveValue("Buy milk");

      const retry = deferNote();
      submitForm();
      submitFormEvent();
      expect(createNoteMock).toHaveBeenCalledTimes(2);

      retry.resolve({ id: 4, text: "Buy milk" });
      await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
    });
  });
});
