require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const app = require("./app");
const { connectDB } = require("./shared/config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
