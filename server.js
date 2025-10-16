require("dotenv").config();
const sequelize = require("./src/config/db");
const app = require("./src/app");

sequelize.sync({ alter: true }).then(() => {
  console.log("Database connected.");
  app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
});
