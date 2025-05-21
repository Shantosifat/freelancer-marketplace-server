const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("My CRUD Assignment");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
