const express = require("express");
const router = express.Router();
const {
  getAllSeekers,
  getSeekerById,
  updateSeeker,
  deleteSeeker,
} = require("../controllers/seekerController");
const {
  authMiddleware,
  checkUserType,
} = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getAllSeekers);
router.get("/:id", authMiddleware, getSeekerById);
router.put("/:id", authMiddleware, checkUserType("seeker"), updateSeeker);
router.delete("/:id", authMiddleware, checkUserType("seeker"), deleteSeeker);

module.exports = router;
