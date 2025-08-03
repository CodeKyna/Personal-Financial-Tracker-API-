const mongoose = require("mongoose");

const connectDatabase = async () => {
  //Skiping db connection when test is called
  if (process.env.NODE_ENV === "test") return;

  const dbURI = process.env.MONGO_URI;
  try {
    const conn = await mongoose.connect(dbURI);
    console.log(
      `MongoDB Connected: ${conn.connection.host}, Database: ${conn.connection.name}`
    );
  } catch (err) {
    console.error(`MongoDB Connection Error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDatabase;
