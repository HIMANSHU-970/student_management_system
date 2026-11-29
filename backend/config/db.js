
const { Sequelize } = require("sequelize");
require("dotenv").config();

const isLocalDatabase = ["localhost", "127.0.0.1"].includes(
  process.env.DB_HOST
);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: "postgres",
    logging: false,

    // Local PostgreSQL: SSL off
    // Neon PostgreSQL: SSL on
    ...(!isLocalDatabase && {
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      },
    }),
  }
);

sequelize.authenticate()
  .then(() => {
    console.log("✅ PostgreSQL connected successfully");
  })
  .catch((err) => {
    console.log("❌ PostgreSQL connection failed:", err);
  });

module.exports = { sequelize };
