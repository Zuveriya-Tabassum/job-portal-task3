import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Profile = sequelize.define(
  "Profile",
  {
    phone: DataTypes.STRING,
    skills: DataTypes.STRING,
    experience: DataTypes.TEXT,
    bio: DataTypes.TEXT,
    resumeUrl: DataTypes.STRING,
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "profiles",
    timestamps: true,
  }
);

export default Profile;
