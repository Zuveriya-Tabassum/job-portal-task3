import { Sequelize } from "sequelize";

const sequelize = new Sequelize("jobportal_db", "root", "root", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
});

sequelize
  .authenticate()
  .then(() => console.log("MySQL Connected Successfully"))
  .catch((err) => console.error(" MySQL Connection Error:", err));

export default sequelize;
