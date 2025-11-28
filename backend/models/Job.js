import { DataTypes } from "sequelize";
import db from "../config/db.js";

const Job = db.define(
  "Job",
  {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    salaryMin: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    salaryMax: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    jobType: {
      type: DataTypes.ENUM("Full-time", "Part-time", "Remote", "Contract"),
      allowNull: false,
      defaultValue: "Full-time",
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "General",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("Open", "Closed"),
      allowNull: false,
      defaultValue: "Open",
    },
    employerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: "jobs",
  }
);

export default Job;

