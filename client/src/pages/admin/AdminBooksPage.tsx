import { useEffect, useState } from "react";
import type { Book, BookCopy } from "../../api/types";
import { api, ApiError } from "../../api/client";
import { ErrorText } from "../../components/ErrorText";
import { Button, Card, Select, TextInput, Textarea } from "../../components/ui";
import { BookCover } from "../../components/BookCover";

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
        <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search books…" className="flex-1" />
        <Button onClick={() => (showForm ? resetForm() : setShowForm(true))} variant={showForm ? "secondary" : "primary"} className="whitespace-nowrap">
          {showForm ? "Cancel" : "+ Add Book"}
        </Button>
      </div>

      <div className="mb-4">
        <ErrorText message={error} />
      </div>

      {showForm && (
        <Card className="mb-6 p-4 grid sm:grid-cols-2 gap-3">
          <TextInput placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextInput placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          <TextInput placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <TextInput placeholder="Publisher" value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} />
          <TextInput placeholder="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
          <TextInput placeholder="Year published" value={form.yearPublished} onChange={(e) => setForm({ ...form, yearPublished: e.target.value })} />
          <TextInput placeholder="Price (₦)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2" rows={2} />
          <Button onClick={handleSubmit} className="sm:col-span-2">
            {editingId ? "Save changes" : "Create book"}
          </Button>
        </Card>
      )}

      <div className="space-y-2">
        {books.map((book) => (
          <Card key={book.id}>
            <div className="flex items-center justify-between gap-3 p-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-12 shrink-0 rounded-lg overflow-hidden ring-1 ring-black/5">
                  <BookCover title={book.title} author={book.author} category={book.category} id={book.id} coverImageUrl={book.coverImageUrl} className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-ink truncate">{book.title}</p>
                  <p className="text-sm text-muted">
                    {book.author} · {book.category} · {book.copies.length} cop{book.copies.length === 1 ? "y" : "ies"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="secondary" onClick={() => setExpandedId(expandedId === book.id ? null : book.id)} className="text-xs py-1">
                  Copies
                </Button>
                <Button variant="secondary" onClick={() => startEdit(book)} className="text-xs py-1">
                  Edit
                </Button>
                <Button variant="danger" onClick={() => handleDelete(book.id)} className="text-xs py-1">
                  Delete
                </Button>
              </div>
            </div>
            {expandedId === book.id && <CopiesPanel book={book} onChange={load} />}
          </Card>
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
    <div className="border-t border-border p-3 bg-surface-muted/60">
      <div className="mb-2">
        <ErrorText message={error} />
      </div>
      <table className="w-full text-sm">
        <thead className="text-muted">
          <tr>
            <th className="text-left py-1 font-mono text-xs uppercase tracking-wide font-normal">Code</th>
            <th className="text-left py-1 font-mono text-xs uppercase tracking-wide font-normal">Shelf</th>
            <th className="text-left py-1 font-mono text-xs uppercase tracking-wide font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {book.copies.map((c) => (
            <tr key={c.id} className="border-t border-border/70">
              <td className="py-1.5 font-mono text-xs">{c.copyCode}</td>
              <td className="py-1.5">{c.shelfLocation ?? "—"}</td>
              <td className="py-1.5">
                <Select value={c.status} onChange={(e) => updateStatus(c, e.target.value as BookCopy["status"])} className="text-xs py-1 w-auto">
                  <option value="available">available</option>
                  <option value="on_loan">on_loan</option>
                  <option value="lost">lost</option>
                  <option value="withdrawn">withdrawn</option>
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex gap-2 mt-3">
        <TextInput placeholder="Copy code" value={copyCode} onChange={(e) => setCopyCode(e.target.value)} className="text-xs py-1.5 flex-1" />
        <TextInput placeholder="Shelf" value={shelfLocation} onChange={(e) => setShelfLocation(e.target.value)} className="text-xs py-1.5 flex-1" />
        <TextInput placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className="text-xs py-1.5 flex-1" />
        <Button onClick={addCopy} disabled={!copyCode} className="text-xs py-1.5 whitespace-nowrap">
          Add copy
        </Button>
      </div>
    </div>
  );
}
