require("dotenv").config();
const express = require("express"); //imports express
const authRoutes = require("./routes/auth.routes");
const connectDB = require("./config/db");
const educatorRoutes = require("./routes/educator.routes");
const classListingRoutes = require("./routes/classlisting.routes");
const applicationRoutes = require("./routes/application.routes");

const app = express(); //creates our application
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/educator", educatorRoutes);
app.use("/api/classes", classListingRoutes);
app.use("/api/applications", applicationRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to CoLearn!");
});
//app.get() defines what happens when someone visits the / route using a GET request.

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`CoLearn server running on port ${PORT}`);
  });
};

startServer();
//app.listen() starts the server on port 3000.

/*
require("dotenv").config() loads the variables from .env.
require("./config/db") imports our database connection function.
connectDB() calls that function to connect to MongoDB.
process.env.PORT reads the port number from .env.
*/
