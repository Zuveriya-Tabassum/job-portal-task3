import User from "./User.js";
import Profile from "./Profile.js";
import Job from "./Job.js";
import Application from "./Application.js";

User.hasOne(Profile, {
  as: "profile",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
Profile.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Job, {
  as: "jobs",
  foreignKey: "employerId",
  onDelete: "CASCADE",
});
Job.belongsTo(User, { as: "employer", foreignKey: "employerId" });

Job.hasMany(Application, {
  as: "applications",
  foreignKey: "jobId",
  onDelete: "CASCADE",
});
Application.belongsTo(Job, { foreignKey: "jobId" });

User.hasMany(Application, {
  as: "applications",
  foreignKey: "applicantId",
  onDelete: "CASCADE",
});
Application.belongsTo(User, { as: "applicant", foreignKey: "applicantId" });

export { User, Profile, Job, Application };

