const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await new Promise((resolve) => resolve(books));
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject({ status: 404, message: `Book with ISBN ${isbn} not found` });
    }
  })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(err.status || 500).json({ message: err.message }));
});

// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  try {
    const author = req.params.author;
    const matchingBooks = await new Promise((resolve) => {
      const results = [];
      for (const isbn of Object.keys(books)) {
        if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
          results.push({ isbn, title: books[isbn].title, reviews: books[isbn].reviews });
        }
      }
      resolve(results);
    });

    if (matchingBooks.length === 0) {
      return res.status(404).json({ message: `No books found by author ${author}` });
    }
    return res.status(200).send(JSON.stringify({ booksbyauthor: matchingBooks }, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author" });
  }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  try {
    const title = req.params.title;
    const matchingBooks = await new Promise((resolve) => {
      const results = [];
      for (const isbn of Object.keys(books)) {
        if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
          results.push({ isbn, author: books[isbn].author, reviews: books[isbn].reviews });
        }
      }
      resolve(results);
    });

    if (matchingBooks.length === 0) {
      return res.status(404).json({ message: `No books found with title ${title}` });
    }
    return res.status(200).send(JSON.stringify({ booksbytitle: matchingBooks }, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by title" });
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// ============================================================================
// Task 10-13 (Task 11): Axios Promise callbacks & async/await client helpers
// ============================================================================

// Retrieve all books using async/await with Axios
async function getAllBooks() {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
}

// Retrieve book details by ISBN using Promise callbacks with Axios
function getBookByISBN(isbn) {
  return axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => response.data);
}

// Retrieve book details by author using async/await with Axios
async function getBooksByAuthor(author) {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
}

// Retrieve book details by title using Promise callbacks with Axios
function getBooksByTitle(title) {
  return axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
    .then((response) => response.data);
}

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
