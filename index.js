const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.voiu8lb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create MongoClient
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const taskCollection = client.db("taskdb").collection("task");
    const usersCollection = client.db("coffeedb").collection("users");

    // ✅ GET all tasks (optional email filter)
    app.get("/addTask", async (req, res) => {
      const email = req.query.email;
      const query = email ? { email } : {};
      const result = await taskCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/addTask", async (req, res) => {
      const email = req.query.email;
      const tasks = await taskCollection.find({ userEmail: email }).toArray();
      res.send(tasks);
    });

    // ✅ GET single task
    app.get("/addTask/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const query = { _id: new ObjectId(id) };
        const task = await taskCollection.findOne(query);
        if (!task) {
          return res.status(404).send({ message: "Task not found" });
        }
        res.send(task);
      } catch (error) {
        res.status(500).send({ message: "Error fetching task", error });
      }
    });

    // ✅ CREATE new task
    app.post("/addTask", async (req, res) => {
      const newTask = req.body;
      console.log("New Task:", newTask);
      const result = await taskCollection.insertOne(newTask);
      res.send(result);
    });

    // ✅ UPDATE task
    app.put("/addTask/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedData = req.body;
      const updatedDoc = {
        $set: updatedData,
      };
      const result = await taskCollection.updateOne(
        filter,
        updatedDoc,
        options
      );
      res.send(result);
    });

    // ✅ DELETE task
    app.delete("/addTask/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await taskCollection.deleteOne(query);
      res.send(result);
    });

    // ✅ USERS collection
    app.get("/users", async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    app.post("/users", async (req, res) => {
      const userProfile = req.body;
      console.log("New User:", userProfile);
      const result = await usersCollection.insertOne(userProfile);
      res.send(result);
    });

    // ✅ FEATURED: Get 6 tasks sorted by closest deadline
    app.get("/recentTasks", async (req, res) => {
      try {
        const tasks = await taskCollection
          .find()
          .sort({ deadline: 1 })
          .limit(6)
          .toArray();

        res.send(tasks);
      } catch (error) {
        console.error("Error fetching recent tasks:", error);
        res.status(500).send({ error: "Failed to fetch recent tasks" });
      }
    });

    // ✅ MongoDB connection confirmation
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB successfully");
  } finally {
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("🎯 Task Management Server is Running!");
});

app.listen(port, () => {
  console.log(`🚀 Server listening at http://localhost:${port}`);
});
