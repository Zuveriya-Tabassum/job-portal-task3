import { DataTypes } from "sequelize";
import db from "../config/db.js";

const Application = db.define(
  "Application",
  {
    coverLetter: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("Applied", "Shortlisted", "Rejected", "Hired"),
      defaultValue: "Applied",
    },
    resumeUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    applicantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: "applications",
  }
);

export default Application;

