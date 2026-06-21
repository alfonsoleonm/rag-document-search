require("dotenv").config();
const express = require("express");
const cors = require("cors");
const extractRouter = require("./routes/extract");
const embedRouter = require("./routes/embed");
const queryRouter = require("./routes/query");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/extract", extractRouter);
app.use("/api/embed", embedRouter);
app.use("/api", queryRouter);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
