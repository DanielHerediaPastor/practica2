import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

type Book = {
  _id: string;
  title: string;
  author: string;
  pages: number;
  createdAt: Date;
  updatedAt: Date;
};

let books: Book[] = [
  {
    _id: crypto.randomUUID(),
    title: "string",
    author: "string",
    pages: 123,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: crypto.randomUUID(),
    title: "Otro libro",
    author: "Autor X",
    pages: 250,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

app.get("/", (_req, res) => {
  res.json({ message: "Hey, estás conectado" });
});

app.get("/api/books", (_req, res) => {
  res.status(200).json(books);
});

app.get("/api/books/:id", (req, res) => {
  try {
    const id = req.params.id;
    const book = books.find((b) => b._id === id);

    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ message: "Not found" });
    }
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/books", (req, res) => {
  try {
    const { title, author, pages } = req.body;

    if (
      typeof title !== "string" ||
      typeof author !== "string" ||
      typeof pages !== "number"
    ) {
      return res.status(400).json({ message: "Bad Request" });
    }

    const now = new Date();

    const newBook: Book = {
      _id: crypto.randomUUID(),
      title,
      author,
      pages,
      createdAt: now,
      updatedAt: now,
    };

    books.push(newBook);
    res.status(201).json(newBook);
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/api/books/:id", (req, res) => {
  try {
    const id = req.params.id;
    const index = books.findIndex((b) => b._id === id);

    if (index === -1) {
      return res.status(404).json({ message: "Not found" });
    }

    const { title, author, pages } = req.body;
    const now = new Date();

    const updatedBook: Book = {
      ...books[index],
      ...(title && { title }),
      ...(author && { author }),
      ...(pages && { pages }),
      updatedAt: now,
    };

    books[index] = updatedBook;
    res.status(200).json(updatedBook);
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/api/books/:id", (req, res) => {
  try {
    const id = req.params.id;
    const exists = books.some((b) => b._id === id);

    if (!exists) {
      return res.status(404).json({ message: "Not found" });
    }

    books = books.filter((b) => b._id !== id);
    res.status(200).json({ message: "Deleted successfully" });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

async function testApi() {
  const baseURL = "http://localhost:3000";

  try {
    const get1 = await axios.get(`${baseURL}/api/books`);
    console.log("Libros iniciales:", get1.data);

    const post = await axios.post(`${baseURL}/api/books`, {
      title: "string",
      author: "string",
      pages: 123,
    });
    console.log("Libro creado:", post.data);

    const put = await axios.put(`${baseURL}/api/books/${post.data._id}`, {
      title: "string actualizado",
      author: "autor actualizado",
      pages: 300,
    });
    console.log("Libro actualizado:", put.data);

    const del = await axios.delete(`${baseURL}/api/books/${post.data._id}`);
    console.log(del.data);
  } catch (error) {
    console.log("Error en testApi:", error);
  }
}

app.listen(port, () => {
  console.log(`Servidor en http://localhost:${port}`);
  setTimeout(() => {
    testApi();
  }, 1000);
});
