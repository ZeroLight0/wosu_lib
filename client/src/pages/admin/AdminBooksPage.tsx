import { useEffect, useState } from "react";
import type { Book, BookCopy } from "../../api/types";
import { api, ApiError } from "../../api/client";
import { ErrorText } from "../../components/ErrorText";

type BookForm = {
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  yearPublished: string;
  category: string;
  description: string;
  price: string;
};

const emptyForm: BookForm = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  yearPublished: "",
  category: "",
  description: "",
  price: "",
};

export function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState<BookForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  function load() {
    const params = q ? `?q=${encodeURIComponent(q)}` : "";
    api.get<Book[]>(`/books${params}`).then(setBooks);
  }

  useEffect(load, [q]);

  function startEdit(book: Book) {
    setEditingId(book.id);
    setShowForm(true);
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn ?? "",
      publisher: book.publisher ?? "",
      yearPublished: book.yearPublished?.toString() ?? "",
      category: book.category,
      description: book.description ?? "",
      price: book.price.toString(),
    });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit() {
    setError(null);
    const payload = {
      title: form.title,
      author: form.author,
      isbn: form.isbn || null,
      publisher: form.publisher || null,
      yearPublished: form.yearPublished ? Number(form.yearPublished) : null,
      category: form.category,
      description: form.description || null,
      price: form.price ? Number(form.price) : 0,
    };
    try {
      if (editingId) {
        await api.patch(`/books/${editingId}`, payload);
      } else {
        await api.post("/books", payload);
      }
      resetForm();
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Save failed");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this book and all its copies?")) return;
    try {
      await api.delete(`/books/${id}`);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Delete failed");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search books…"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
          className="rounded-md bg-slate-900 text-white px-3 py-2 text-sm hover:bg-slate-700 whitespace-nowrap"
        >
          {showForm ? "Cancel" : "+ Add Book"}
        </button>
      </div>

      <ErrorText message={error} />

      {showForm && (
        <div className="mb-6 rounded-md border border-slate-200 p-4 grid sm:grid-cols-2 gap-3">
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="Publisher" value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="Year published" value={form.yearPublished} onChange={(e) => setForm({ ...form, yearPublished: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" rows={2} />
          <button onClick={handleSubmit} className="sm:col-span-2 rounded-md bg-slate-900 text-white py-2 text-sm hover:bg-slate-700">
            {editingId ? "Save changes" : "Create book"}
          </button>
        </div>
      )}

      <div className="space-y-2">
        {books.map((book) => (
          <div key={book.id} className="rounded-md border border-slate-200">
            <div className="flex items-center justify-between gap-3 p-3">
              <div>
                <p className="font-medium text-slate-900">{book.title}</p>
                <p className="text-sm text-slate-500">
                  {book.author} · {book.category} · {book.copies.length} cop{book.copies.length === 1 ? "y" : "ies"}
                </p>
              </div>
              <div className="flex gap-2 text-xs">
                <button onClick={() => setExpandedId(expandedId === book.id ? null : book.id)} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                  Copies
                </button>
                <button onClick={() => startEdit(book)} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                  Edit
                </button>
                <button onClick={() => handleDelete(book.id)} className="rounded-md border border-red-200 text-red-600 px-3 py-1.5 hover:bg-red-50">
                  Delete
                </button>
              </div>
            </div>
            {expandedId === book.id && <CopiesPanel book={book} onChange={load} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function CopiesPanel({ book, onChange }: { book: Book; onChange: () => void }) {
  const [copyCode, setCopyCode] = useState("");
  const [shelfLocation, setShelfLocation] = useState("");
  const [department, setDepartment] = useState(book.category);
  const [error, setError] = useState<string | null>(null);

  async function addCopy() {
    setError(null);
    try {
      await api.post(`/books/${book.id}/copies`, { copyCode, shelfLocation: shelfLocation || null, department: department || null });
      setCopyCode("");
      onChange();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to add copy");
    }
  }

  async function updateStatus(copy: BookCopy, status: BookCopy["status"]) {
    await api.patch(`/copies/${copy.id}`, { status });
    onChange();
  }

  return (
    <div className="border-t border-slate-200 p-3 bg-slate-50">
      <ErrorText message={error} />
      <table className="w-full text-sm">
        <thead className="text-slate-500">
          <tr>
            <th className="text-left py-1">Code</th>
            <th className="text-left py-1">Shelf</th>
            <th className="text-left py-1">Status</th>
          </tr>
        </thead>
        <tbody>
          {book.copies.map((c) => (
            <tr key={c.id} className="border-t border-slate-200">
              <td className="py-1">{c.copyCode}</td>
              <td className="py-1">{c.shelfLocation ?? "—"}</td>
              <td className="py-1">
                <select value={c.status} onChange={(e) => updateStatus(c, e.target.value as BookCopy["status"])} className="rounded border border-slate-300 px-1 py-0.5 text-xs">
                  <option value="available">available</option>
                  <option value="on_loan">on_loan</option>
                  <option value="lost">lost</option>
                  <option value="withdrawn">withdrawn</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex gap-2 mt-3">
        <input placeholder="Copy code" value={copyCode} onChange={(e) => setCopyCode(e.target.value)} className="rounded-md border border-slate-300 px-2 py-1 text-xs flex-1" />
        <input placeholder="Shelf" value={shelfLocation} onChange={(e) => setShelfLocation(e.target.value)} className="rounded-md border border-slate-300 px-2 py-1 text-xs flex-1" />
        <input placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className="rounded-md border border-slate-300 px-2 py-1 text-xs flex-1" />
        <button onClick={addCopy} disabled={!copyCode} className="rounded-md bg-slate-900 text-white px-3 py-1 text-xs hover:bg-slate-700 disabled:opacity-50">
          Add copy
        </button>
      </div>
    </div>
  );
}
