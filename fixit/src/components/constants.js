export const CATEGORIES = [
  { id:"infrastructure", label:"Infrastructure", icon:"🏗", color:"#c8f135" },
  { id:"safety",         label:"Safety Hazard",  icon:"⚠",  color:"#ff4d6d" },
  { id:"cleanliness",    label:"Cleanliness",    icon:"🧹", color:"#00f5ff" },
  { id:"lighting",       label:"Lighting",       icon:"💡", color:"#ffe066" },
  { id:"roads",          label:"Roads",          icon:"🛣", color:"#a78bfa" },
  { id:"other",          label:"Other",          icon:"📌", color:"#fb923c" },
];

export const STATUS = {
  pending:       { label:"Pending",     color:"#ffe066" },
  reviewing:     { label:"Reviewing",   color:"#00f5ff" },
  "in-progress": { label:"In Progress", color:"#c8f135" },
  resolved:      { label:"Resolved",    color:"#4ade80" },
  rejected:      { label:"Rejected",    color:"#ff4d6d" },
};