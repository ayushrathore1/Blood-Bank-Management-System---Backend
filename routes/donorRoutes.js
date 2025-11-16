const express = require("express");
const router = express.Router();
const {
  getAllDonors,
  getDonorById,
  updateDonor,
  deleteDonor,
  searchDonors,
} = require("../controllers/donorController");
const {
  authMiddleware,
  checkUserType,
} = require("../middleware/authMiddleware");

router.get("/", getAllDonors);
router.get("/search", searchDonors);
router.get("/:id", getDonorById);
router.put("/:id", authMiddleware, checkUserType("donor"), updateDonor);
router.delete("/:id", authMiddleware, checkUserType("donor"), deleteDonor);

module.exports = router;
